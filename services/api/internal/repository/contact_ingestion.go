package repository

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/scraper"
)

type ContactIngestionRepository struct {
	pool *pgxpool.Pool
}

type IngestionResult struct {
	Processed  int `json:"processed"`
	Inserted   int `json:"inserted"`
	Existing   int `json:"existing"`
	Suppressed int `json:"suppressed"`
}

func NewContactIngestionRepository(
	pool *pgxpool.Pool,
) *ContactIngestionRepository {
	return &ContactIngestionRepository{
		pool: pool,
	}
}

func (r *ContactIngestionRepository) Save(
	ctx context.Context,
	workspaceID uuid.UUID,
	sourceID uuid.UUID,
	contacts []scraper.Contact,
) (IngestionResult, error) {
	var result IngestionResult

	if len(contacts) > 1000 {
		return result, errors.New(
			"contact batch exceeds limit",
		)
	}

	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return result, err
	}

	defer tx.Rollback(ctx)

	var sourceURL string

	err = tx.QueryRow(ctx, `
		SELECT url
		FROM public.contact_sources
		WHERE id = $1
		  AND workspace_id = $2
		  AND access_status = 'permitted'
		  AND automated_access = true
		  AND business_contact_collection = true
		FOR UPDATE
	`, sourceID, workspaceID).Scan(&sourceURL)

	if err != nil {
		return result, err
	}

	for _, contact := range contacts {
		result.Processed++

		if contact.Type != "email" &&
			contact.Type != "phone" {
			return IngestionResult{},
				errors.New("invalid contact type")
		}

		if contact.NormalizedValue == "" ||
			len(contact.NormalizedValue) > 320 {
			return IngestionResult{},
				errors.New("invalid contact value")
		}

		if contact.SourceURL != sourceURL {
			return IngestionResult{},
				errors.New("source URL mismatch")
		}

		var suppressed bool

		err = tx.QueryRow(ctx, `
			SELECT EXISTS (
				SELECT 1
				FROM public.contact_suppressions
				WHERE workspace_id = $1
				  AND type = $2::public.contact_type
				  AND normalized_value = $3
			)
		`,
			workspaceID,
			contact.Type,
			contact.NormalizedValue,
		).Scan(&suppressed)

		if err != nil {
			return IngestionResult{}, err
		}

		if suppressed {
			result.Suppressed++
			continue
		}

		var contactID uuid.UUID

		err = tx.QueryRow(ctx, `
			INSERT INTO public.contacts (
				workspace_id,
				type,
				value,
				normalized_value,
				verification_status,
				outreach_status,
				discovered_at,
				last_seen_at
			)
			VALUES (
				$1,
				$2::public.contact_type,
				$3,
				$4,
				'format_valid',
				'pending_review',
				now(),
				now()
			)
			ON CONFLICT (
				workspace_id,
				type,
				normalized_value
			)
			DO NOTHING
			RETURNING id
		`,
			workspaceID,
			contact.Type,
			contact.Value,
			contact.NormalizedValue,
		).Scan(&contactID)

		switch {
		case err == nil:
			result.Inserted++

		case errors.Is(err, pgx.ErrNoRows):
			err = tx.QueryRow(ctx, `
				UPDATE public.contacts
				SET last_seen_at = now()
				WHERE workspace_id = $1
				  AND type = $2::public.contact_type
				  AND normalized_value = $3
				RETURNING id
			`,
				workspaceID,
				contact.Type,
				contact.NormalizedValue,
			).Scan(&contactID)

			if err != nil {
				return IngestionResult{}, err
			}

			result.Existing++

		default:
			return IngestionResult{}, err
		}

		_, err = tx.Exec(ctx, `
			INSERT INTO public.contact_discoveries (
				workspace_id,
				contact_id,
				source_id,
				source_url
			)
			VALUES ($1, $2, $3, $4)
			ON CONFLICT (
				contact_id,
				source_id,
				source_url
			)
			DO NOTHING
		`,
			workspaceID,
			contactID,
			sourceID,
			sourceURL,
		)

		if err != nil {
			return IngestionResult{}, err
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return IngestionResult{}, err
	}

	return result, nil
}
