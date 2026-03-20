"use client";

import { Assignment } from '@/lib/types';
import { DifficultyBadge } from './DifficultyBadge';

export function ExamPaper({ assignment }: { assignment: Assignment }) {
  if (!assignment.result) return null;

  const downloadPDF = async () => {
    const element = document.getElementById('exam-paper');
    if (!element) return;

    const html2pdf = (await import('html2pdf.js')).default;

    html2pdf().from(element).save('exam-paper.pdf');
  };

  return (
    <div className="flex justify-center">
      <article
        id="exam-paper"
        className="w-full max-w-4xl rounded-3xl bg-white p-10 shadow-xl ring-1 ring-slate-200"
      >
        {/* HEADER */}
        <header className="border-b border-slate-300 pb-6">
          <div className="flex flex-col gap-6 md:flex-row md:justify-between md:items-start">
            
            {/* LEFT */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                AI Assessment Creator
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-900">
                Examination Paper
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Due Date: {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
            </div>

            {/* DOWNLOAD BUTTON */}
            <button
              onClick={downloadPDF}
              className="self-start rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition"
            >
              Download PDF ⬇️
            </button>
          </div>

          {/* STUDENT INFO */}
          <div className="mt-6 grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
            {['Name', 'Roll No', 'Section'].map((label) => (
              <div key={label} className="border-b border-slate-400 pb-1">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="h-5"></p>
              </div>
            ))}
          </div>
        </header>

        {/* GENERAL INSTRUCTIONS */}
        <section className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="font-semibold text-slate-800">General Instructions:</p>
          <p className="mt-1 text-sm text-slate-600">
            {assignment.additionalInstructions || 'Attempt all questions carefully.'}
          </p>
        </section>

        {/* SECTIONS */}
        <div className="mt-10 space-y-10">
          {assignment.result.sections.map((section, sectionIndex) => (
            <section key={section.title}>
              
              {/* SECTION HEADER */}
              <div className="mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Section {String.fromCharCode(65 + sectionIndex)}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {section.instruction}
                </p>
              </div>

              {/* QUESTIONS */}
              <ol className="space-y-6">
                {section.questions.map((question, questionIndex) => (
                  <li key={questionIndex} className="flex flex-col gap-2">
                    
                    <div className="flex items-start justify-between gap-4">
                      
                      {/* QUESTION */}
                      <p className="text-base leading-relaxed text-slate-800">
                        <span className="font-semibold">
                          Q{questionIndex + 1}.
                        </span>{' '}
                        {question.question}
                      </p>

                      {/* DIFFICULTY */}
                      <DifficultyBadge difficulty={question.difficulty} />
                    </div>

                    {/* MARKS */}
                    <p className="text-right text-sm text-slate-500">
                      [{question.marks} Marks]
                    </p>

                    {/* DIVIDER */}
                    <div className="border-b border-dashed border-slate-200"></div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}