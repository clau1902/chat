import { useState, useRef, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { ScrollArea } from './ui/scroll-area'
import { useWebSocket } from '../hooks/useWebSocket'
import { Send } from 'lucide-react'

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

export default function Chat() {
  const [userName, setUserName] = useState('')
  const [isJoined, setIsJoined] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { isConnected, messages, users, currentUserId, connect, sendMessage, disconnect } = useWebSocket('ws://localhost:3001')

  const handleJoin = () => {
    if (userName.trim()) {
      connect(userName.trim())
      setIsJoined(true)
    }
  }

  const handleSendMessage = () => {
    if (messageInput.trim() && isConnected) {
      sendMessage(messageInput.trim())
      setMessageInput('')
      inputRef.current?.focus()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleLeave = () => {
    disconnect()
    setIsJoined(false)
    setUserName('')
    setMessageInput('')
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Welcome to Chat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-foreground">
                Enter your name
              </label>
              <Input
                id="username"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="Your name"
                className="w-full"
                autoFocus
              />
            </div>
            <Button
              onClick={handleJoin}
              disabled={!userName.trim()}
              className="w-full"
            >
              Join Chat
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex flex-col">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Chat App
            </h1>
            <p className="text-sm text-muted-foreground">
              {isConnected ? (
                <span className="text-green-600">● Connected</span>
              ) : (
                <span className="text-red-600">● Connecting...</span>
              )}
            </p>
          </div>
          <Button variant="outline" onClick={handleLeave}>
            Leave
          </Button>
        </div>
      </div>

      <div className="flex-1 flex max-w-7xl mx-auto w-full gap-4 p-4">
        {/* Chat Messages */}
        <div className="flex-1 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="text-lg">Messages</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full p-4">
                <div className="space-y-4">
                  {messages.map((message: Message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.userId === currentUserId ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                        style={{ backgroundColor: message.userColor }}
                      >
                        {message.userName.charAt(0).toUpperCase()}
                      </div>
                      <div
                        className={`flex-1 max-w-[70%] ${
                          message.userId === currentUserId ? 'items-end' : 'items-start'
                        } flex flex-col`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-sm font-semibold"
                            style={{ color: message.userColor }}
                          >
                            {message.userName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(message.timestamp)}
                          </span>
                        </div>
                        <div
                          className={`rounded-lg px-4 py-2 ${
                            message.type === 'message'
                              ? message.userId === currentUserId
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-secondary-foreground'
                              : 'bg-muted text-muted-foreground italic text-center'
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Message Input */}
          <div className="mt-4 flex gap-2">
            <Input
              ref={inputRef}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              disabled={!isConnected}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!isConnected || !messageInput.trim()}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Users Sidebar */}
        <Card className="w-64 flex-shrink-0">
          <CardHeader className="border-b">
            <CardTitle className="text-lg">Online Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-200px)] p-4">
              <div className="space-y-2">
                {users.map((user: User) => (
                  <div
                    key={user.id}
                    className={`flex items-center gap-3 p-2 rounded-lg ${
                      user.id === currentUserId ? 'bg-primary/20' : 'hover:bg-accent'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs flex-shrink-0"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium truncate">
                      {user.name}
                      {user.id === currentUserId && ' (You)'}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

