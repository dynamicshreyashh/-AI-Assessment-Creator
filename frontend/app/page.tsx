import { AssignmentForm } from '@/components/AssignmentForm';
import { AssignmentStatus } from '@/components/AssignmentStatus';

// Home page that combines the assignment form and current generation status.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-6 py-12 lg:flex-row">
      <section className="flex-1 space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-brand-700">AI Assessment Creator</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">Build assessments and receive live AI updates.</h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Configure assignment requirements, submit them to the backend pipeline, and review generated exam papers with sectioned questions and difficulty labels.
          </p>
        </div>
        <AssignmentForm />
      </section>

      <aside className="w-full max-w-xl space-y-6 lg:sticky lg:top-8 lg:self-start">
        <AssignmentStatus />
        <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6 text-sm text-brand-900">
          <p className="font-semibold">Backend flow</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>Create assignment via API.</li>
            <li>Queue background processing with BullMQ.</li>
            <li>Generate questions in the worker.</li>
            <li>Receive Socket.IO completion updates.</li>
          </ol>
        </div>
      </aside>
    </main>
  );
}
