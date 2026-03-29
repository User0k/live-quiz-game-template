import type { WebSocket } from 'ws';
import { userManager } from '../services/UserManager';
import { uglify } from '../utils';

export function handleRegistration(ws: WebSocket, data: any) {
  const name = data?.name?.trim();
  const password = data?.password?.trim();

  if (!name || !password) {
    console.log('Registration failed: Name and password must not be empty');
    const errorData = {
      name: '',
      index: '',
      error: true,
      errorText: 'Name and password must not be empty',
    };
    ws.send(uglify({ data: errorData, type: 'reg' }));
    return;
  }

  const existingUser = Array.from(userManager['users'].values()).find(
    (u) => u.name === name,
  );

  if (existingUser) {
    if (existingUser.password !== password) {
      console.log('Registration failed: Wrong password for existing user');
      const errorData = {
        name: name,
        index: '',
        error: true,
        errorText: 'Wrong password',
      };
      ws.send(uglify({ data: errorData, type: 'reg' }));
      return;
    }

    console.log(`User ${name} logged in successfully`);
    userManager.associateWebSocket(existingUser.index, ws);

    const successData = {
      name: existingUser.name,
      index: parseInt(existingUser.index, 16),
      error: false,
      errorText: '',
    };
    ws.send(uglify({ data: successData, type: 'reg' }));
    return;
  }

  const user = userManager.register(name, password);

  if (!user) {
    console.log('Registration failed: User with this name already exists');
    const errorData = {
      name: name,
      index: '',
      error: true,
      errorText: 'User with this name already exists',
    };
    ws.send(uglify({ data: errorData, type: 'reg' }));
    return;
  }

  userManager.associateWebSocket(user.index, ws);

  const successData = {
    name: user.name,
    index: parseInt(user.index, 16),
    error: false,
    errorText: '',
  };

  ws.send(uglify({ data: successData, type: 'reg' }));
}
