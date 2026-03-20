import { Server as HttpServer } from 'http';

import { Server } from 'socket.io';

import { env } from '../config/env';

let io: Server | null = null;

// Initializes the singleton Socket.IO server used for assignment status updates.
export function initializeSocketServer(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('assignment:subscribe', (assignmentId: string) => {
      socket.join(`assignment:${assignmentId}`);
    });
  });

  return io;
}

export function getSocketServer(): Server {
  if (!io) {
    throw new Error('Socket.IO server has not been initialized');
  }

  return io;
}

// Emits assignment-scoped events so the frontend can update status in real time.
export function emitAssignmentEvent(assignmentId: string, event: string, payload: Record<string, unknown>): void {
  if (!io) {
    return;
  }

  io.to(`assignment:${assignmentId}`).emit(event, payload);
}
