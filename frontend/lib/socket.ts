import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

// Lazily creates a browser-side Socket.IO connection to receive assignment status updates.
export function getSocketClient(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000', {
      transports: ['websocket'],
    });
  }

  return socket;
}
