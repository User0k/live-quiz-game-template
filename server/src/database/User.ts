import type { WebSocket } from 'ws';
import type { User as UserType } from '../types';

export class User implements UserType {
  name: string;
  password: string;
  index: string;
  ws?: WebSocket;

  constructor(name: string, password: string, index: string) {
    this.name = name;
    this.password = password;
    this.index = index;
  }

  setWebSocket(ws: WebSocket) {
    this.ws = ws;
  }

  removeWebSocket() {
    this.ws = undefined;
  }
}
