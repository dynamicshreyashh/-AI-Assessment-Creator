import cors from 'cors';
import express from 'express';

import assignmentRoutes from './routes/assignmentRoutes';

// Express application wiring that can be reused by the HTTP server entrypoint and tests.
export function createApp() {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', assignmentRoutes);

  return app;
}
