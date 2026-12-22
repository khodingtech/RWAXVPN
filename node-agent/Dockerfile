FROM golang:1.22-alpine AS builder

RUN apk add --no-cache wireguard-tools

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o rwaxvpn-agent .

FROM alpine:latest

RUN apk --no-cache add wireguard-tools

WORKDIR /app

COPY --from=builder /app/rwaxvpn-agent .
COPY --from=builder /usr/bin/wg /usr/bin/wg
COPY --from=builder /usr/bin/wg-quick /usr/bin/wg-quick

RUN addgroup -g 1001 -S wgagent && \
    adduser -S -u 1001 -G wgagent wgagent && \
    mkdir -p /etc/wireguard

USER wgagent

EXPOSE 51820/udp

CMD ["./rwaxvpn-agent"]
