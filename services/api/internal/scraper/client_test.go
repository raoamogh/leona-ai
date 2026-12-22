package scraper

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestStatus(t *testing.T) {
	server := httptest.NewServer(
		http.HandlerFunc(
			func(w http.ResponseWriter, r *http.Request) {
				if r.Header.Get("X-Internal-Key") != "test-key" {
					w.WriteHeader(http.StatusUnauthorized)
					return
				}

				if r.URL.Path != "/api/v1/status" {
					w.WriteHeader(http.StatusNotFound)
					return
				}

				w.Header().Set(
					"Content-Type",
					"application/json",
				)

				fmt.Fprint(w, `{
					"success": true,
					"data": {
						"service": "leona-scraper",
						"status": "operational",
						"extraction_types": [
							"email",
							"phone"
						]
					}
				}`)
			},
		),
	)

	defer server.Close()

	client := NewClient(
		server.URL,
		"test-key",
	)

	result, err := client.Status(
		context.Background(),
	)

	if err != nil {
		t.Fatal(err)
	}

	if result.Status != "operational" {
		t.Fatal("unexpected service status")
	}

	if len(result.ExtractionTypes) != 2 {
		t.Fatal("unexpected extraction types")
	}
}

func TestUnauthorized(t *testing.T) {
	server := httptest.NewServer(
		http.HandlerFunc(
			func(w http.ResponseWriter, r *http.Request) {
				w.WriteHeader(
					http.StatusUnauthorized,
				)
			},
		),
	)

	defer server.Close()

	client := NewClient(
		server.URL,
		"invalid-key",
	)

	_, err := client.Status(
		context.Background(),
	)

	if err == nil {
		t.Fatal("expected authentication error")
	}
}

func TestExtraction(t *testing.T) {
	server := httptest.NewServer(
		http.HandlerFunc(
			func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodPost {
					w.WriteHeader(
						http.StatusMethodNotAllowed,
					)
					return
				}

				if r.URL.Path != "/api/v1/extraction/contacts" {
					w.WriteHeader(
						http.StatusNotFound,
					)
					return
				}

				if r.Header.Get("X-Internal-Key") != "test-key" {
					w.WriteHeader(
						http.StatusUnauthorized,
					)
					return
				}

				fmt.Fprint(w, `{
					"success": true,
					"data": {
						"source_url": "https://example.com/",
						"total_contacts": 1,
						"total_emails": 1,
						"total_phones": 0,
						"contacts": [
							{
								"type": "email",
								"value": "info@example.com",
								"normalized_value": "info@example.com",
								"source_url": "https://example.com/",
								"verification_status": "format_valid",
								"outreach_status": "pending_review",
								"discovered_at": "2026-12-22T00:00:00Z"
							}
						]
					}
				}`)
			},
		),
	)

	defer server.Close()

	client := NewClient(
		server.URL,
		"test-key",
	)

	result, err := client.Extract(
		context.Background(),
		ExtractionRequest{
			Content:          "<html></html>",
			SourceURL:        "https://example.com/",
			ExtractEmails:    true,
			AuthorizedSource: true,
		},
	)

	if err != nil {
		t.Fatal(err)
	}

	if result.TotalContacts != 1 {
		t.Fatal("unexpected contact count")
	}

	if len(result.Contacts) != 1 {
		t.Fatal("unexpected contact list")
	}

	if result.Contacts[0].NormalizedValue != "info@example.com" {
		t.Fatal("unexpected contact value")
	}
}
