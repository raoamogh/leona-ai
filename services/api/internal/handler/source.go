package handler

import (
	"net"
	"net/http"
	"net/url"
	"strings"
	"unicode"

	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
)

type SourceHandler struct {
	repository  *repository.SourceRepository
	permissions *repository.PermissionRepository
}

type CreateSourceRequest struct {
	Name string `json:"name"`
	URL  string `json:"url"`
}

func NewSourceHandler(
	repo *repository.SourceRepository,
	permissions *repository.PermissionRepository,
) *SourceHandler {
	return &SourceHandler{
		repository:  repo,
		permissions: permissions,
	}
}

func (h *SourceHandler) List(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, workspaceID, ok := requireWorkspacePermission(
		w,
		r,
		h.permissions,
		"sources.read",
	)

	if !ok {
		return
	}

	limit, offset, ok := parsePagination(w, r)

	if !ok {
		return
	}

	sources, err := h.repository.List(
		r.Context(),
		userID,
		workspaceID,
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
			"items":  sources,
			"limit":  limit,
			"offset": offset,
		},
	)
}

func (h *SourceHandler) Create(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, workspaceID, ok := requireWorkspacePermission(
		w,
		r,
		h.permissions,
		"sources.manage",
	)

	if !ok {
		return
	}

	var request CreateSourceRequest

	if !decodeJSON(w, r, &request) {
		return
	}

	request.Name = strings.TrimSpace(request.Name)
	request.URL = strings.TrimSpace(request.URL)

	if request.Name == "" || len(request.Name) > 200 {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_NAME",
			"Source name must contain 1 to 200 bytes",
		)

		return
	}

	normalizedURL, valid := normalizeSourceURL(
		request.URL,
	)

	if !valid {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_URL",
			"A valid public HTTPS website URL is required",
		)

		return
	}

	source, err := h.repository.Create(
		r.Context(),
		userID,
		workspaceID,
		request.Name,
		normalizedURL,
	)

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	response.Success(
		w,
		http.StatusCreated,
		source,
	)
}

func normalizeSourceURL(
	rawURL string,
) (string, bool) {
	if rawURL == "" || len(rawURL) > 2048 {
		return "", false
	}

	if strings.Contains(rawURL, "\\") {
		return "", false
	}

	for _, character := range rawURL {
		if unicode.IsControl(character) ||
			unicode.IsSpace(character) {
			return "", false
		}
	}

	parsed, err := url.Parse(rawURL)

	if err != nil ||
		parsed.Scheme != "https" ||
		parsed.Host == "" ||
		parsed.User != nil ||
		parsed.Fragment != "" ||
		parsed.Opaque != "" {
		return "", false
	}

	if parsed.Port() != "" && parsed.Port() != "443" {
		return "", false
	}

	hostname := strings.ToLower(
		strings.TrimSuffix(parsed.Hostname(), "."),
	)

	if hostname == "" ||
		!strings.Contains(hostname, ".") ||
		net.ParseIP(hostname) != nil ||
		strings.HasSuffix(hostname, ".localhost") ||
		strings.HasSuffix(hostname, ".local") ||
		strings.HasSuffix(hostname, ".internal") {
		return "", false
	}

	parsed.Host = hostname

	if parsed.Path == "" {
		parsed.Path = "/"
	}

	return parsed.String(), true
}
