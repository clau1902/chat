# Chat App

A real-time multi-user chat application built with WebSockets, Vite, React, shadcn/ui, and Tailwind CSS with a beautiful pastel color palette.

## Features

- 🚀 Real-time messaging using WebSockets
- 👥 Multi-user support with user list
- 🎨 Beautiful pastel color palette UI
- 📱 Responsive design
- ⚡ Fast and modern stack (Bun, Vite, React 19)
- 🎯 Built with TypeScript

## Tech Stack

- **Backend**: Bun WebSocket server
- **Frontend**: Vite + React 19 + TypeScript
- **UI**: shadcn/ui + Tailwind CSS
- **Styling**: Pastel color palette

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed on your system

### Installation

1. Install dependencies:
```bash
bun install
```

### Running the Application

You need to run both the WebSocket server and the Vite dev server.

**Option 1: Run both together (recommended)**
```bash
bun run dev
```

**Option 2: Run separately**

Terminal 1 - WebSocket Server:
```bash
bun run server
```

Terminal 2 - Vite Dev Server:
```bash
bun run client
```

### Access the App

- Frontend: http://localhost:3000
- WebSocket Server: ws://localhost:3001

## Usage

1. Open the app in your browser
2. Enter your name to join the chat
3. Start chatting with other users in real-time!
4. See who's online in the sidebar
5. Your messages appear with your unique pastel color

## Project Structure

```
app-chat/
├── server/
│   └── index.ts          # WebSocket server
├── src/
│   ├── components/
│   │   ├── ui/           # shadcn/ui components
│   │   └── Chat.tsx      # Main chat component
│   ├── hooks/
│   │   └── useWebSocket.ts  # WebSocket hook
│   ├── lib/
│   │   └── utils.ts      # Utility functions
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json
```

## Building for Production

```bash
bun run build
```

The built files will be in the `dist` directory.

## License

MIT
