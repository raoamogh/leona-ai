package repository

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/database"
)

type Contact struct {
	ID                 uuid.UUID `json:"id"`
	WorkspaceID        uuid.UUID `json:"workspace_id"`
	Type               string    `json:"type"`
	Value              string    `json:"value"`
	NormalizedValue    string    `json:"normalized_value"`
	VerificationStatus string    `json:"verification_status"`
	OutreachStatus     string    `json:"outreach_status"`
	DiscoveredAt       time.Time `json:"discovered_at"`
	LastSeenAt         time.Time `json:"last_seen_at"`
}

type ContactStats struct {
	Total         int64 `json:"total"`
	Emails        int64 `json:"emails"`
	Phones        int64 `json:"phones"`
	Verified      int64 `json:"verified"`
	PendingReview int64 `json:"pending_review"`
	Suppressed    int64 `json:"suppressed"`
}

type ContactRepository struct {
	pool *pgxpool.Pool
}

func NewContactRepository(
	pool *pgxpool.Pool,
) *ContactRepository {
	return &ContactRepository{pool: pool}
}

func (r *ContactRepository) List(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
	contactType string,
	limit int,
	offset int,
) ([]Contact, error) {
	contacts := make([]Contact, 0)

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `
				SELECT
					id,
					workspace_id,
					type::text,
					value,
					normalized_value,
					verification_status::text,
					outreach_status::text,
					discovered_at,
					last_seen_at
				FROM public.contacts
				WHERE workspace_id = $1
				AND ($2 = '' OR type::text = $2)
				ORDER BY discovered_at DESC, id DESC
				LIMIT $3 OFFSET $4
			`,
				workspaceID,
				contactType,
				limit,
				offset,
			)

			if err != nil {
				return err
			}

			defer rows.Close()

			for rows.Next() {
				var contact Contact

				err := rows.Scan(
					&contact.ID,
					&contact.WorkspaceID,
					&contact.Type,
					&contact.Value,
					&contact.NormalizedValue,
					&contact.VerificationStatus,
					&contact.OutreachStatus,
					&contact.DiscoveredAt,
					&contact.LastSeenAt,
				)

				if err != nil {
					return err
				}

				contacts = append(contacts, contact)
			}

			return rows.Err()
		},
	)

	return contacts, err
}

func (r *ContactRepository) Stats(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
) (ContactStats, error) {
	var stats ContactStats

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `
				SELECT
					COUNT(*),
					COUNT(*) FILTER (
						WHERE type = 'email'
					),
					COUNT(*) FILTER (
						WHERE type = 'phone'
					),
					COUNT(*) FILTER (
						WHERE verification_status = 'verified'
					),
					COUNT(*) FILTER (
						WHERE outreach_status = 'pending_review'
					),
					COUNT(*) FILTER (
						WHERE outreach_status = 'suppressed'
					)
				FROM public.contacts
				WHERE workspace_id = $1
			`, workspaceID).Scan(
				&stats.Total,
				&stats.Emails,
				&stats.Phones,
				&stats.Verified,
				&stats.PendingReview,
				&stats.Suppressed,
			)
		},
	)

	return stats, err
}
