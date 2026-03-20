export type Difficulty = 'easy' | 'medium' | 'hard';

export type AssignmentQuestion = {
  question: string;
  difficulty: Difficulty;
  marks: number;
};

export type AssignmentSection = {
  title: string;
  instruction: string;
  questions: AssignmentQuestion[];
};

export type AssignmentResult = {
  sections: AssignmentSection[];
};

export type Assignment = {
  _id: string;
  dueDate: string;
  numberOfQuestions: number;
  marksPerQuestion: number;
  questionTypes: string[];
  additionalInstructions: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: AssignmentResult;
  errorMessage?: string | null;
};

export type CreateAssignmentInput = {
  dueDate: string;
  numberOfQuestions: number;
  marksPerQuestion: number;
  questionTypes: string[];
  additionalInstructions: string;
  file?: FileList;
};
