import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { uglify } from '../utils';
import { gameManager } from '../services/GameManager';
import { Player } from '../types';

export function handleCreateGame(ws: WebSocket, msg: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    return;
  }

  const { questions } = msg;
  console.log('Questions received:', questions);

  const game = gameManager.createGame(user.index, questions);
  console.log('Game created:', game);

  const hostPlayer: Player = {
    name: user.name,
    index: user.index,
    score: 0,
    ws,
  };

  game.addPlayer(hostPlayer);
  console.log('Host added to game, players:', game.players);

  const data = {
    gameId: game.id,
    code: game.code,
  };

  ws.send(uglify({ data, type: 'game_created' }));
}
