'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { useAangan } from '@/lib/store';

export function DayProgressCard({ date }: { date: string }) {
  const { state } = useAangan();

  const dayTasks = state.tasks.filter((t) => t.date === date);
  const tasksDone = dayTasks.filter((t) => t.done).length;

  const dailyRituals = state.rituals.filter((r) => r.frequency === 'Daily');
  const ritualsDone = dailyRituals.filter((r) => r.completedDates.includes(date)).length;

  const habitGoal = state.habits.length;
  const habitsDone = state.habits.filter((h) => h.current >= h.target).length;

  const dayBlocks = state.timeline.filter((b) => b.date === date);
  const blocksDone = dayBlocks.filter((b) => b.done).length;

  const total = dayTasks.length + dailyRituals.length + habitGoal + dayBlocks.length;
  const done = tasksDone + ritualsDone + habitsDone + blocksDone;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  let message = 'Just begin — tiny steps count.';
  if (done > 0 && pct < 35) message = 'A gentle start to your day.';
  else if (pct >= 35 && pct < 70) message = 'Moving steadily, at your own pace.';
  else if (pct >= 70 && pct < 100) message = 'Look how far you got today.';
  else if (pct === 100 && total > 0) message = 'You held today so well. Rest easy.';

  return (
    <div className="paper-card-crisp p-4 sm:p-5 bg-gradient-to-br from-sage-soft via-butter-soft/75 to-peach-soft/80 border-sage-deep/25">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-hand text-xl leading-none text-sage-ink flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-peach-deep" /> today&apos;s gentle progress
          </p>
          <p className="mt-1.5 text-sm font-medium text-ink-soft">{message}</p>
        </div>

        <div className="relative flex-shrink-0 w-16 h-16 flex items-center justify-center">
          <svg viewBox="0 0 48 48" className="w-16 h-16 -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="#FFFEFC"
              stroke="#E9DECE"
              strokeWidth="4.8"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="url(#aanganRing)"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 20}`}
              strokeDashoffset={`${2 * Math.PI * 20 * (1 - pct / 100)}`}
              className="transition-all duration-500 ease-out"
            />
            <defs>
              <linearGradient id="aanganRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#5A8250" />
                <stop offset="50%" stopColor="#CE8F20" />
                <stop offset="100%" stopColor="#DC774E" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute text-xs font-bold text-olive-ink">
            {pct}%
          </span>
        </div>
      </div>

      {/* Main horizontal progress bar of the day */}
      <div className="mt-4 h-3.5 w-full rounded-full bg-ivory-50/90 border border-taupe-soft/80 overflow-hidden shadow-inner">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            background:
              'linear-gradient(90deg, #749E66 0%, #ECC052 52%, #E58C6B 100%)',
          }}
        />
      </div>

      {/* Color-coded calm breakdown chips */}
      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="rounded-full bg-sky-soft border border-sky-deep/25 text-sky-ink px-2.5 py-1">
          Tasks {tasksDone}/{dayTasks.length}
        </span>
        <span className="rounded-full bg-lilac-soft border border-lilac-deep/25 text-lilac-ink px-2.5 py-1">
          Rituals {ritualsDone}/{dailyRituals.length}
        </span>
        <span className="rounded-full bg-sage border border-sage-deep/25 text-sage-ink px-2.5 py-1">
          Habits {habitsDone}/{habitGoal}
        </span>
        {dayBlocks.length > 0 && (
          <span className="rounded-full bg-peach-soft border border-peach-deep/25 text-peach-ink px-2.5 py-1">
            Timeline {blocksDone}/{dayBlocks.length}
          </span>
        )}
      </div>
    </div>
  );
}
