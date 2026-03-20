import { z } from 'zod';

import { CreateAssignmentInput } from './types';

const responseSchema = z.object({
  sections: z.array(
    z.object({
      title: z.string().min(1),
      instruction: z.string().min(1),
      questions: z.array(
        z.object({
          question: z.string().min(1),
          difficulty: z.enum(['easy', 'medium', 'hard']),
          marks: z.number().int().positive(),
        }),
      ),
    }),
  ),
});

// Converts form input into a prompt with explicit structure and JSON-only output instructions.
export function buildPrompt(input: Omit<CreateAssignmentInput, 'file'>): string {
  return [
    'You are an expert exam setter.',
    'Create a high-quality student assessment based on the following requirements.',
    'Return STRICT JSON only.',
    'Do not add explanations, markdown, or any text before/after the JSON.',
    'JSON shape:',
    '{"sections":[{"title":"","instruction":"","questions":[{"question":"","difficulty":"easy|medium|hard","marks":0}]}]}',
    'Rules:',
    `- Due date: ${input.dueDate}`,
    `- Number of questions: ${input.numberOfQuestions}`,
    `- Marks per question: ${input.marksPerQuestion}`,
    `- Question types: ${input.questionTypes.join(', ')}`,
    `- Additional instructions: ${input.additionalInstructions || 'None'}`,
    '- Group questions into well-labeled sections.',
    '- Ensure every question uses one of the allowed difficulty values.',
    '- Ensure marks are numeric and match the requested marks per question.',
  ].join('\n');
}

export function parseAIResponse(raw: string) {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return responseSchema.parse(parsed);
  } catch (error) {
    throw new Error(error instanceof Error ? `Invalid AI response: ${error.message}` : 'Invalid AI response');
  }
}
