package auth

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
)

var ErrUnauthorized = errors.New("unauthorized")
var ErrUnavailable = errors.New("authentication service unavailable")

type User struct {
	ID    uuid.UUID `json:"id"`
	Email string    `json:"email"`
}

type Service struct {
	url    string
	apiKey string
	client *http.Client
}

func NewService(
	url string,
	apiKey string,
) *Service {
	return &Service{
		url:    strings.TrimRight(url, "/"),
		apiKey: apiKey,
		client: &http.Client{
			Timeout: 10 * time.Second,
			CheckRedirect: func(
				req *http.Request,
				via []*http.Request,
			) error {
				return http.ErrUseLastResponse
			},
		},
	}
}

func (s *Service) VerifyToken(
	ctx context.Context,
	token string,
) (*User, error) {
	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodGet,
		s.url+"/auth/v1/user",
		nil,
	)
	if err != nil {
		return nil, ErrUnavailable
	}

	req.Header.Set("apikey", s.apiKey)
	req.Header.Set(
		"Authorization",
		"Bearer "+token,
	)

	res, err := s.client.Do(req)
	if err != nil {
		return nil, ErrUnavailable
	}
	defer res.Body.Close()

	if res.StatusCode == http.StatusUnauthorized ||
		res.StatusCode == http.StatusForbidden {
		return nil, ErrUnauthorized
	}

	if res.StatusCode != http.StatusOK {
		return nil, ErrUnavailable
	}

	var user User

	err = json.NewDecoder(
		io.LimitReader(res.Body, 1<<20),
	).Decode(&user)

	if err != nil || user.ID == uuid.Nil {
		return nil, ErrUnavailable
	}

	return &user, nil
}
