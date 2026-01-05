import { BridgeServer } from './server';

const PORT = parseInt(process.env.PORT || '3001');

const server = new BridgeServer(PORT);

console.log(`WebSocket Bridge Server running on ws://localhost:${PORT}`);

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down...');
  server.close();
  process.exit(0);
});
