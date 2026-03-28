import type WebSocket from 'ws';
import { WSMessage } from '../types';
import { handleRegistration } from './handleRegistration';
import { handleCreateGame } from './handleCreateGame';
import { handleJoinGame } from './handleJoinGame';

export function communicator(
  clients: Set<WebSocket>,
  ws: WebSocket,
  msg: WSMessage,
) {
  switch (msg.type) {
    case 'reg':
      handleRegistration(ws, msg);
      break;
    case 'create_game':
      handleCreateGame(ws, msg);
      break;
    case 'join_game':
      handleJoinGame(ws, msg);
      break;
    case 'start_game':
      break;
    case 'answer':
  }
}
