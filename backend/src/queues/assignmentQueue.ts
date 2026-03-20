import { Queue } from 'bullmq';

import { redisConnection } from '../config/redis';

export const ASSIGNMENT_QUEUE_NAME = 'assignment-generation';

// Queue definition kept separate from the worker so route handlers can enqueue jobs independently.
export const assignmentQueue = new Queue(ASSIGNMENT_QUEUE_NAME, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    removeOnComplete: 100,
    removeOnFail: 100,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  },
});
