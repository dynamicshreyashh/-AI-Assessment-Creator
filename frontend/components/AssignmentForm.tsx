'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { createAssignment } from '@/lib/api';
import { getSocketClient } from '@/lib/socket';
import { useAssignmentStore } from '@/store/assignment-store';

const formSchema = z.object({
  dueDate: z.string().min(1, 'Due date is required'),
  numberOfQuestions: z.coerce.number().int().min(1).max(50),
  marksPerQuestion: z.coerce.number().int().min(1).max(100),
  questionTypes: z.string().min(1, 'Question types are required'),
  additionalInstructions: z.string().max(5000).default(''),
  file: z.any().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// Interactive form that validates user input, calls the backend, and subscribes to live updates.
export function AssignmentForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setAssignment, setStatusMessage, updateStatus } = useAssignmentStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dueDate: '',
      numberOfQuestions: 5,
      marksPerQuestion: 10,
      questionTypes: 'short answer, long answer, MCQ',
      additionalInstructions: '',
    },
  });

  const socket = useMemo(() => getSocketClient(), []);

  useEffect(() => {
    const onProcessing = ({ assignmentId, status }: { assignmentId: string; status: 'pending' | 'processing' }) => {
      updateStatus(status);
      setStatusMessage(`Assignment ${assignmentId} is queued and being processed.`);
    };

    const onCompleted = ({ assignmentId, result }: { assignmentId: string; result: unknown }) => {
      setStatusMessage(`Assignment ${assignmentId} is ready.`);
      updateStatus('completed');
      router.push(`/assignments/${assignmentId}`);
      void result;
    };

    socket.on('assignment:processing', onProcessing);
    socket.on('assignment:completed', onCompleted);

    return () => {
      socket.off('assignment:processing', onProcessing);
      socket.off('assignment:completed', onCompleted);
    };
  }, [router, setStatusMessage, socket, updateStatus]);

  const onSubmit = handleSubmit(async (values) => {
    setIsSubmitting(true);

    try {
      const assignment = await createAssignment({
        dueDate: values.dueDate,
        numberOfQuestions: values.numberOfQuestions,
        marksPerQuestion: values.marksPerQuestion,
        questionTypes: values.questionTypes.split(',').map((value) => value.trim()).filter(Boolean),
        additionalInstructions: values.additionalInstructions,
        file: values.file as FileList,
      });

      setAssignment(assignment);
      setStatusMessage('Assignment queued. Waiting for worker updates...');
      socket.emit('assignment:subscribe', assignment._id);
      router.push(`/assignments/${assignment._id}`);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to create assignment.');
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Due date</span>
          <input type="date" className="w-full rounded-xl border border-slate-300 px-4 py-3" {...register('dueDate')} />
          {errors.dueDate ? <p className="text-sm text-rose-600">{errors.dueDate.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Number of questions</span>
          <input type="number" className="w-full rounded-xl border border-slate-300 px-4 py-3" {...register('numberOfQuestions')} />
          {errors.numberOfQuestions ? <p className="text-sm text-rose-600">{errors.numberOfQuestions.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Marks per question</span>
          <input type="number" className="w-full rounded-xl border border-slate-300 px-4 py-3" {...register('marksPerQuestion')} />
          {errors.marksPerQuestion ? <p className="text-sm text-rose-600">{errors.marksPerQuestion.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Question types</span>
          <input
            type="text"
            placeholder="e.g. MCQ, short answer, coding"
            className="w-full rounded-xl border border-slate-300 px-4 py-3"
            {...register('questionTypes')}
          />
          {errors.questionTypes ? <p className="text-sm text-rose-600">{errors.questionTypes.message}</p> : null}
        </label>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-700">Additional instructions</span>
        <textarea
          rows={5}
          className="w-full rounded-xl border border-slate-300 px-4 py-3"
          placeholder="Add any extra guidance for the generated assessment."
          {...register('additionalInstructions')}
        />
        {errors.additionalInstructions ? <p className="text-sm text-rose-600">{errors.additionalInstructions.message}</p> : null}
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-slate-700">Optional file upload</span>
        <input type="file" className="block w-full rounded-xl border border-dashed border-slate-300 px-4 py-3" {...register('file')} />
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white transition hover:bg-brand-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Submitting...' : 'Generate Assessment'}
      </button>
    </form>
  );
}
