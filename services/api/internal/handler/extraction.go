package handler

import (
	"errors"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
	"github.com/leona-ai/api/internal/scraper"
)

type ExtractionHandler struct {
	sources     *repository.SourceRepository
	permissions *repository.PermissionRepository
	ingestion   *repository.ContactIngestionRepository
	client      *scraper.Client
}

type RunExtractionRequest struct {
	DefaultRegion string `json:"default_region"`
	ExtractEmails bool   `json:"extract_emails"`
	ExtractPhones bool   `json:"extract_phones"`
}

func NewExtractionHandler(
	sources *repository.SourceRepository,
	permissions *repository.PermissionRepository,
	ingestion *repository.ContactIngestionRepository,
	client *scraper.Client,
) *ExtractionHandler {
	return &ExtractionHandler{
		sources:     sources,
		permissions: permissions,
		ingestion:   ingestion,
		client:      client,
	}
}

func (h *ExtractionHandler) Run(
	w http.ResponseWriter,
	r *http.Request,
) {
	userID, workspaceID, ok := requireWorkspacePermission(
		w,
		r,
		h.permissions,
		"scrapers.execute",
	)

	if !ok {
		return
	}

	if h.client == nil {
		response.Error(
			w,
			http.StatusServiceUnavailable,
			"SCRAPER_UNAVAILABLE",
			"Extraction service is not configured",
		)
		return
	}

	ctx := r.Context()

	for _, permission := range []string{
		"sources.read",
		"contacts.manage",
	} {
		allowed, err := h.permissions.HasPermission(
			ctx,
			userID,
			workspaceID,
			permission,
		)

		if err != nil {
			handleRepositoryError(w, err)
			return
		}

		if !allowed {
			response.Error(
				w,
				http.StatusForbidden,
				"FORBIDDEN",
				"Insufficient workspace permissions",
			)
			return
		}
	}

	sourceID, err := uuid.Parse(
		chi.URLParam(r, "sourceID"),
	)

	if err != nil || sourceID == uuid.Nil {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_SOURCE",
			"Invalid source ID",
		)
		return
	}

	var request RunExtractionRequest

	if !decodeJSON(w, r, &request) {
		return
	}

	if !request.ExtractEmails &&
		!request.ExtractPhones {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_EXTRACTION_TYPE",
			"Select email, phone or both",
		)
		return
	}

	request.DefaultRegion = strings.ToUpper(
		strings.TrimSpace(request.DefaultRegion),
	)

	if request.DefaultRegion != "" &&
		len(request.DefaultRegion) != 2 {
		response.Error(
			w,
			http.StatusBadRequest,
			"INVALID_REGION",
			"Use a two-letter country code",
		)
		return
	}

	source, err := h.sources.GetByID(
		ctx,
		userID,
		workspaceID,
		sourceID,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		response.Error(
			w,
			http.StatusNotFound,
			"SOURCE_NOT_FOUND",
			"Source not found",
		)
		return
	}

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	if source.AccessStatus != "permitted" ||
		!source.AutomatedAccess ||
		!source.BusinessContactCollection {
		response.Error(
			w,
			http.StatusForbidden,
			"SOURCE_RESTRICTED",
			"Source collection is not permitted",
		)
		return
	}

	result, err := h.client.ExtractWebsite(
		ctx,
		scraper.WebsiteRequest{
			URL:             source.URL,
			DefaultRegion:   request.DefaultRegion,
			ExtractEmails:   request.ExtractEmails,
			ExtractPhones:   request.ExtractPhones,
			AccessStatus:    source.AccessStatus,
			AutomatedAccess: source.AutomatedAccess,
			BusinessContactCollection: source.
				BusinessContactCollection,
		},
	)

	if err != nil {
		response.Error(
			w,
			http.StatusBadGateway,
			"EXTRACTION_FAILED",
			"Unable to complete source extraction",
		)
		return
	}

	// Recheck permissions before privileged persistence.
	allowed, err := h.permissions.HasPermission(
		ctx,
		userID,
		workspaceID,
		"contacts.manage",
	)

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	if !allowed {
		response.Error(
			w,
			http.StatusForbidden,
			"FORBIDDEN",
			"Contact management permission required",
		)
		return
	}

	saved, err := h.ingestion.Save(
		ctx,
		workspaceID,
		sourceID,
		result.Contacts,
	)

	if err != nil {
		handleRepositoryError(w, err)
		return
	}

	response.Success(
		w,
		http.StatusOK,
		map[string]any{
			"source_id":      sourceID,
			"total_contacts": result.TotalContacts,
			"total_emails":   result.TotalEmails,
			"total_phones":   result.TotalPhones,
			"ingestion":      saved,
		},
	)
}
