package main

import (
	"log"
	"net/http"
	"try_websocket/models"
	"try_websocket/routes"
)

func main() {
	modelhub := models.NewHub()
	hub := &routes.Hub{Hub: modelhub}
	go hub.Run()

	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		routes.ServeWS(hub, w, r)
	})

	http.HandleFunc("/check", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("fuck you"))
	})

	port := ":8080"
	log.Printf("Listening on %s", port)
	err := http.ListenAndServe(port, nil)
	if err != nil {
		log.Fatalf("server error: %v", err)
	}

}
