import { randomBytes } from 'crypto';
import { WSType } from '../types';

export function generateId(): string {
  return randomBytes(16).toString('hex');
}

export function uglify(message: { type: WSType; data: object | object[] }) {
  const { type, data } = message;
  return JSON.stringify({
    type,
    data,
    id: 0,
  });
}

export const broadcastClients = (
  clients: Set<WebSocket>,
  message: { type: WSType; data: object | object[] },
) => {
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(uglify(message));
    }
  });
};
