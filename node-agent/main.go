package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/khoding-technologies/rwaxvpn/node-agent/agent"
	"github.com/khoding-technologies/rwaxvpn/node-agent/config"
)

func main() {
	// Load configuration from environment
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	log.Printf("Starting RWAXVPN Node Agent")
	log.Printf("  Node ID: %s", cfg.NodeID)
	log.Printf("  WireGuard: %s:%d", cfg.WireGuardIface, cfg.WireGuardPort)
	log.Printf("  API WebSocket: %s", cfg.APIWsURL)
	log.Printf("  Idle expiry: %d min", cfg.IdleExpiryMinutes)

	// Create agent instance
	ag, err := agent.New(cfg)
	if err != nil {
		log.Fatalf("Failed to create agent: %v", err)
	}

	// Setup signal handling
	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGTERM, syscall.SIGINT)

	// Start agent in background
	go func() {
		if err := ag.Start(); err != nil {
			log.Fatalf("Agent exited: %v", err)
		}
	}()

	// Wait for shutdown signal
	sig := <-sigCh
	log.Printf("Received signal %v, shutting down...", sig)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := ag.Stop(ctx); err != nil {
		log.Printf("Agent stop error: %v", err)
	}

	log.Println("Agent stopped gracefully")
}
