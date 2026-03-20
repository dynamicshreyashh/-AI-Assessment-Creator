import http from 'http';

import { createApp } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { initializeSocketServer } from './websocket/socket';
import { startAssignmentWorker } from './workers/assignmentWorker';

async function bootstrap() {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  initializeSocketServer(server);
  await startAssignmentWorker();

  server.listen(env.port, () => {
    console.log(`Backend listening on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start backend server', error);
  process.exit(1);
});
