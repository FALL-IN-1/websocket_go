package routes

import (
	"time"
	"try_websocket/models"
)

type Message = models.Message

func NewSystemMessage(content string) Message {
	return Message{
		Type:      "system",
		Content:   content,
		Timestamp: time.Now().UTC(),
	}
}
