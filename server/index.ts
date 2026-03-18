import { Server } from "bun";

interface User {
  id: string;
  name: string;
  color: string;
  ws: ServerWebSocket<unknown>;
}

interface Message {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  content: string;
  timestamp: number;
  type: "message" | "user_joined" | "user_left";
}

const users = new Map<string, User>();
const messages: Message[] = [];
const MAX_MESSAGES = 100;

// Color palette - darker, more visible colors with good contrast
const userColors = [
  "#D946EF", // Vibrant Purple
  "#EC4899", // Pink
  "#F43F5E", // Rose
  "#EF4444", // Red
  "#F97316", // Orange
  "#EAB308", // Yellow
  "#84CC16", // Lime Green
  "#22C55E", // Green
  "#10B981", // Emerald
  "#14B8A6", // Teal
  "#06B6D4", // Cyan
  "#0EA5E9", // Sky Blue
  "#3B82F6", // Blue
  "#6366F1", // Indigo
  "#8B5CF6", // Violet
  "#A855F7", // Purple
];

function getRandomColor(): string {
  return userColors[Math.floor(Math.random() * userColors.length)];
}

function broadcast(message: object, excludeUserId?: string) {
  const messageStr = JSON.stringify(message);
  users.forEach((user, userId) => {
    if (userId !== excludeUserId && user.ws.readyState === 1) {
      user.ws.send(messageStr);
    }
  });
}

function addMessage(message: Omit<Message, "id" | "timestamp">): Message {
  const newMessage: Message = {
    ...message,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  
  messages.push(newMessage);
  if (messages.length > MAX_MESSAGES) {
    messages.shift();
  }
  
  return newMessage;
}

const server = Bun.serve<{ userId?: string }>({
  port: 3001,
  fetch(req, server) {
    const url = new URL(req.url);
    
    // Check if this is a WebSocket upgrade request
    if (server.upgrade(req, { data: {} })) {
      return; // WebSocket upgrade successful, return undefined
    }
    
    // Handle regular HTTP requests
    if (url.pathname === "/") {
      return new Response("WebSocket Chat Server", {
        headers: { 
          "Content-Type": "text/plain",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    return new Response("Not found", { status: 404 });
  },
  websocket: {
    open(ws) {
      console.log("Client connected via WebSocket");
    },
    message(ws, message) {
      try {
        const data = JSON.parse(message.toString());
        
        switch (data.type) {
          case "join": {
            const userId = crypto.randomUUID();
            const userName = data.name || `User ${userId.slice(0, 8)}`;
            const userColor = getRandomColor();
            
            ws.data.userId = userId;
            
            const user: User = {
              id: userId,
              name: userName,
              color: userColor,
              ws: ws as ServerWebSocket<unknown>,
            };
            
            users.set(userId, user);
            
            // Send welcome message with current users and messages
            ws.send(JSON.stringify({
              type: "welcome",
              userId,
              users: Array.from(users.values()).map(u => ({
                id: u.id,
                name: u.name,
                color: u.color,
              })),
              messages: messages.slice(-50), // Last 50 messages
            }));
            
            // Broadcast user joined
            const joinMessage = addMessage({
              userId: "system",
              userName: "System",
              userColor: "#CCCCCC",
              content: `${userName} joined the chat`,
              type: "user_joined",
            });
            
            broadcast({
              type: "message",
              message: joinMessage,
            }, userId);
            
            // Broadcast updated user list
            broadcast({
              type: "users_update",
              users: Array.from(users.values()).map(u => ({
                id: u.id,
                name: u.name,
                color: u.color,
              })),
            });
            
            break;
          }
          
          case "message": {
            const userId = ws.data.userId;
            if (!userId) {
              ws.send(JSON.stringify({
                type: "error",
                message: "You must join first",
              }));
              return;
            }
            
            const user = users.get(userId);
            if (!user) {
              ws.send(JSON.stringify({
                type: "error",
                message: "User not found",
              }));
              return;
            }
            
            if (!data.content || data.content.trim().length === 0) {
              return;
            }
            
            const chatMessage = addMessage({
              userId,
              userName: user.name,
              userColor: user.color,
              content: data.content.trim(),
              type: "message",
            });
            
            broadcast({
              type: "message",
              message: chatMessage,
            });
            
            break;
          }
          
          default:
            ws.send(JSON.stringify({
              type: "error",
              message: "Unknown message type",
            }));
        }
      } catch (error) {
        console.error("Error processing message:", error);
        ws.send(JSON.stringify({
          type: "error",
          message: "Invalid message format",
        }));
      }
    },
    close(ws) {
      const userId = ws.data.userId;
      if (userId) {
        const user = users.get(userId);
        if (user) {
          users.delete(userId);
          
          // Broadcast user left
          const leaveMessage = addMessage({
            userId: "system",
            userName: "System",
            userColor: "#CCCCCC",
            content: `${user.name} left the chat`,
            type: "user_left",
          });
          
          broadcast({
            type: "message",
            message: leaveMessage,
          });
          
          // Broadcast updated user list
          broadcast({
            type: "users_update",
            users: Array.from(users.values()).map(u => ({
              id: u.id,
              name: u.name,
              color: u.color,
            })),
          });
        }
      }
      console.log("Client disconnected");
    },
  },
});

console.log(`WebSocket server running on ws://localhost:${server.port}`);

