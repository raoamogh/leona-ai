package server

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/leona-ai/api/internal/auth"
	"github.com/leona-ai/api/internal/config"
	"github.com/leona-ai/api/internal/handler"
	"github.com/leona-ai/api/internal/middleware"
	"github.com/leona-ai/api/internal/repository"
	"github.com/leona-ai/api/internal/response"
	"github.com/leona-ai/api/internal/scraper"
)

func NewRouter(
	cfg *config.Config,
	db *pgxpool.Pool,
) http.Handler {
	router := chi.NewRouter()

	router.Use(chimiddleware.RequestID)
	router.Use(chimiddleware.Logger)
	router.Use(chimiddleware.Recoverer)
	router.Use(chimiddleware.Timeout(75 * time.Second))

	router.Use(cors.Handler(cors.Options{
		AllowedOrigins: []string{
			cfg.CORSAllowedOrigin,
		},
		AllowedMethods: []string{
			"GET",
			"POST",
			"PUT",
			"PATCH",
			"DELETE",
			"OPTIONS",
		},
		AllowedHeaders: []string{
			"Accept",
			"Authorization",
			"Content-Type",
		},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	authService := auth.NewService(
		cfg.SupabaseURL,
		cfg.SupabaseAnonKey,
	)

	healthHandler := handler.NewHealthHandler(db)

	workspaceRepo := repository.NewWorkspaceRepository(db)
	workspaceHandler := handler.NewWorkspaceHandler(
		workspaceRepo,
	)

	connectorRepo := repository.NewConnectorRepository(db)
	connectorHandler := handler.NewConnectorHandler(
		connectorRepo,
	)

	permissionRepo := repository.NewPermissionRepository(db)

	contactRepo := repository.NewContactRepository(db)

	contactHandler := handler.NewContactHandler(
		contactRepo,
		permissionRepo,
	)

	sourceRepo := repository.NewSourceRepository(db)

	sourceHandler := handler.NewSourceHandler(
		sourceRepo,
		permissionRepo,
	)

	var scraperClient *scraper.Client

	if cfg.ScraperInternalAPIKey != "" {
		scraperClient = scraper.NewClient(
			cfg.ScraperURL,
			cfg.ScraperInternalAPIKey,
		)
	}

	ingestionRepo :=
		repository.NewContactIngestionRepository(db)

	extractionHandler := handler.NewExtractionHandler(
		sourceRepo,
		permissionRepo,
		ingestionRepo,
		scraperClient,
	)

	router.Get("/health", healthHandler.Health)
	router.Get("/ready", healthHandler.Ready)

	router.Route("/api/v1", func(r chi.Router) {
		r.Use(middleware.Authenticate(authService))

		r.Get("/me", handler.CurrentUser)
		r.Get("/workspaces", workspaceHandler.List)
		r.Get("/connectors", connectorHandler.List)
		r.Route(
			"/workspaces/{workspaceID}",
			func(r chi.Router) {
				r.Get("/contacts", contactHandler.List)
				r.Get("/contacts/stats", contactHandler.Stats)

				r.Get("/sources", sourceHandler.List)
				r.Post("/sources", sourceHandler.Create)
				r.Post(
					"/sources/{sourceID}/extract",
					extractionHandler.Run,
				)
			},
		)
	})

	router.NotFound(func(
		w http.ResponseWriter,
		r *http.Request,
	) {
		response.Error(
			w,
			http.StatusNotFound,
			"NOT_FOUND",
			"Endpoint not found",
		)
	})

	return router
}
