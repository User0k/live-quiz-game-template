import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { uglify } from '../utils';

export function handleRegistration(ws: WebSocket, msg: any) {
  const name = msg.data?.name?.trim();
  const password = msg.data?.password?.trim();

  if (!name || !password) {
    console.log(name, password);
    console.error('Name and password must not be empty');
    return;
  }

  const user = userManager.register(name, password);

  if (!user) {
    console.error('User with this name already exists');
    return;
  }

  userManager.associateWebSocket(user.index, ws);

  const data = {
    name: user.name,
    index: parseInt(user.index, 16),
    error: false,
    errorText: '',
  };

  ws.send(uglify({ data, type: 'reg' }));
}
