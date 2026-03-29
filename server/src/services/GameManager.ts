import { generateId } from '../utils';
import { Game } from '../database/Game';
import type { Player, Question } from '../types';

class GameManager {
  private games = new Map<string, Game>();
  private gameCodeMap = new Map<string, string>();

  createGame(hostId: string, questions: Question[]) {
    const code = this.generateUniqueGameCode();
    const game = new Game(generateId(), code, hostId, questions);
    this.games.set(game.id, game);
    this.gameCodeMap.set(code, game.id);
    return game;
  }

  getGameById(gameId: string) {
    return this.games.get(gameId);
  }

  getGameByCode(code: string) {
    const gameId = this.gameCodeMap.get(code);
    return gameId ? this.games.get(gameId) : undefined;
  }

  joinGame(code: string, player: Player) {
    const game = this.getGameByCode(code);
    if (!game) return null;

    if (game.isPlayerInGame(player.index)) {
      return game;
    }

    game.addPlayer(player);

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

    const playerListData = game.players.map((p) => ({
      name: p.name,
      index: p.index,
      score: p.score,
    }));

    game.notifyHost({
      type: 'update_players',
      data: playerListData,
    });

    game.broadcastToPlayers({
      type: 'update_players',
      data: playerListData,
    });

    return game;
  }

  removePlayerFromGame(gameId: string, playerIndex: string) {
    const game = this.games.get(gameId);
    if (game) {
      game.removePlayer(playerIndex);
    }
  }

  startGame(gameId: string) {
    const game = this.games.get(gameId);
    if (!game || game.status !== 'waiting') return null;

    const started = game.startNextQuestion();
    if (!started) {
      return null;
    }

    game.status = 'in_progress';
    return game;
  }

  recordAnswer(gameId: string, playerIndex: string, answerIndex: number) {
    const game = this.games.get(gameId);
    if (!game || game.status !== 'in_progress') return false;
    if (game.playerAnswers.has(playerIndex)) return false;

    game.recordPlayerAnswer(playerIndex, answerIndex);
    return true;
  }

  endCurrentQuestion(gameId: string) {
    const game = this.games.get(gameId);
    if (!game) return null;

    const results = this.calculatePlayerResults(game);
    game.endCurrentQuestion();

    return { game, results };
  }

  endGame(gameId: string) {
    const game = this.games.get(gameId);
    if (!game) return null;

    game.status = 'finished';
    game.endCurrentQuestion();
    return game;
  }

  calculatePlayerResults(game: Game) {
    const question = game.getCurrentQuestion();
    if (!question || game.questionStartTime === undefined) {
      return [];
    }

    const timeLimitMs = question.timeLimitSec * 1000;
    const startTime = game.questionStartTime;
    const players = game.players;

    return players.map((player) => {
      const answer = game.playerAnswers.get(player.index);
      const answered = !!answer;
      const correct = answered && answer.answerIndex === question.correctIndex;

      let pointsEarned = 0;
      if (correct) {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, timeLimitMs - elapsed);
        pointsEarned = Math.round(1000 * (remaining / timeLimitMs));
        player.score += pointsEarned;
      }

      return {
        name: player.name,
        answered,
        correct,
        pointsEarned,
        totalScore: player.score,
      };
    });
  }

  getScoreboard(game: Game) {
    const players = [...game.players];
    players.sort((a, b) => b.score - a.score);
    return players.map((player, idx) => ({
      name: player.name,
      score: player.score,
      rank: idx + 1,
    }));
  }

  private generateUniqueGameCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code: string;
    do {
      code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (this.gameCodeMap.has(code));
    return code;
  }
}

export const gameManager = new GameManager();
