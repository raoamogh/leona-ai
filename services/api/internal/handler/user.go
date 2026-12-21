package handler

import (
	"net/http"

	"github.com/leona-ai/api/internal/middleware"
	"github.com/leona-ai/api/internal/response"
)

func CurrentUser(
	w http.ResponseWriter,
	r *http.Request,
) {
	user := middleware.GetUser(r.Context())

	if user == nil {
		response.Error(
			w,
			http.StatusUnauthorized,
			"UNAUTHORIZED",
			"Authentication required",
		)
		return
	}

	response.Success(w, http.StatusOK, user)
}
