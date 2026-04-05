package routes

import (
	"log"
	"net/http"
	"strings"
	"try_websocket/models"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true // tighten this in production
	},
}

type Client = models.Client

func ServeWS(hub *Hub, w http.ResponseWriter, r *http.Request) {
	username := strings.TrimSpace(r.URL.Query().Get("username"))
	if username == "" {
		http.Error(w, "missing username query parameter", http.StatusBadRequest)
	}
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("Could not upgrade to websocket connection %v", err)
		return
	}

	client := &Client{
		Hub:      hub.Hub,
		Conn:     conn,
		Send:     make(chan Message, 256),
		Username: username,
	}

	hub.Register <- client

	go client.WritePump()
	go client.ReadPump()
}
