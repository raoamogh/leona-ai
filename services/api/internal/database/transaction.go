package database

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func WithUser(
	ctx context.Context,
	pool *pgxpool.Pool,
	userID uuid.UUID,
	fn func(pgx.Tx) error,
) error {
	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}

	defer tx.Rollback(context.Background())

	_, err = tx.Exec(
		ctx,
		"set local role authenticated",
	)
	if err != nil {
		return err
	}

	_, err = tx.Exec(
		ctx,
		`select set_config(
			'request.jwt.claim.sub',
			$1,
			true
		)`,
		userID.String(),
	)
	if err != nil {
		return err
	}

	if err := fn(tx); err != nil {
		return err
	}

	return tx.Commit(ctx)
}
