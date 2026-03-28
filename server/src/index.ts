import 'dotenv/config';
import { WebSocketServer, WebSocket } from 'ws';
import { userManager } from './services/UserManager';
import { communicator } from './handlers';

const PORT = Number(process.env.PORT || 3000);

const wss = new WebSocketServer({ port: PORT }, () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}`);
});

const { clients } = wss;

wss.on('connection', (ws: WebSocket) => {
  console.log('New client connected');

  ws.on('message', (message: Buffer) => {
    try {
      const msg = JSON.parse(message.toString());
      communicator(clients, ws, msg);
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    userManager.disconnectUser(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

wss.on('close', () => {
  console.log('WebSocket server closed');
});

process.on('SIGINT', () => {
  wss.close();
  setTimeout(() => {
    process.exit(0);
  }, 100);
});
