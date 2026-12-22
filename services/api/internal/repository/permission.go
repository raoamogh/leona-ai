package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/database"
)

type PermissionRepository struct {
	pool *pgxpool.Pool
}

func NewPermissionRepository(
	pool *pgxpool.Pool,
) *PermissionRepository {
	return &PermissionRepository{pool: pool}
}

func (r *PermissionRepository) HasPermission(
	ctx context.Context,
	userID uuid.UUID,
	workspaceID uuid.UUID,
	permission string,
) (bool, error) {
	var allowed bool

	err := database.WithUser(
		ctx,
		r.pool,
		userID,
		func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `
				SELECT private.has_workspace_permission(
					$1,
					$2
				)
			`, workspaceID, permission).Scan(&allowed)
		},
	)

	return allowed, err
}
