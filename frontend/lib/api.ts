import { Assignment, CreateAssignmentInput } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api';

// Creates an assignment by posting multipart form data to the backend API.
export async function createAssignment(input: CreateAssignmentInput): Promise<Assignment> {
  const formData = new FormData();
  formData.append('dueDate', input.dueDate);
  formData.append('numberOfQuestions', String(input.numberOfQuestions));
  formData.append('marksPerQuestion', String(input.marksPerQuestion));
  formData.append('questionTypes', input.questionTypes.join(','));
  formData.append('additionalInstructions', input.additionalInstructions);

  const file = input.file?.item(0);
  if (file) {
    formData.append('file', file);
  }

  const response = await fetch(`${API_BASE_URL}/assignments`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new Error(errorBody?.message ?? 'Failed to create assignment');
  }

  const data = (await response.json()) as { assignment: Assignment };
  return data.assignment;
}

// Loads the latest assignment state so detail pages can render after a refresh.
export async function getAssignment(assignmentId: string): Promise<Assignment> {
  const response = await fetch(`${API_BASE_URL}/assignments/${assignmentId}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch assignment');
  }

  const data = (await response.json()) as { assignment: Assignment };
  return data.assignment;
}
