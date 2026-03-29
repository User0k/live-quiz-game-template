import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { gameManager } from '../services/GameManager';
import { uglify } from '../utils';

export function handleJoinGame(ws: WebSocket, data: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    const errorData = {
      error: true,
      errorText: 'User not authenticated',
    };
    ws.send(uglify({ data: errorData, type: 'game_joined' }));
    return;
  }

  const { code } = data;
  if (!code) {
    console.log('Game code is required');
    const errorData = {
      error: true,
      errorText: 'Game code is required',
    };
    ws.send(uglify({ data: errorData, type: 'game_joined' }));
    return;
  }

  const game = gameManager.getGameByCode(code);
  if (!game) {
    console.log('Game not found with code:', code);
    return;
  }

  const player = {
    name: user.name,
    index: user.index,
    score: 0,
    ws: ws,
  };

  const updatedGame = gameManager.joinGame(code, player);
  if (!updatedGame) {
    console.log('Failed to join game');
    return;
  }

  const gameJoinedData = {
    gameId: game.id,
  };
  ws.send(
    uglify({
      type: 'game_joined',
      data: gameJoinedData,
    }),
  );

  const playerJoinedData = {
    playerName: player.name,
    playerCount: game.players.length,
  };

  game.notifyHost({
    type: 'player_joined',
    data: playerJoinedData,
  });

  game.broadcastToPlayers({
    type: 'player_joined',
    data: playerJoinedData,
  });
}
