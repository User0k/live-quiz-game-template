import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { Player } from '../types';
import { uglify } from '../utils';
import { gameManager } from '../services/GameManager';

export function handleJoinGame(ws: WebSocket, msg: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    return;
  }

  const { code } = msg;

  if (!code || code.length !== 6) {
    console.log(ws, 'Invalid game code');
    return;
  }

  const game = gameManager.getGameByCode(code);
  if (!game) {
    console.log(ws, 'Game not found');
    return;
  }

  if (game.isPlayerInGame(user.index)) {
    console.log(ws, 'Player already in game');
    return;
  }

  const player: Player = {
    name: user.name,
    index: user.index,
    score: 0,
    ws: ws,
  };

  game.addPlayer(player);

  const data = {
    gameId: game.id,
  };

  ws.send(uglify({ data, type: 'game_joined' }));
}
