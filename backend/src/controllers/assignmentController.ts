import { Request, Response } from 'express';
import { z } from 'zod';

import { Assignment } from '../models/Assignment';
import { assignmentQueue } from '../queues/assignmentQueue';
import { emitAssignmentEvent } from '../websocket/socket';

const createAssignmentSchema = z.object({
  dueDate: z.coerce.date(),
  numberOfQuestions: z.coerce.number().int().min(1).max(50),
  marksPerQuestion: z.coerce.number().int().min(1).max(100),
  questionTypes: z
    .union([z.array(z.string().min(1)), z.string().min(1)])
    .transform((value) => (Array.isArray(value) ? value : value.split(',').map((item) => item.trim()).filter(Boolean))),
  additionalInstructions: z.string().trim().max(5000).optional().default(''),
});

// Handles assignment creation, persistence, and queue submission from the HTTP API.
export async function createAssignment(req: Request, res: Response): Promise<void> {
  try {
    const payload = createAssignmentSchema.parse(req.body);

    const attachment = req.file
      ? {
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          size: req.file.size,
          content: req.file.buffer.toString('base64'),
        }
      : undefined;

    const assignment = await Assignment.create({
      ...payload,
      attachment,
      status: 'pending',
    });

    await assignmentQueue.add('generate-assignment', {
      assignmentId: assignment.id,
    });

    emitAssignmentEvent(assignment.id, 'assignment:processing', {
      assignmentId: assignment.id,
      status: 'pending',
    });

    res.status(201).json({
      message: 'Assignment queued for generation',
      assignment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        message: 'Validation failed',
        issues: error.flatten(),
      });
      return;
    }

    res.status(500).json({
      message: 'Failed to create assignment',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

// Returns an assignment document so the frontend can render current progress and final content.
export async function getAssignmentById(req: Request, res: Response): Promise<void> {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId).lean();

    if (!assignment) {
      res.status(404).json({ message: 'Assignment not found' });
      return;
    }

    res.json({ assignment });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch assignment',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
