import { z } from 'zod';

const aiQuestionSchema = z.object({
  question: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  marks: z.number().int().positive(),
});

const aiSectionSchema = z.object({
  title: z.string().min(1),
  instruction: z.string().min(1),
  questions: z.array(aiQuestionSchema).min(1),
});

export const aiResponseSchema = z.object({
  sections: z.array(aiSectionSchema).min(1),
});

export type AssignmentPromptInput = {
  dueDate: string;
  numberOfQuestions: number;
  marksPerQuestion: number;
  questionTypes: string[];
  additionalInstructions: string;
  attachmentSummary?: string;
};

// Builds a structured prompt that is safe to send to an LLM and enforces JSON-only output.
export function buildPrompt(input: AssignmentPromptInput): string {
  return [
    'You are an expert assessment designer.',
    'Generate an exam paper that strictly matches the requested constraints.',
    'Return STRICT JSON only. Do not wrap in markdown. Do not add commentary.',
    'Required JSON schema:',
    '- Do NOT include system prompt or context in output.',
    '- Generate meaningful academic questions (no placeholders).',
    JSON.stringify(
      {
        sections: [
          {
            title: 'Section title',
            instruction: 'Section-level instruction',
            questions: [
              {
                question: 'Question text',
                difficulty: 'easy',
                marks: input.marksPerQuestion,
              },
            ],
          },
        ],
      },
      null,
      2,
    ),
    'Constraints:',
    `- Due date: ${input.dueDate}`,
    `- Number of questions: ${input.numberOfQuestions}`,
    `- Marks per question: ${input.marksPerQuestion}`,
    `- Question types to include: ${input.questionTypes.join(', ')}`,
    `- Additional instructions: ${input.additionalInstructions || 'None'}`,
    `- Attachment summary: ${input.attachmentSummary || 'No attachment provided'}`,
    '- Ensure every question has the same marks value requested above.',
    '- Distribute questions into meaningful sections.',
    '- Use only the difficulty values easy, medium, or hard.',
    '- Output valid JSON that can be parsed directly with JSON.parse.',
  ].join('\n');
}

// Safely parses and validates AI JSON so malformed or non-conforming output is rejected early.
export function parseAIResponse(raw: string) {
  const parsed = JSON.parse(raw) as unknown;
  return aiResponseSchema.parse(parsed);
}

// Mock AI generator used by the worker to simulate question creation in a deterministic format.
export async function mockAIGenerateAssignment(input: AssignmentPromptInput): Promise<string> {
  const prompt = buildPrompt(input);
  const sectionSize = Math.max(1, Math.ceil(input.numberOfQuestions / 2));
  const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard'];

  const sections = ['Section A', 'Section B', 'Section C']
    .map((title, sectionIndex) => {
      const questions = Array.from({ length: sectionSize }, (_, questionIndex) => {
        const overallIndex = sectionIndex * sectionSize + questionIndex + 1;

        if (overallIndex > input.numberOfQuestions) {
          return null;
        }

        return {
          question: `${input.questionTypes[overallIndex % input.questionTypes.length]} question ${overallIndex}: Design an answer using the provided assignment instructions.`,
          difficulty: difficulties[(overallIndex - 1) % difficulties.length],
          marks: input.marksPerQuestion,
        };
      }).filter(Boolean);

      if (questions.length === 0) {
        return null;
      }

      return {
        title,
        instruction: "Attempt all questions. Each question carries equal marks.",
        questions,
      };
    })
    .filter(Boolean);

  return JSON.stringify({ sections }, null, 2);
}
