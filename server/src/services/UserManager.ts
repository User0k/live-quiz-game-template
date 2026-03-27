import type { WebSocket } from 'ws';
import { generateId } from '../utils';
import { User } from '../database/User';

class UserManager {
  private users = new Map<string, User>();
  private userConnections = new Map<string, WebSocket>();

  register(name: string, password: string) {
    const existingUser = Array.from(this.users.values()).find(
      (u) => u.name === name,
    );

    if (existingUser) {
      return null;
    }

    const user = new User(name, password, generateId());
    this.users.set(user.index, user);
    return user;
  }

  getUserByIndex(index: string) {
    return this.users.get(index);
  }

  getUserByWebSocket(ws: WebSocket) {
    for (const [index, userWs] of this.userConnections) {
      if (userWs === ws) {
        return this.users.get(index);
      }
    }
  }

  associateWebSocket(userIndex: string, ws: WebSocket) {
    this.userConnections.set(userIndex, ws);
    const user = this.users.get(userIndex);
    if (user) {
      user.setWebSocket(ws);
    }
  }

  removeWebSocket(ws: WebSocket) {
    for (const [index, userWs] of this.userConnections) {
      if (userWs === ws) {
        this.userConnections.delete(index);
        const user = this.users.get(index);
        if (user) {
          user.removeWebSocket();
        }
        break;
      }
    }
  }

  getUserConnections() {
    return this.userConnections;
  }

  disconnectUser(ws: WebSocket) {
    const user = this.getUserByWebSocket(ws);
    if (user) {
      this.removeWebSocket(ws);
    }
  }
}

export const userManager = new UserManager();
