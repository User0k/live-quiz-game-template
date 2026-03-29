import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { gameManager } from '../services/GameManager';
import { uglify } from '../utils';
import { endQuestionAndProceed } from '../utils';

export function handleAnswer(ws: WebSocket, data: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    const errorData = {
      error: true,
      errorText: 'User not authenticated',
    };
    ws.send(uglify({ data: errorData, type: 'answer_accepted' }));
    return;
  }

  const { gameId, questionIndex, answerIndex } = data;

  if (!gameId || questionIndex === undefined || answerIndex === undefined) {
    console.log('Missing required answer data');
    const errorData = {
      error: true,
      errorText: 'Missing required answer data',
    };
    ws.send(uglify({ data: errorData, type: 'answer_accepted' }));
    return;
  }

  const game = gameManager.getGameById(gameId);
  if (!game) {
    console.log('Game not found with ID:', gameId);
    return;
  }

  const isPlayerInGame = game.players.some((p) => p.index === user.index);
  if (!isPlayerInGame) {
    console.log('Player not in game');
    return;
  }

  const answerRecorded = gameManager.recordAnswer(
    gameId,
    user.index,
    answerIndex,
  );

  if (!answerRecorded) {
    console.log('Failed to record answer');
    return;
  }

  const answerAcceptedData = {
    questionIndex: questionIndex,
  };

  ws.send(
    uglify({
      type: 'answer_accepted',
      data: answerAcceptedData,
    }),
  );

  if (game.hasAllPlayersAnswered()) {
    endQuestionAndProceed(game);
  }
}
