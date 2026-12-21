package response

import (
	"encoding/json"
	"net/http"
)

type Envelope struct {
	Success bool      `json:"success"`
	Data    any       `json:"data,omitempty"`
	Error   *APIError `json:"error,omitempty"`
}

type APIError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

func JSON(
	w http.ResponseWriter,
	status int,
	data any,
) {
	w.Header().Set(
		"Content-Type",
		"application/json",
	)

	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func Success(
	w http.ResponseWriter,
	status int,
	data any,
) {
	JSON(w, status, Envelope{
		Success: true,
		Data:    data,
	})
}

func Error(
	w http.ResponseWriter,
	status int,
	code string,
	message string,
) {
	JSON(w, status, Envelope{
		Success: false,
		Error: &APIError{
			Code:    code,
			Message: message,
		},
	})
}
