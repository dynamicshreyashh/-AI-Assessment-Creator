import { Difficulty } from '@/lib/types';

const difficultyClasses: Record<Difficulty, string> = {
  easy: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-rose-100 text-rose-700',
};

// Reusable badge component to visually distinguish question difficulty levels.
export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${difficultyClasses[difficulty]}`}>
      {difficulty}
    </span>
  );
}
