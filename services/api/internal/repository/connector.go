package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/database"
)

type Connector struct {
	ID           string  `json:"id"`
	Name         string  `json:"name"`
	Description  *string `json:"description"`
	AccessMethod string  `json:"access_method"`
	Enabled      bool    `json:"enabled"`
}

type ConnectorRepository struct {
	db *pgxpool.Pool
}

func NewConnectorRepository(
	db *pgxpool.Pool,
) *ConnectorRepository {
	return &ConnectorRepository{db: db}
}

func (r *ConnectorRepository) List(
	ctx context.Context,
	userID uuid.UUID,
) ([]Connector, error) {
	connectors := make([]Connector, 0)

	err := database.WithUser(
		ctx,
		r.db,
		userID,
		func(tx pgx.Tx) error {
			rows, err := tx.Query(ctx, `
				select
					id,
					name,
					description,
					access_method,
					enabled
				from public.source_connectors
				order by name
			`)
			if err != nil {
				return err
			}
			defer rows.Close()

			for rows.Next() {
				var connector Connector

				err := rows.Scan(
					&connector.ID,
					&connector.Name,
					&connector.Description,
					&connector.AccessMethod,
					&connector.Enabled,
				)
				if err != nil {
					return err
				}

				connectors = append(
					connectors,
					connector,
				)
			}

			return rows.Err()
		},
	)

	return connectors, err
}
