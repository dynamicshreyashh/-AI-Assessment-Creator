import { ExamPaper } from '@/components/ExamPaper';
import { getAssignment } from '@/lib/api';

// Detail page that renders the generated assignment output in an exam paper format.
export default async function AssignmentDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const assignment = await getAssignment(id);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-brand-700">Assessment Output</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Assignment #{assignment._id}</h1>
          <p className="mt-2 text-sm text-slate-500">Status: {assignment.status}</p>
        </div>
      </div>

      {assignment.result ? (
        <ExamPaper assignment={assignment} />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">
          Your assignment is still processing. Refresh this page shortly or keep the websocket subscription active from the home page.
        </div>
      )}
    </main>
  );
}
