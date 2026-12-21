package middleware

import (
	"context"
	"errors"
	"net/http"
	"strings"

	"github.com/leona-ai/api/internal/auth"
	"github.com/leona-ai/api/internal/response"
)

type contextKey string

const userKey contextKey = "authenticated_user"

func Authenticate(
	service *auth.Service,
) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(
			func(w http.ResponseWriter, r *http.Request) {
				header := r.Header.Get("Authorization")

				parts := strings.Fields(header)

				if len(parts) != 2 ||
					!strings.EqualFold(parts[0], "Bearer") {
					response.Error(
						w,
						http.StatusUnauthorized,
						"UNAUTHORIZED",
						"Authentication required",
					)
					return
				}

				user, err := service.VerifyToken(
					r.Context(),
					parts[1],
				)

				if errors.Is(err, auth.ErrUnauthorized) {
					response.Error(
						w,
						http.StatusUnauthorized,
						"INVALID_TOKEN",
						"Invalid or expired access token",
					)
					return
				}

				if err != nil {
					response.Error(
						w,
						http.StatusServiceUnavailable,
						"AUTH_UNAVAILABLE",
						"Authentication temporarily unavailable",
					)
					return
				}

				ctx := context.WithValue(
					r.Context(),
					userKey,
					user,
				)

				next.ServeHTTP(
					w,
					r.WithContext(ctx),
				)
			},
		)
	}
}

func GetUser(ctx context.Context) *auth.User {
	user, _ := ctx.Value(userKey).(*auth.User)

	return user
}
