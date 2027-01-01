'use client';

import React from 'react';
import { useAangan } from '@/lib/store';
import { cn, getWeekDates, todayISO } from '@/lib/utils';
import { MoodFlower } from './MoodFlower';

export function WeekStrip() {
  const { state, selectedDate, setSelectedDate } = useAangan();
  const today = todayISO();
  const week = getWeekDates(selectedDate);

  return (
    <div className="flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar py-1">
      {week.map((day) => {
        const isSelected = day.iso === selectedDate;
        const isToday = day.iso === today;
        const checkIn = state.checkIns[day.iso];
        const tasksForDay = state.tasks.filter((t) => t.date === day.iso);
        const doneCount = tasksForDay.filter((t) => t.done).length;
        const pct = tasksForDay.length ? doneCount / tasksForDay.length : 0;

        return (
          <button
            key={day.iso}
            onClick={() => setSelectedDate(day.iso)}
            className={cn(
              'flex flex-col items-center justify-between min-w-[46px] flex-1 py-2 px-1 rounded-2xl border transition active:scale-[0.96]',
              isSelected
                ? 'bg-gradient-to-b from-olive-dark to-olive-ink text-ivory-50 border-olive-ink shadow-paper'
                : isToday
                  ? 'bg-sky-soft/90 text-sky-ink border-sky-deep/35'
                  : 'bg-ivory-50/90 text-ink border-taupe-soft/75 hover:border-peach-deep/50 hover:bg-peach-soft/40'
            )}
          >
            <span
              className={cn(
                'text-[10px] font-semibold tracking-wide uppercase',
                isSelected ? 'text-butter' : isToday ? 'text-sky-ink' : 'text-ink-muted'
              )}
            >
              {day.dayShort}
            </span>

            {checkIn ? (
              <span className="mt-1 w-9 h-9 flex items-center justify-center">
                <MoodFlower level={checkIn.mood} className="w-9 h-9 drop-shadow-sm" />
              </span>
            ) : (
              <span
                className={cn(
                  'mt-1 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition shadow-sm my-0.5',
                  isSelected
                    ? 'bg-butter text-olive-ink'
                    : isToday
                      ? 'bg-sky-paper text-sky-ink'
                      : 'bg-ivory-200/75 text-ink'
                )}
              >
                {day.dayNum}
              </span>
            )}

            <span className="mt-1 w-6 h-1.5 rounded-full bg-ivory-200/80 overflow-hidden">
              <span
                className={cn(
                  'block h-full rounded-full transition-all duration-300',
                  isSelected ? 'bg-peach' : 'bg-sage-deep'
                )}
                style={{ width: `${Math.round(pct * 100)}%` }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
