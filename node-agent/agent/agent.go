package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net"
	"sync"
	"time"

	"github.com/gorilla/websocket"
	"golang.org/x/sys/unix"
	"golang.zx2c4.com/wireguard/device"
	"golang.zx2c4.com/wireguard/wgctrl"
	"github.com/google/uuid"
)

type Agent struct {
	cfg    *config.Config
	wg     *wgctrl.Client
	mu     sync.RWMutex
	peers  map[string]*PeerState
	done   chan struct{}
	conn   *websocket.Conn
}

type PeerState struct {
	PublicKey     string
	TxBytes       uint64
	RxBytes       uint64
	LastHandshake time.Time
}

type Message struct {
	ID        string                 `json:"id"`
	Type      string                 `json:"type"`
	Payload   map[string]interface{} `json:"payload"`
	RequestID string                 `json:"request_id,omitempty"`
	Error     string                 `json:"error,omitempty"`
}

func New(cfg *config.Config) (*Agent, error) {
	wg, err := wgctrl.New()
	if err != nil {
		return nil, fmt.Errorf("failed to create wgctrl client: %w", err)
	}
	return &Agent{
		cfg:    cfg,
		wg:     wg,
		peers:  make(map[string]*PeerState),
		done:   make(chan struct{}),
	}, nil
}

func (a *Agent) Start() error {
	log.Printf("Connecting to control plane WebSocket...")
	dialer := &websocket.Dialer{}
	conn, _, err := dialer.Dial(a.cfg.APIWsURL, nil)
	if err != nil {
		return fmt.Errorf("failed to connect: %w", err)
	}
	a.conn = conn
	log.Printf("Connected to control plane")

	// Send hello
	helloMsg := &Message{
		ID:      uuid.New().String(),
		Type:    "agent_hello",
		Payload: map[string]interface{}{"node_id": a.cfg.NodeID, "agent_version": "0.1.0"},
	}
	if err := conn.WriteJSON(helloMsg); err != nil {
		return fmt.Errorf("failed to send hello: %w", err)
	}

	go a.handleMessages()
	go a.meteringLoop()
	go a.idleExpiryLoop()

	<-a.done
	return nil
}

func (a *Agent) Stop(ctx context.Context) error {
	log.Println("Stopping agent...")
	close(a.done)
	if a.conn != nil {
		a.conn.Close()
	}
	return nil
}

func (a *Agent) handleMessages() {
	for {
		var msg Message
		if err := a.conn.ReadJSON(&msg); err != nil {
			log.Printf("Read error: %v", err)
			return
		}
		switch msg.Type {
		case "add_peer":
			if err := a.handleAddPeer(msg); err != nil {
				a.sendError(msg.ID, err.Error())
			} else {
				a.sendAck(msg.ID)
			}
		case "remove_peer":
			if err := a.handleRemovePeer(msg); err != nil {
				a.sendError(msg.ID, err.Error())
			} else {
				a.sendAck(msg.ID)
			}
		case "rotate_key":
			a.sendAck(msg.ID)
		}
	}
}

func (a *Agent) handleAddPeer(msg Message) error {
	payload := msg.Payload["peer"].(map[string]interface{})
	publicKey := payload["public_key"].(string)
	tunnelIP := payload["tunnel_ip"].(string)
	allowedIPs := payload["allowed_ips"].([]interface{})

	a.mu.Lock()
	a.peers[publicKey] = &PeerState{
		PublicKey:     publicKey,
		LastHandshake: time.Now(),
	}
	a.mu.Unlock()

	log.Printf("Added peer: %s at %s", publicKey, tunnelIP)
	return nil
}

func (a *Agent) handleRemovePeer(msg Message) error {
	publicKey := msg.Payload["public_key"].(string)
	a.mu.Lock()
	state := a.peers[publicKey]
	delete(a.peers, publicKey)
	a.mu.Unlock()

	log.Printf("Removed peer: %s", publicKey)
	return nil
}

func (a *Agent) meteringLoop() {
	ticker := time.NewTicker(time.Duration(a.cfg.ReportIntervalSec) * time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			a.reportUsage()
		case <-a.done:
			return
		}
	}
}

func (a *Agent) reportUsage() {
	dev, err := a.wg.Device(a.cfg.WireGuardIface)
	if err != nil {
		log.Printf("Device read error: %v", err)
		return
	}

	var deltas []map[string]interface{}
	for _, peer := range dev.Peers {
		a.mu.Lock()
		state, exists := a.peers[peer.PublicKey.String()]
		if !exists {
			state = &PeerState{PublicKey: peer.PublicKey.String()}
			a.peers[peer.PublicKey.String()] = state
		}
		txDelta := safeDelta(peer.TransmitBytes, state.TxBytes)
		rxDelta := safeDelta(peer.ReceiveBytes, state.RxBytes)
		state.TxBytes = peer.TransmitBytes
		state.RxBytes = peer.ReceiveBytes
		state.LastHandshake = peer.LastHandshakeTime
		a.mu.Unlock()

		if txDelta > 0 || rxDelta > 0 {
			deltas = append(deltas, map[string]interface{}{
				"public_key": peer.PublicKey.String(),
				"tx_delta":   txDelta,
				"rx_delta":   rxDelta,
			})
		}
	}

	reportMsg := &Message{
		ID:      uuid.New().String(),
		Type:    "usage_report",
		Payload: map[string]interface{}{"peers": deltas},
	}
	a.conn.WriteJSON(reportMsg)
}

func (a *Agent) idleExpiryLoop() {
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-ticker.C:
			a.checkIdlePeers()
		case <-a.done:
			return
		}
	}
}

func (a *Agent) checkIdlePeers() {
	dev, err := a.wg.Device(a.cfg.WireGuardIface)
	if err != nil {
		return
	}
	for _, peer := range dev.Peers {
		if time.Since(peer.LastHandshakeTime) > time.Duration(a.cfg.IdleExpiryMinutes)*time.Minute {
			log.Printf("Idle peer expired: %s", peer.PublicKey.String())
			a.sendPeerExpired(peer.PublicKey.String())
		}
	}
}

func safeDelta(current, baseline uint64) uint64 {
	if current < baseline {
		return current
	}
	return current - baseline
}

func (a *Agent) sendPeerExpired(publicKey string) {
	a.mu.Lock()
	state := a.peers[publicKey]
	delete(a.peers, publicKey)
	a.mu.Unlock()
	expiredMsg := &Message{
		ID:      uuid.New().String(),
		Type:    "peer_expired",
		Payload: map[string]interface{}{"public_key": publicKey, "tx_delta": state.TxBytes, "rx_delta": state.RxBytes},
	}
	a.conn.WriteJSON(expiredMsg)
}

func (a *Agent) sendAck(requestID string) {
	msg := &Message{
		ID:          uuid.New().String(),
		Type:        "ack",
		RequestID:   requestID,
		Payload:     map[string]interface{}{},
	}
	a.conn.WriteJSON(msg)
}

func (a *Agent) sendError(requestID, errorMsg string) {
	msg := &Message{
		ID:          uuid.New().String(),
		Type:        "nack",
		RequestID:   requestID,
		Payload:     map[string]interface{}{},
		Error:       errorMsg,
	}
	a.conn.WriteJSON(msg)
}
