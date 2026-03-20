import mongoose from 'mongoose';

import { env } from './env';

// Shared MongoDB connection helper so both the HTTP server and worker use the same setup.
export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(env.mongoUri, {
    autoIndex: true,
  });
}
