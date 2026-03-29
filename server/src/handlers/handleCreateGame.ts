import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { uglify } from '../utils';
import { gameManager } from '../services/GameManager';

export function handleCreateGame(ws: WebSocket, data: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    const errorData = {
      error: true,
      errorText: 'User not authenticated',
    };
    ws.send(uglify({ data: errorData, type: 'game_created' }));
    return;
  }

  const { questions } = data;
  console.log('Questions received:', questions);

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    console.log('Game creation failed: Invalid questions data');
    const errorData = {
      error: true,
      errorText: 'Invalid questions data',
    };
    ws.send(uglify({ data: errorData, type: 'game_created' }));
    return;
  }

  const game = gameManager.createGame(user.index, questions);
  console.log('Game created:', game);

  game.setHostWebSocket(ws);

  const successData = {
    gameId: game.id,
    code: game.code,
  };

  ws.send(uglify({ data: successData, type: 'game_created' }));
}
