import type WebSocket from 'ws';
import { WSMessage } from '../types';
import { handleRegistration } from './handleRegistration';
import { handleCreateGame } from './handleCreateGame';
import { handleJoinGame } from './handleJoinGame';
import { handleStartGame } from './handleStartGame';
import { handleAnswer } from './handleAnswer';

export function communicator(ws: WebSocket, msg: WSMessage) {
  switch (msg.type) {
    case 'reg':
      handleRegistration(ws, msg.data);
      break;
    case 'create_game':
      handleCreateGame(ws, msg.data);
      break;
    case 'join_game':
      handleJoinGame(ws, msg.data);
      break;
    case 'start_game':
      handleStartGame(ws, msg.data);
      break;
    case 'answer':
      handleAnswer(ws, msg.data);
      break;
  }
}
