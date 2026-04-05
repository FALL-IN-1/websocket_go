package routes

import (
	"log"
	"try_websocket/models"
)

type Hub struct {
	*models.Hub
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.Register:
			h.Clients[client] = true
			h.Broadcast <- NewSystemMessage(client.Username + "joined the chat")
			log.Printf("client joined : %s (total= %d)", client.Username, len(h.Clients))
		case client := <-h.Unregister:
			_, ok := h.Clients[client]
			if ok {
				delete(h.Clients, client)
				close(client.Send)
				h.Broadcast <- NewSystemMessage(client.Username + "left the chat")
				log.Printf("client left %s (total=%d)", client.Username, len(h.Clients))
			}
		case msg := <-h.Broadcast:
			for client := range h.Clients {
				select {
				case client.Send <- msg:
				default:
					close(client.Send)
					delete(h.Clients, client)
					log.Printf("dropped slow client : %s", client.Username)
				}
			}
		}
	}
}
