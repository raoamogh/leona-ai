package handler

import "testing"

func TestNormalizeSourceURL(t *testing.T) {
	tests := []struct {
		name  string
		input string
		want  string
		valid bool
	}{
		{
			"valid HTTPS",
			"https://example.com/contact",
			"https://example.com/contact",
			true,
		},
		{
			"normalize hostname",
			"https://EXAMPLE.COM",
			"https://example.com/",
			true,
		},
		{
			"standard port",
			"https://example.com:443",
			"https://example.com/",
			true,
		},
		{
			"HTTP rejected",
			"http://example.com",
			"",
			false,
		},
		{
			"localhost rejected",
			"https://localhost",
			"",
			false,
		},
		{
			"private IP rejected",
			"https://192.168.1.1",
			"",
			false,
		},
		{
			"credentials rejected",
			"https://user:pass@example.com",
			"",
			false,
		},
		{
			"custom port rejected",
			"https://example.com:8080",
			"",
			false,
		},
		{
			"fragment rejected",
			"https://example.com/#test",
			"",
			false,
		},
		{
			"internal host rejected",
			"https://metadata.internal",
			"",
			false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, valid := normalizeSourceURL(tt.input)

			if valid != tt.valid {
				t.Fatalf(
					"valid = %v, want %v",
					valid,
					tt.valid,
				)
			}

			if got != tt.want {
				t.Errorf(
					"URL = %q, want %q",
					got,
					tt.want,
				)
			}
		})
	}
}
