package handler

import (
	"log/slog"
	"net/http"

	"github.com/leona-ai/api/internal/middleware"
	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
)

type ConnectorHandler struct {
	repository *repository.ConnectorRepository
}

func NewConnectorHandler(
	repo *repository.ConnectorRepository,
) *ConnectorHandler {
	return &ConnectorHandler{
		repository: repo,
	}
}

func (h *ConnectorHandler) List(
	w http.ResponseWriter,
	r *http.Request,
) {
	user := middleware.GetUser(r.Context())

	connectors, err := h.repository.List(
		r.Context(),
		user.ID,
	)
	if err != nil {
		slog.Error(
			"failed to list connectors",
			"error",
			err,
		)

		response.Error(
			w,
			http.StatusInternalServerError,
			"INTERNAL_ERROR",
			"Unable to retrieve source connectors",
		)
		return
	}

	response.Success(
		w,
		http.StatusOK,
		connectors,
	)
}
