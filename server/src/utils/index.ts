import { randomBytes } from 'crypto';
import { WSType } from '../types';

export function generateId(): string {
  return randomBytes(16).toString('hex');
}

export function uglify(message: { type: WSType; data: object | object[] }) {
  const { type, data } = message;
  return JSON.stringify({
    type,
    data: JSON.stringify(data),
    id: 0,
  });
}
