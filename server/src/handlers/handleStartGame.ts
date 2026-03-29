import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { gameManager } from '../services/GameManager';
import { uglify } from '../utils';
import { endQuestionAndProceed } from '../utils';

export function handleStartGame(ws: WebSocket, data: any) {
  const user = userManager.getUserByWebSocket(ws);
  if (!user) {
    console.log('User not authenticated');
    const errorData = {
      error: true,
      errorText: 'User not authenticated',
    };
    ws.send(uglify({ data: errorData, type: 'question' }));
    return;
  }

  const { gameId } = data;
  if (!gameId) {
    console.log('Game ID is required');
    const errorData = {
      error: true,
      errorText: 'Game ID is required',
    };
    ws.send(uglify({ data: errorData, type: 'question' }));
    return;
  }

  const game = gameManager.getGameById(gameId);
  if (!game) {
    console.log('Game not found with ID:', gameId);
    return;
  }

  if (game.hostId !== user.index) {
    console.log('Only host can start the game');
    return;
  }

  const startedGame = gameManager.startGame(gameId);
  if (!startedGame) {
    console.log('Failed to start game');
    return;
  }

  const currentQuestion = game.getCurrentQuestion();
  if (!currentQuestion) {
    console.log('No question available');
    return;
  }

  const questionData = {
    questionNumber: game.currentQuestion + 1,
    totalQuestions: game.questions.length,
    text: currentQuestion.text,
    options: currentQuestion.options,
    timeLimitSec: currentQuestion.timeLimitSec,
  };

  game.notifyHost({
    type: 'question',
    data: questionData,
  });

  game.broadcastToPlayers({
    type: 'question',
    data: questionData,
  });

  const timeLimitMs = currentQuestion.timeLimitSec * 1000;

  game.questionTimer = setTimeout(() => {
    endQuestionAndProceed(game);
  }, timeLimitMs);
}
