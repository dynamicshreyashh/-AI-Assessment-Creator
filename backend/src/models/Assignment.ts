import { InferSchemaType, Schema, model } from 'mongoose';

export const questionSchema = new Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    marks: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false },
);

export const sectionSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    instruction: {
      type: String,
      required: true,
      trim: true,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
  },
  { _id: false },
);

const assignmentSchema = new Schema(
  {
    dueDate: {
      type: Date,
      required: true,
    },
    numberOfQuestions: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    marksPerQuestion: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    questionTypes: {
      type: [String],
      required: true,
      validate: [(value: string[]) => value.length > 0, 'At least one question type is required'],
    },
    additionalInstructions: {
      type: String,
      default: '',
      trim: true,
    },
    attachment: {
      originalName: String,
      mimeType: String,
      size: Number,
      content: String,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    result: {
      sections: {
        type: [sectionSchema],
        default: undefined,
      },
    },
    errorMessage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export type AssignmentDocument = InferSchemaType<typeof assignmentSchema> & {
  _id: string;
};

export const Assignment = model('Assignment', assignmentSchema);
