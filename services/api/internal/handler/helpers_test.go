package handler

import (
	"net/http/httptest"
	"testing"
)

func TestParsePagination(t *testing.T) {
	tests := []struct {
		query  string
		limit  int
		offset int
		valid  bool
	}{
		{"", 50, 0, true},
		{"?limit=10&offset=20", 10, 20, true},
		{"?limit=100", 100, 0, true},
		{"?limit=0", 0, 0, false},
		{"?limit=101", 0, 0, false},
		{"?limit=abc", 0, 0, false},
		{"?offset=-1", 0, 0, false},
		{"?offset=100001", 0, 0, false},
	}

	for _, tt := range tests {
		t.Run(tt.query, func(t *testing.T) {
			request := httptest.NewRequest(
				"GET",
				"/contacts"+tt.query,
				nil,
			)

			recorder := httptest.NewRecorder()

			limit, offset, valid := parsePagination(
				recorder,
				request,
			)

			if valid != tt.valid {
				t.Fatalf(
					"valid = %v, want %v",
					valid,
					tt.valid,
				)
			}

			if limit != tt.limit ||
				offset != tt.offset {
				t.Errorf(
					"got (%d, %d), want (%d, %d)",
					limit,
					offset,
					tt.limit,
					tt.offset,
				)
			}
		})
	}
}
