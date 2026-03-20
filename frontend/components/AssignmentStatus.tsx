'use client';

import { useAssignmentStore } from '@/store/assignment-store';

// Displays the current assignment status and progress messaging from the Zustand store.
export function AssignmentStatus() {
  const assignment = useAssignmentStore((state) => state.assignment);
  const statusMessage = useAssignmentStore((state) => state.statusMessage);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">Generation Status</p>
          <h2 className="text-xl font-bold text-slate-900">{assignment?.status ?? 'idle'}</h2>
        </div>
        {assignment?._id ? <p className="text-xs text-slate-400">ID: {assignment._id}</p> : null}
      </div>
      <p className="mt-3 text-sm text-slate-600">{statusMessage}</p>
    </div>
  );
}
