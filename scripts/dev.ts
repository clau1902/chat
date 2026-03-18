import { spawn } from "bun";

console.log("🚀 Starting development servers...\n");

console.log("📡 Starting WebSocket server on port 3001...");
const server = Bun.spawn(["bun", "run", "server/index.ts"], {
  stdout: "inherit",
  stderr: "inherit",
});

// Wait a bit for server to start
await new Promise(resolve => setTimeout(resolve, 1500));

console.log("⚡ Starting Vite dev server on port 3000...\n");
const client = Bun.spawn(["bun", "run", "client"], {
  stdout: "inherit",
  stderr: "inherit",
});

// Handle cleanup
const cleanup = () => {
  console.log("\n🛑 Shutting down servers...");
  server.kill();
  client.kill();
  process.exit(0);
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

// Keep the script running and wait for both processes
await Promise.all([
  server.exited,
  client.exited,
]).catch(() => {
  cleanup();
});

