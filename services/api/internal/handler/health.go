package handler

import (
	"context"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/leona-ai/api/internal/response"
)

type HealthHandler struct {
	db *pgxpool.Pool
}

func NewHealthHandler(
	db *pgxpool.Pool,
) *HealthHandler {
	return &HealthHandler{db: db}
}

func (h *HealthHandler) Health(
	w http.ResponseWriter,
	r *http.Request,
) {
	response.Success(w, http.StatusOK, map[string]any{
		"service": "leona-api",
		"status":  "healthy",
		"version": "0.1.0",
	})
}

func (h *HealthHandler) Ready(
	w http.ResponseWriter,
	r *http.Request,
) {
	ctx, cancel := context.WithTimeout(
		r.Context(),
		3*time.Second,
	)
	defer cancel()

	if err := h.db.Ping(ctx); err != nil {
		response.Error(
			w,
			http.StatusServiceUnavailable,
			"DATABASE_UNAVAILABLE",
			"Database unavailable",
		)
		return
	}

	response.Success(w, http.StatusOK, map[string]any{
		"status":   "ready",
		"database": "connected",
	})
}
