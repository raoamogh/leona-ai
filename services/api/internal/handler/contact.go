package handler

import (
	"net/http"

	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
)

type ContactHandler struct {
	repository  *repository.ContactRepository
	permissions *repository.PermissionRepository
}

func NewContactHandler(
	repo *repository.ContactRepository,
	permissions *repository.PermissionRepository,
) *ContactHandler {
	return &ContactHandler{
		repository:  repo,
		permissions: permissions,
	}
}

func (h *ContactHandler) List(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, workspaceID, ok := requireWorkspacePermission(
		w,
		r,
		h.permissions,
		"contacts.read",
	)

	if !ok {
		return
	}

	limit, offset, ok := parsePagination(w, r)

	if !ok {
		return
	}

	contactType := r.URL.Query().Get("type")

	if contactType != "" &&
		contactType != "email" &&
		contactType != "phone" {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_CONTACT_TYPE",
			"Contact type must be email or phone",
		)

		return
	}

	contacts, err := h.repository.List(
		r.Context(),
		userID,
		workspaceID,
		contactType,
		limit,
		offset,
	)

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	response.Success(
		w,
		http.StatusOK,
		map[string]any{
			"items":  contacts,
			"limit":  limit,
			"offset": offset,
		},
	)
}

func (h *ContactHandler) Stats(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, workspaceID, ok := requireWorkspacePermission(
		w,
		r,
		h.permissions,
		"contacts.read",
	)

	if !ok {
		return
	}

	stats, err := h.repository.Stats(
		r.Context(),
		userID,
		workspaceID,
	)

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	response.Success(
		w,
		http.StatusOK,
		stats,
	)
}
