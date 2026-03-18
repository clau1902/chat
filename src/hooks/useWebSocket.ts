import { useEffect, useRef, useState, useCallback } from 'react'

interface Message {
  id: string
  userId: string
  userName: string
  userColor: string
  content: string
  timestamp: number
  type: "message" | "user_joined" | "user_left"
}

interface User {
  id: string
  name: string
  color: string
}

interface WebSocketMessage {
  type: string
  [key: string]: any
}

export function useWebSocket(url: string) {
  const [isConnected, setIsConnected] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>()

  const connect = useCallback((userName: string) => {
    // Close existing connection if any
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN || 
          wsRef.current.readyState === WebSocket.CONNECTING) {
        wsRef.current.close()
      }
      wsRef.current = null
    }

    // Clear any pending reconnection
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = undefined
    }

    try {
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected')
        setIsConnected(true)
        ws.send(JSON.stringify({
          type: 'join',
          name: userName,
        }))
      }

      ws.onmessage = (event) => {
        try {
          const data: WebSocketMessage = JSON.parse(event.data)

          switch (data.type) {
            case 'welcome':
              setCurrentUserId(data.userId)
              setUsers(data.users || [])
              setMessages(data.messages || [])
              break

            case 'message':
              if (data.message) {
                setMessages((prev) => [...prev, data.message])
              }
              break

            case 'users_update':
              setUsers(data.users || [])
              break

            case 'error':
              console.error('WebSocket error:', data.message)
              break
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket connection error:', error)
        setIsConnected(false)
      }

      ws.onclose = (event) => {
        console.log('WebSocket closed', event.code, event.reason)
        setIsConnected(false)
        wsRef.current = null
        
        // Only attempt to reconnect if it wasn't a manual close (code 1000)
        // and if we have a userName (meaning user is still in the chat)
        if (event.code !== 1000 && userName) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('Attempting to reconnect...')
            connect(userName)
          }, 3000)
        }
      }
    } catch (error) {
      console.error('Failed to create WebSocket:', error)
      setIsConnected(false)
    }
  }, [url])

  const sendMessage = useCallback((content: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'message',
        content,
      }))
    }
  }, [])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = undefined
    }
    if (wsRef.current) {
      // Close with code 1000 (normal closure) to prevent reconnection
      wsRef.current.close(1000, 'User disconnected')
      wsRef.current = null
    }
    setIsConnected(false)
    setMessages([])
    setUsers([])
    setCurrentUserId(null)
  }, [])

  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    isConnected,
    messages,
    users,
    currentUserId,
    connect,
    sendMessage,
    disconnect,
  }
}

