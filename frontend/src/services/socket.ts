import { io, Socket } from 'socket.io-client';
import { getApiOrigin } from '../utils/format';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket && socket.connected) {
    return socket;
  }

  const origin = getApiOrigin() || (import.meta.env.VITE_SOCKET_URL || window.location.origin);

  socket = io(origin, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
