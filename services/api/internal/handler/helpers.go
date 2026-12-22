package handler

import (
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"

	"github.com/leona-ai/api/internal/middleware"
	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
)

func requireWorkspacePermission(
	w http.ResponseWriter,
	r *http.Request,
	repo *repository.PermissionRepository,
	permission string,
) (uuid.UUID, uuid.UUID, bool) {
	user := middleware.GetUser(r.Context())

	if user == nil {
		response.Error(
			w,
			http.StatusUnauthorized,
			"UNAUTHORIZED",
			"Authentication required",
		)

		return uuid.Nil, uuid.Nil, false
	}

	workspaceID, err := uuid.Parse(
		chi.URLParam(r, "workspaceID"),
	)

	if err != nil || workspaceID == uuid.Nil {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_WORKSPACE",
			"Invalid workspace ID",
		)

		return uuid.Nil, uuid.Nil, false
	}

	allowed, err := repo.HasPermission(
		r.Context(),
		user.ID,
		workspaceID,
		permission,
	)

	if err != nil {
		handleRepositoryError(w, err)

		return uuid.Nil, uuid.Nil, false
	}

	if !allowed {
		response.Error(
			w,
			http.StatusForbidden,
			"FORBIDDEN",
			"Insufficient workspace permissions",
		)

		return uuid.Nil, uuid.Nil, false
	}

	return user.ID, workspaceID, true
}

func parsePagination(
	w http.ResponseWriter,
	r *http.Request,
) (int, int, bool) {
	limit := 50
	offset := 0

	if value := r.URL.Query().Get("limit"); value != "" {
		parsed, err := strconv.Atoi(value)

		if err != nil || parsed < 1 || parsed > 100 {
			response.Error(
				w,
				http.StatusBadRequest,
				"INVALID_LIMIT",
				"Limit must be between 1 and 100",
			)

			return 0, 0, false
		}

		limit = parsed
	}

	if value := r.URL.Query().Get("offset"); value != "" {
		parsed, err := strconv.Atoi(value)

		if err != nil || parsed < 0 || parsed > 100000 {
			response.Error(
				w,
				http.StatusBadRequest,
				"INVALID_OFFSET",
				"Offset must be between 0 and 100000",
			)

			return 0, 0, false
		}

		offset = parsed
	}

	return limit, offset, true
}

func decodeJSON(
	w http.ResponseWriter,
	r *http.Request,
	destination any,
) bool {
	r.Body = http.MaxBytesReader(
		w,
		r.Body,
		16*1024,
	)

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(destination); err != nil {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_BODY",
			"Invalid JSON request body",
		)

		return false
	}

	if err := decoder.Decode(new(any)); err != io.EOF {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_BODY",
			"Request must contain one JSON object",
		)

		return false
	}

	return true
}

func handleRepositoryError(
	w http.ResponseWriter,
	err error,
) {
	var pgErr *pgconn.PgError

	if errors.As(err, &pgErr) {
		switch pgErr.Code {
		case "42501":
			response.Error(
				w,
				http.StatusForbidden,
				"FORBIDDEN",
				"Insufficient permissions",
			)

			return

		case "23505":
			response.Error(
				w,
				http.StatusConflict,
				"ALREADY_EXISTS",
				"Resource already exists",
			)

			return

		case "22023":
			response.Error(
				w,
				http.StatusBadRequest,
				"INVALID_INPUT",
				"Invalid resource data",
			)

			return

		case "23503":
			response.Error(
				w,
				http.StatusBadRequest,
				"INVALID_REFERENCE",
				"Referenced resource does not exist",
			)

			return
		}
	}

	slog.Error(
		"repository operation failed",
		"error",
		err,
	)

	response.Error(
		w,
		http.StatusInternalServerError,
		"INTERNAL_ERROR",
		"Unable to complete request",
	)
}
