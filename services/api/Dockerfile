FROM golang:1.26-alpine AS builder

WORKDIR /app

RUN apk add --no-cache ca-certificates git

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 go build \
    -trimpath \
    -ldflags="-s -w" \
    -o /app/leona-api \
    ./cmd/api

FROM alpine:3.22

RUN apk add --no-cache ca-certificates \
    && addgroup -S leona \
    && adduser -S leona -G leona

WORKDIR /app

COPY --from=builder /app/leona-api .

USER leona

EXPOSE 8080

ENTRYPOINT ["./leona-api"]
