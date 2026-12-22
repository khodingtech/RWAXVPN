package config

import (
	"fmt"
	"os"
	"strconv"
)

type Config struct {
	NodeID            string
	NodeToken         string
	WireGuardIface    string
	WireGuardPort     int
	APIWsURL          string
	IdleExpiryMinutes int
	ReportIntervalSec int
}

func Load() (*Config, error) {
	cfg := &Config{
		NodeID:            getEnv("NODE_ID", "jhb-01"),
		NodeToken:         getEnv("NODE_TOKEN", "test-node-token-12345"),
		WireGuardIface:    getEnv("WIREGUARD_IFACE", "wg0"),
		WireGuardPort:     parseInt(getEnv("WIREGUARD_PORT", "51820"), 51820),
		APIWsURL:          getEnv("API_WS_URL", "ws://localhost:3001"),
		IdleExpiryMinutes: parseInt(getEnv("IDLE_EXPIRY_MINUTES", "10"), 10),
		ReportIntervalSec: parseInt(getEnv("REPORT_INTERVAL_SEC", "60"), 60),
	}

	if cfg.NodeID == "" || cfg.NodeToken == "" {
		return nil, fmt.Errorf("NODE_ID and NODE_TOKEN are required")
	}

	if cfg.APIWsURL == "" {
		return nil, fmt.Errorf("API_WS_URL is required")
	}

	return cfg, nil
}

func getEnv(key, defaultValue string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return defaultValue
}

func parseInt(s string, defaultValue int) int {
	if v, err := strconv.Atoi(s); err == nil && v > 0 {
		return v
	}
	return defaultValue
}
