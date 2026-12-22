package scraper

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type Client struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
}

type Status struct {
	Service         string   `json:"service"`
	Status          string   `json:"status"`
	ExtractionTypes []string `json:"extraction_types"`
}

type Contact struct {
	Type               string    `json:"type"`
	Value              string    `json:"value"`
	NormalizedValue    string    `json:"normalized_value"`
	SourceURL          string    `json:"source_url"`
	VerificationStatus string    `json:"verification_status"`
	OutreachStatus     string    `json:"outreach_status"`
	DiscoveredAt       time.Time `json:"discovered_at"`
}

type ExtractionRequest struct {
	Content          string `json:"content"`
	SourceURL        string `json:"source_url"`
	DefaultRegion    string `json:"default_region,omitempty"`
	ExtractEmails    bool   `json:"extract_emails"`
	ExtractPhones    bool   `json:"extract_phones"`
	AuthorizedSource bool   `json:"authorized_source"`
}

type ExtractionResult struct {
	SourceURL     string    `json:"source_url"`
	TotalContacts int       `json:"total_contacts"`
	TotalEmails   int       `json:"total_emails"`
	TotalPhones   int       `json:"total_phones"`
	Contacts      []Contact `json:"contacts"`
}

func NewClient(baseURL, apiKey string) *Client {
	return &Client{
		baseURL: strings.TrimRight(baseURL, "/"),
		apiKey:  apiKey,
		httpClient: &http.Client{
			Timeout: 60 * time.Second,
			CheckRedirect: func(
				req *http.Request,
				via []*http.Request,
			) error {
				return http.ErrUseLastResponse
			},
		},
	}
}

func (c *Client) request(
	ctx context.Context,
	method string,
	path string,
	payload any,
	result any,
) error {
	var body io.Reader

	if payload != nil {
		data, err := json.Marshal(payload)
		if err != nil {
			return err
		}

		body = bytes.NewReader(data)
	}

	req, err := http.NewRequestWithContext(
		ctx,
		method,
		c.baseURL+path,
		body,
	)

	if err != nil {
		return err
	}

	req.Header.Set("Accept", "application/json")
	req.Header.Set("X-Internal-Key", c.apiKey)

	if payload != nil {
		req.Header.Set(
			"Content-Type",
			"application/json",
		)
	}

	res, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf(
			"scraper service unavailable: %w",
			err,
		)
	}

	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		return fmt.Errorf(
			"scraper returned HTTP %d",
			res.StatusCode,
		)
	}

	const maxResponseBytes = 5 * 1024 * 1024

	data, err := io.ReadAll(
		io.LimitReader(
			res.Body,
			maxResponseBytes+1,
		),
	)

	if err != nil {
		return err
	}

	if len(data) > maxResponseBytes {
		return errors.New(
			"scraper response exceeds size limit",
		)
	}

	var envelope struct {
		Success bool            `json:"success"`
		Data    json.RawMessage `json:"data"`
	}

	if err := json.Unmarshal(
		data,
		&envelope,
	); err != nil {
		return err
	}

	if !envelope.Success {
		return errors.New(
			"scraper request failed",
		)
	}

	return json.Unmarshal(
		envelope.Data,
		result,
	)
}

func (c *Client) Status(
	ctx context.Context,
) (Status, error) {
	var result Status

	err := c.request(
		ctx,
		http.MethodGet,
		"/api/v1/status",
		nil,
		&result,
	)

	return result, err
}

func (c *Client) Extract(
	ctx context.Context,
	request ExtractionRequest,
) (ExtractionResult, error) {
	var result ExtractionResult

	err := c.request(
		ctx,
		http.MethodPost,
		"/api/v1/extraction/contacts",
		request,
		&result,
	)

	return result, err
}

type WebsiteRequest struct {
	URL                       string `json:"url"`
	DefaultRegion             string `json:"default_region,omitempty"`
	ExtractEmails             bool   `json:"extract_emails"`
	ExtractPhones             bool   `json:"extract_phones"`
	AccessStatus              string `json:"access_status"`
	AutomatedAccess           bool   `json:"automated_access"`
	BusinessContactCollection bool   `json:"business_contact_collection"`
}

func (c *Client) ExtractWebsite(
	ctx context.Context,
	request WebsiteRequest,
) (ExtractionResult, error) {
	var result ExtractionResult

	err := c.request(
		ctx,
		http.MethodPost,
		"/api/v1/sources/website/extract",
		request,
		&result,
	)

	return result, err
}
