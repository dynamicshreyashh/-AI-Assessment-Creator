import { create } from 'zustand';

import { Assignment } from '@/lib/types';

type AssignmentState = {
  assignment: Assignment | null;
  statusMessage: string;
  setAssignment: (assignment: Assignment) => void;
  setStatusMessage: (message: string) => void;
  updateStatus: (status: Assignment['status']) => void;
};

// Centralized client state for the current assignment and websocket-driven status messaging.
export const useAssignmentStore = create<AssignmentState>((set) => ({
  assignment: null,
  statusMessage: 'Fill the form to generate an assessment.',
  setAssignment: (assignment) => set({ assignment }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
  updateStatus: (status) =>
    set((state) => ({
      assignment: state.assignment ? { ...state.assignment, status } : state.assignment,
      statusMessage:
        status === 'processing'
          ? 'Assignment is being processed by the AI worker.'
          : status === 'completed'
            ? 'Assignment generation completed successfully.'
            : status === 'failed'
              ? 'Assignment generation failed.'
              : 'Assignment queued for processing.',
    })),
}));
