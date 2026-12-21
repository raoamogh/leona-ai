package repository

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/database"
)

type Workspace struct {
	ID             uuid.UUID `json:"id"`
	OrganizationID uuid.UUID `json:"organization_id"`
	Name           string    `json:"name"`
	Slug           string    `json:"slug"`
	Description    *string   `json:"description"`
	Type           string    `json:"type"`
	Status         string    `json:"status"`
	Timezone       string    `json:"timezone"`
	CreatedAt      time.Time `json:"created_at"`
}

type WorkspaceRepository struct {
	db *pgxpool.Pool
}

func NewWorkspaceRepository(
	db *pgxpool.Pool,
) *WorkspaceRepository {
	return &WorkspaceRepository{db: db}
}

func (r *WorkspaceRepository) List(
	ctx context.Context,
	userID uuid.UUID,
) ([]Workspace, error) {
	workspaces := make([]Workspace, 0)

	err := database.WithUser(
		ctx,
		r.db,
		userID,
		func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `
				select
					id,
					organization_id,
					name,
					slug,
					description,
					type::text,
					status::text,
					timezone,
					created_at
				from public.workspaces
				order by created_at desc
				limit 100
			`)
			if err != nil {
				return err
			}
			defer rows.Close()

			for rows.Next() {
				var workspace Workspace

				err := rows.Scan(
					&workspace.ID,
					&workspace.OrganizationID,
					&workspace.Name,
					&workspace.Slug,
					&workspace.Description,
					&workspace.Type,
					&workspace.Status,
					&workspace.Timezone,
					&workspace.CreatedAt,
				)
				if err != nil {
					return err
				}

				workspaces = append(
					workspaces,
					workspace,
				)
			}

			return rows.Err()
		},
	)

	return workspaces, err
}
