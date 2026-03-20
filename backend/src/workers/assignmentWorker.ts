import { Worker } from 'bullmq';

import { connectDatabase } from '../config/database';
import { env } from '../config/env';
import { redisConnection } from '../config/redis';
import { Assignment } from '../models/Assignment';
import { ASSIGNMENT_QUEUE_NAME } from '../queues/assignmentQueue';
import { mockAIGenerateAssignment, parseAIResponse } from '../utils/ai';
import { emitAssignmentEvent } from '../websocket/socket';

async function processAssignmentJob(assignmentId: string) {
  const assignment = await Assignment.findById(assignmentId);

  if (!assignment) {
    throw new Error(`Assignment ${assignmentId} not found`);
  }

  assignment.status = 'processing';
  assignment.errorMessage = null;
  await assignment.save();

  emitAssignmentEvent(assignment.id, 'assignment:processing', {
    assignmentId: assignment.id,
    status: assignment.status,
  });

  const rawResponse = await mockAIGenerateAssignment({
    dueDate: assignment.dueDate.toISOString(),
    numberOfQuestions: assignment.numberOfQuestions,
    marksPerQuestion: assignment.marksPerQuestion,
    questionTypes: assignment.questionTypes,
    additionalInstructions: assignment.additionalInstructions,
    attachmentSummary: assignment.attachment?.originalName,
  });

  const parsedResponse = parseAIResponse(rawResponse);

  assignment.result = parsedResponse;
  assignment.status = 'completed';
  assignment.errorMessage = null;
  await assignment.save();

  emitAssignmentEvent(assignment.id, 'assignment:completed', {
    assignmentId: assignment.id,
    status: assignment.status,
    result: assignment.result,
  });
}

// Creates the BullMQ worker so it can be started either by the server process or standalone.
export async function startAssignmentWorker() {
  await connectDatabase();

  const worker = new Worker(
    ASSIGNMENT_QUEUE_NAME,
    async (job) => {
      await processAssignmentJob(job.data.assignmentId as string);
    },
    {
      connection: redisConnection,
    },
  );

  worker.on('completed', (job) => {
    console.log(`Completed job ${job.id}`);
  });

  worker.on('failed', async (job, error) => {
    console.error(`Job ${job?.id} failed`, error);

    const assignmentId = job?.data.assignmentId as string | undefined;

    if (!assignmentId) {
      return;
    }

    await Assignment.findByIdAndUpdate(assignmentId, {
      status: 'failed',
      errorMessage: error.message,
    });

    emitAssignmentEvent(assignmentId, 'assignment:failed', {
      assignmentId,
      status: 'failed',
      error: error.message,
    });
  });

  console.log(`Assignment worker listening with Redis at ${env.redisUrl}`);
  return worker;
}

if (require.main === module) {
  startAssignmentWorker().catch((error) => {
    console.error('Failed to start assignment worker', error);
    process.exit(1);
  });
}
