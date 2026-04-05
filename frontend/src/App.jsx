import { useEffect, useMemo, useRef, useState } from 'react'

const DEFAULT_WS_URL = 'ws://localhost:8080/ws'

function App() {
  const [wsBaseUrl, setWsBaseUrl] = useState(DEFAULT_WS_URL)
  const [username, setUsername] = useState('alice')
  const [status, setStatus] = useState('disconnected')
  const [messageInput, setMessageInput] = useState('')
  const [messages, setMessages] = useState([])

  const socketRef = useRef(null)

  const isConnected = status === 'connected'

  const connectionUrl = useMemo(() => {
    const trimmedBase = wsBaseUrl.trim()
    const trimmedUsername = username.trim()
    if (!trimmedBase || !trimmedUsername) {
      return ''
    }

    try {
      const url = new URL(trimmedBase)
      url.searchParams.set('username', trimmedUsername)
      return url.toString()
    } catch {
      return ''
    }
  }, [wsBaseUrl, username])

  const addLocalMessage = (content, type = 'system') => {
    setMessages((prev) => [
      ...prev,
      {
        type,
        content,
        username: type === 'system' ? undefined : 'local',
        timestamp: new Date().toISOString(),
      },
    ])
  }

  const connect = () => {
    if (isConnected || !connectionUrl) {
      return
    }

    setStatus('connecting')

    const ws = new WebSocket(connectionUrl)
    socketRef.current = ws

    ws.onopen = () => {
      setStatus('connected')
      addLocalMessage(`Connected to ${connectionUrl}`)
    }

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data)
        setMessages((prev) => [...prev, parsed])
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            type: 'chat',
            username: 'raw',
            content: String(event.data),
            timestamp: new Date().toISOString(),
          },
        ])
      }
    }

    ws.onerror = () => {
      addLocalMessage('WebSocket error occurred')
    }

    ws.onclose = () => {
      setStatus('disconnected')
      addLocalMessage('Connection closed')
      socketRef.current = null
    }
  }

  const disconnect = () => {
    socketRef.current?.close()
  }

  const sendMessage = (event) => {
    event.preventDefault()

    const trimmed = messageInput.trim()
    if (!trimmed || !socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      return
    }

    socketRef.current.send(trimmed)
    setMessageInput('')
  }

  useEffect(() => {
    return () => {
      socketRef.current?.close()
    }
  }, [])

  return (
    <main className="app-shell">
      <section className="card">
        <h1>WebSocket Chat Tester</h1>
        <p className="muted">Use this UI to test your Go WebSocket server without Postman.</p>

        <div className="grid">
          <label>
            WebSocket URL
            <input
              type="text"
              value={wsBaseUrl}
              onChange={(e) => setWsBaseUrl(e.target.value)}
              placeholder="ws://localhost:8080/ws"
            />
          </label>

          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alice"
            />
          </label>
        </div>

        <div className="actions">
          <button onClick={connect} disabled={isConnected || !connectionUrl}>
            Connect
          </button>
          <button onClick={disconnect} disabled={!isConnected} className="secondary">
            Disconnect
          </button>
          <span className={`status status-${status}`}>Status: {status}</span>
        </div>

        <form onSubmit={sendMessage} className="composer">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type message and hit send"
            disabled={!isConnected}
          />
          <button type="submit" disabled={!isConnected || !messageInput.trim()}>
            Send
          </button>
        </form>

        <ul className="messages">
          {messages.map((msg, idx) => {
            const who = msg.username ? `${msg.username}: ` : ''
            const ts = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : ''
            return (
              <li key={`${idx}-${msg.timestamp ?? 'none'}`} className={`msg ${msg.type ?? 'chat'}`}>
                <div>
                  <strong>{msg.type ?? 'chat'}</strong> {who}
                  {msg.content}
                </div>
                <small>{ts}</small>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}

export default App