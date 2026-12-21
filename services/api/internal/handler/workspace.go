package handler

import (
	"log/slog"
	"net/http"

	"github.com/leona-ai/api/internal/middleware"
	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
)

type WorkspaceHandler struct {
	repository *repository.WorkspaceRepository
}

func NewWorkspaceHandler(
	repo *repository.WorkspaceRepository,
) *WorkspaceHandler {
	return &WorkspaceHandler{
		repository: repo,
	}
}

func (h *WorkspaceHandler) List(
	w http.ResponseWriter,
	r *http.Request,
) {
	user := middleware.GetUser(r.Context())

	workspaces, err := h.repository.List(
		r.Context(),
		user.ID,
	)
	if err != nil {
		slog.Error(
			"failed to list workspaces",
			"error",
			err,
		)

		response.Error(
			w,
			http.StatusInternalServerError,
			"INTERNAL_ERROR",
			"Unable to retrieve workspaces",
		)
		return
	}

	response.Success(
		w,
		http.StatusOK,
		workspaces,
	)
}
