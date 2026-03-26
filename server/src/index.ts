import 'dotenv/config';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = Number(process.env.PORT || 3000);
const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server running on ws://localhost:${PORT}`);

wss.on('connection', (ws: WebSocket) => {
  console.log('New client connected');

  ws.on('message', (message: Buffer) => {
    try {
      const msg = JSON.parse(message.toString());
      handleMessage(ws, msg);
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  });

  ws.on('close', () => {
    //to do
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function handleMessage(ws: WebSocket, msg: any) {
  switch (msg.type) {
    case 'reg':
      //to do
      break;
    case 'create_game':
      //to do
      break;
    case 'join_game':
      //to do
      break;
    case 'start_game':
      //to do
      break;
    case 'answer':
      //to do
      break;
    default:
    //to do
  }
}
