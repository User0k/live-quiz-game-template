import type { Game as GameType, Player, Question } from '../types';
import { WebSocket } from 'ws';

export class Game implements GameType {
  players: Player[] = [];
  currentQuestion: number = -1;
  status: 'waiting' | 'in_progress' | 'finished' = 'waiting';
  playerAnswers: Map<string, { answerIndex: number; timestamp: number }> =
    new Map();
  questionStartTime?: number;
  questionTimer?: NodeJS.Timeout;
  hostWs?: WebSocket;

  constructor(
    public id: string,
    public code: string,
    public hostId: string,
    public questions: Question[],
  ) {}

  addPlayer(player: Player) {
    this.players.push(player);
  }

  setHostWebSocket(ws: WebSocket) {
    this.hostWs = ws;
  }

  getHostWebSocket(): WebSocket | undefined {
    return this.hostWs;
  }

  notifyHost(message: any) {
    if (this.hostWs && this.hostWs.readyState === WebSocket.OPEN) {
      this.hostWs.send(JSON.stringify(message));
    }
  }

  broadcastToPlayers(message: any) {
    this.players.forEach((player) => {
      if (player.ws && player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(JSON.stringify(message));
      }
    });
  }

  removePlayer(playerIndex: string) {
    const index = this.players.findIndex((p) => p.index === playerIndex);
    if (index !== -1) {
      this.players.splice(index, 1);
    }
    this.playerAnswers.delete(playerIndex);
  }

  isPlayerInGame(playerIndex: string) {
    return this.players.some((p) => p.index === playerIndex);
  }

  startNextQuestion() {
    if (this.currentQuestion >= this.questions.length - 1) {
      return false;
    }

    this.currentQuestion++;
    this.playerAnswers.clear();
    this.questionStartTime = Date.now();
    return true;
  }

  endCurrentQuestion() {
    if (this.questionTimer) {
      clearTimeout(this.questionTimer);
      this.questionTimer = undefined;
    }
  }

  getCurrentQuestion(): Question | null {
    return this.questions[this.currentQuestion] ?? null;
  }

  recordPlayerAnswer(playerIndex: string, answerIndex: number) {
    this.playerAnswers.set(playerIndex, {
      answerIndex,
      timestamp: Date.now(),
    });
  }

  hasAllPlayersAnswered() {
    return this.players.length === this.playerAnswers.size;
  }
}
