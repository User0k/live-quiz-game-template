import { randomBytes } from 'crypto';
import { gameManager } from '../services/GameManager';
import { WSType } from '../types';

export function generateId(): string {
  return randomBytes(16).toString('hex');
}

export function uglify(message: { type: WSType; data: object | object[] }) {
  const { type, data } = message;
  return JSON.stringify({
    type,
    data,
    id: 0,
  });
}

export function endQuestionAndProceed(game: any) {
  const result = gameManager.endCurrentQuestion(game.id);
  if (!result) return;

  const { results } = result;

  const questionResultData = {
    questionIndex: game.currentQuestion,
    correctIndex: game.getCurrentQuestion()?.correctIndex,
    playerResults: results,
  };

  game.notifyHost({
    type: 'question_result',
    data: questionResultData,
  });

  game.broadcastToPlayers({
    type: 'question_result',
    data: questionResultData,
  });

  if (game.currentQuestion >= game.questions.length - 1) {
    const scoreboard = gameManager.getScoreboard(game);

    const finishedData = {
      scoreboard: scoreboard,
    };

    game.notifyHost({
      type: 'game_finished',
      data: finishedData,
    });

    game.broadcastToPlayers({
      type: 'game_finished',
      data: finishedData,
    });

    gameManager.endGame(game.id);
  } else {
    setTimeout(() => {
      const nextQuestion = game.startNextQuestion();
      if (nextQuestion) {
        const currentQuestion = game.getCurrentQuestion();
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
    }, 1000);
  }
}
