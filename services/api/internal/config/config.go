package config

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Environment           string
	Port                  string
	DatabaseURL           string
	SupabaseURL           string
	SupabaseAnonKey       string
	CORSAllowedOrigin     string
	ScraperURL            string
	ScraperInternalAPIKey string
}

func Load() (*Config, error) {
	_ = godotenv.Load()

	cfg := &Config{
		Environment:       getEnv("APP_ENV", "development"),
		Port:              getEnv("PORT", "8080"),
		DatabaseURL:       os.Getenv("DATABASE_URL"),
		SupabaseURL:       os.Getenv("SUPABASE_URL"),
		SupabaseAnonKey:   os.Getenv("SUPABASE_ANON_KEY"),
		CORSAllowedOrigin: getEnv("CORS_ALLOWED_ORIGIN", "http://localhost:3000"),
		ScraperURL: getEnv(
			"SCRAPER_URL",
			"http://127.0.0.1:8001",
		),
		ScraperInternalAPIKey: os.Getenv(
			"SCRAPER_INTERNAL_API_KEY",
		),
	}

	required := map[string]string{
		"DATABASE_URL":      cfg.DatabaseURL,
		"SUPABASE_URL":      cfg.SupabaseURL,
		"SUPABASE_ANON_KEY": cfg.SupabaseAnonKey,
	}

	for key, value := range required {
		if value == "" {
			return nil, fmt.Errorf(
				"missing required environment variable: %s",
				key,
			)
		}
	}

	return cfg, nil
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}

	return fallback
}
