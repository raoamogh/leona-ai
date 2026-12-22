package repository

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/database"
)

type ContactSource struct {
	ID                        uuid.UUID `json:"id"`
	WorkspaceID               uuid.UUID `json:"workspace_id"`
	Name                      string    `json:"name"`
	URL                       string    `json:"url"`
	AccessStatus              string    `json:"access_status"`
	AutomatedAccess           bool      `json:"automated_access"`
	BusinessContactCollection bool      `json:"business_contact_collection"`
	CreatedAt                 time.Time `json:"created_at"`
	UpdatedAt                 time.Time `json:"updated_at"`
}

type SourceRepository struct {
	pool *pgxpool.Pool
}

func NewSourceRepository(
	pool *pgxpool.Pool,
) *SourceRepository {
	return &SourceRepository{pool: pool}
}

func (r *SourceRepository) List(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
	limit int,
	offset int,
) ([]ContactSource, error) {
	sources := make([]ContactSource, 0)

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `
				SELECT
					id,
					workspace_id,
					name,
					url,
					access_status::text,
					automated_access,
					business_contact_collection,
					created_at,
					updated_at
				FROM public.contact_sources
				WHERE workspace_id = $1
				ORDER BY created_at DESC, id DESC
				LIMIT $2 OFFSET $3
			`, workspaceID, limit, offset)

			if err != nil {
				return err
			}

			defer rows.Close()

			for rows.Next() {
				var source ContactSource

				err := rows.Scan(
					&source.ID,
					&source.WorkspaceID,
					&source.Name,
					&source.URL,
					&source.AccessStatus,
					&source.AutomatedAccess,
					&source.BusinessContactCollection,
					&source.CreatedAt,
					&source.UpdatedAt,
				)

				if err != nil {
					return err
				}

				sources = append(sources, source)
			}

			return rows.Err()
		},
	)

	return sources, err
}

func (r *SourceRepository) Create(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
	name string,
	url string,
) (ContactSource, error) {
	var source ContactSource

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `
				SELECT
					id,
					workspace_id,
					name,
					url,
					access_status::text,
					automated_access,
					business_contact_collection,
					created_at,
					updated_at
				FROM public.register_contact_source(
					$1, $2, $3
				)
			`, workspaceID, name, url).Scan(
				&source.ID,
				&source.WorkspaceID,
				&source.Name,
				&source.URL,
				&source.AccessStatus,
				&source.AutomatedAccess,
				&source.BusinessContactCollection,
				&source.CreatedAt,
				&source.UpdatedAt,
			)
		},
	)

	return source, err
}

func (r *SourceRepository) GetByID(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
	sourceID uuid.UUID,
) (ContactSource, error) {
	var source ContactSource

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `
				SELECT
					id,
					workspace_id,
					name,
					url,
					access_status::text,
					automated_access,
					business_contact_collection,
					created_at,
					updated_at
				FROM public.contact_sources
				WHERE id = $1
				  AND workspace_id = $2
			`, sourceID, workspaceID).Scan(
				&source.ID,
				&source.WorkspaceID,
				&source.Name,
				&source.URL,
				&source.AccessStatus,
				&source.AutomatedAccess,
				&source.BusinessContactCollection,
				&source.CreatedAt,
				&source.UpdatedAt,
			)
		},
	)

	return source, err
}
