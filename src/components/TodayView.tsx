'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ArrowRight,
  Plus,
  BatteryLow,
  BatteryMedium,
  BatteryFull,
  Sparkles,
  Clapperboard,
  Clock,
  Star,
} from 'lucide-react';
import { useAangan } from '@/lib/store';
import {
  AFFIRMATIONS,
  cn,
  currentMonthISO,
  formatINR,
  formatPrettyDate,
  formatTime12,
  getDaysLeftInMonth,
  getGreeting,
  JOURNAL_PROMPTS,
} from '@/lib/utils';
import { EnergyLevel, MoodLevel } from '@/lib/types';
import { WeekStrip } from './WeekStrip';
import { DayProgressCard } from './DayProgressCard';
import { HabitSection } from './HabitSection';
import { FastFoodTracker } from './FastFoodTracker';
import { QuoteOfTheDayCard } from './QuoteOfTheDayCard';
import { MoodFlower } from './MoodFlower';
import { RantScribble, ReflectBubbles, SmilingSun } from './Doodles';

const MOODS: { level: MoodLevel; label: string; active: string }[] = [
  { level: 1, label: 'Heavy', active: 'bg-sky-soft border-sky-deep/60 text-sky-ink' },
  { level: 2, label: 'Low', active: 'bg-lilac-soft border-lilac-deep/60 text-lilac-ink' },
  { level: 3, label: 'Okay', active: 'bg-ivory-50 border-taupe text-olive-ink' },
  { level: 4, label: 'Good', active: 'bg-butter-soft border-butter-deep/60 text-butter-ink' },
  { level: 5, label: 'Bright', active: 'bg-butter border-butter-deep/70 text-butter-ink' },
];

const ENERGIES: { level: EnergyLevel; label: string }[] = [
  { level: 1, label: 'Drained' },
  { level: 2, label: 'Tired' },
  { level: 3, label: 'Okay' },
  { level: 4, label: 'Good' },
  { level: 5, label: 'Charged' },
];

export function TodayView() {
  const {
    state,
    selectedDate,
    toggleTask,
    toggleRitual,
    setCheckIn,
    openQuickAdd,
    addTask,
  } = useAangan();

  const [quickTask, setQuickTask] = useState('');
  const [checkInOpen, setCheckInOpen] = useState(false);

  const dayIndex = useMemo(() => {
    const [, , d] = selectedDate.split('-').map(Number);
    return d || 1;
  }, [selectedDate]);

  const affirmation = AFFIRMATIONS[dayIndex % AFFIRMATIONS.length];
  const prompt = JOURNAL_PROMPTS[dayIndex % JOURNAL_PROMPTS.length];

  const checkIn = state.checkIns[selectedDate];
  const dayTasks = state.tasks.filter((t) => t.date === selectedDate);
  const priorities = dayTasks.filter((t) => t.priority).slice(0, 3);
  const dailyRituals = state.rituals.filter((r) => r.frequency === 'Daily');

  // Money snapshot
  const month = currentMonthISO();
  const monthExpenses = state.transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(month))
    .reduce((sum, t) => sum + t.amount, 0);
  const remaining = Math.max(0, state.budget.monthlyBudget - monthExpenses);
  const safePerDay = Math.round(remaining / getDaysLeftInMonth());
  const nextBill = state.bills.find((b) => !b.paidMonths.includes(month));

  // Next timeline block & content post
  const nextBlock = state.timeline.find((b) => b.date === selectedDate && !b.done);
  const upcomingPost = state.content.find((c) => c.status !== 'Published');

  const handleQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    addTask({
      title: quickTask.trim(),
      done: false,
      priority: priorities.length < 3,
      date: selectedDate,
      bucket: 'daytime',
    });
    setQuickTask('');
  };

  return (
    <div className="space-y-5 animate-float-up">
      {/* Greeting Header */}
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-peach-ink/85">
            {formatPrettyDate(selectedDate)}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink leading-tight mt-0.5">
            {getGreeting()}, <span className="italic text-peach-ink">{state.profile.name}.</span>
          </h1>
          <p className="text-sm text-ink-soft mt-1">{affirmation}</p>
        </div>
        <button
          onClick={() => openQuickAdd('habit')}
          className="hidden sm:inline-flex soft-pill-btn bg-gradient-to-r from-peach-deep to-blush-deep text-ivory-50 shadow-paper hover:brightness-105"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          Add habit
        </button>
      </header>

      {/* Week Strip */}
      <WeekStrip />

      {/* Quote of the Day (Gita, Grief & Love, Gentle Strength) */}
      <QuoteOfTheDayCard date={selectedDate} />

      {/* Daily Progress Bar */}
      <DayProgressCard date={selectedDate} />

      {/* Hero Check-In Card */}
      <section className="paper-card-crisp overflow-hidden bg-gradient-to-br from-butter via-butter-soft to-peach-soft border-butter-deep/30">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-hand text-xl text-butter-ink leading-none">
              today&apos;s check-in
            </p>
            <h2 className="font-serif text-2xl font-semibold text-olive-ink leading-snug">
              How are you feeling right now?
            </h2>
            <p className="text-xs text-ink-soft">
              {checkIn
                ? `Mood: ${MOODS.find((m) => m.level === checkIn.mood)?.label} · Energy: ${
                    ENERGIES.find((e) => e.level === checkIn.energy)?.label
                  }`
                : 'Take one quiet breath and tap what feels closest.'}
            </p>
          </div>
          <SmilingSun className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
        </div>

        {/* Inline mood + energy picker */}
        <div className="px-4 sm:px-5 pb-4 space-y-3">
          <div className="flex items-center justify-between gap-1.5">
            {MOODS.map((m) => {
              const active = checkIn?.mood === m.level;
              return (
                <button
                  key={m.level}
                  onClick={() =>
                    setCheckIn(selectedDate, m.level, checkIn?.energy ?? 3, checkIn?.note)
                  }
                  className={cn(
                    'flex-1 flex flex-col items-center gap-0.5 py-2 rounded-2xl border transition active:scale-95',
                    active
                      ? `${m.active} shadow-sm font-semibold scale-[1.03]`
                      : 'bg-ivory-50/75 border-taupe-soft/70 hover:bg-ivory-50 text-ink-soft'
                  )}
                >
                  <MoodFlower level={m.level} className="w-10 h-10" />
                  <span className="text-[10px] font-semibold">{m.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCheckInOpen((v) => !v)}
            className="w-full rounded-full bg-ivory-50/90 border border-butter-deep/30 py-2 text-xs font-semibold text-butter-ink flex items-center justify-center gap-1.5 hover:bg-ivory-50 transition"
          >
            {checkInOpen ? 'Hide energy level' : 'Log energy level too'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {checkInOpen && (
            <div className="grid grid-cols-5 gap-1.5 animate-soft-pop">
              {ENERGIES.map((en) => {
                const active = checkIn?.energy === en.level;
                const Icon =
                  en.level <= 2 ? BatteryLow : en.level <= 3 ? BatteryMedium : BatteryFull;
                return (
                  <button
                    key={en.level}
                    onClick={() =>
                      setCheckIn(selectedDate, checkIn?.mood ?? 3, en.level, checkIn?.note)
                    }
                    className={cn(
                      'flex flex-col items-center gap-0.5 py-2 rounded-xl border text-[10px] transition',
                      active
                        ? 'bg-sage border-sage-deep/50 text-sage-ink font-semibold'
                        : 'bg-ivory-50/80 border-taupe-soft/60 text-ink-soft'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {en.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Two-Column Calm Grid: Priorities & Rituals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top 3 Priorities */}
        <section className="paper-card p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-br from-ivory-50 via-ivory-50 to-sky-soft/55 border-sky-deep/20">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-serif text-xl font-semibold text-olive-ink">
                  Today&apos;s priorities
                </h3>
                <p className="text-xs text-sky-ink/80">
                  {priorities.filter((t) => t.done).length}/{priorities.length} gently done
                </p>
              </div>
              <Link
                href="/plan"
                className="text-xs font-semibold text-sky-ink hover:underline flex items-center gap-0.5"
              >
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2">
              {priorities.length === 0 ? (
                <p className="text-xs text-ink-muted py-3">
                  Nothing starred yet. Pick up to 3 things that truly matter today.
                </p>
              ) : (
                priorities.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition active:scale-[0.98]',
                      task.done
                        ? 'bg-sage-soft/85 border-sage-deep/30 text-ink-muted'
                        : 'bg-ivory-50 border-sky-deep/20 text-ink hover:border-sky-deep/45'
                    )}
                  >
                    <span
                      className={cn(
                        'w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition',
                        task.done
                          ? 'bg-sage-deep border-sage-deep text-ivory-50 animate-check-pop'
                          : 'border-sky-deep/60 bg-sky-soft/50'
                      )}
                    >
                      {task.done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </span>
                    <span className={cn('text-sm flex-1', task.done && 'line-through')}>
                      {task.title}
                    </span>
                    <Star className="w-3.5 h-3.5 text-butter-deep fill-butter shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleQuickTask} className="mt-3 flex gap-2">
            <input
              value={quickTask}
              onChange={(e) => setQuickTask(e.target.value)}
              placeholder="Add a little task..."
              className="soft-input py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-2xl bg-sky-ink text-ivory-50 px-3.5 text-xs font-semibold shrink-0 hover:brightness-110 transition"
            >
              Add
            </button>
          </form>
        </section>

        {/* Daily Rituals Quick Check */}
        <section className="paper-card p-4 sm:p-5 bg-gradient-to-br from-ivory-50 via-ivory-50 to-lilac-soft/65 border-lilac-deep/20">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-olive-ink">
                Daily rituals
              </h3>
              <p className="text-xs text-lilac-ink/80">No streaks, no guilt — just pause.</p>
            </div>
            <Link
              href="/rituals"
              className="text-xs font-semibold text-lilac-ink hover:underline flex items-center gap-0.5"
            >
              Edit <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-2">
            {dailyRituals.length === 0 ? (
              <p className="text-xs text-ink-muted py-3">Add your morning mantras & prayers.</p>
            ) : (
              dailyRituals.slice(0, 4).map((r) => {
                const done = r.completedDates.includes(selectedDate);
                return (
                  <button
                    key={r.id}
                    onClick={() => toggleRitual(r.id, selectedDate)}
                    className={cn(
                      'w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition active:scale-[0.98]',
                      done
                        ? 'bg-lilac-soft border-lilac-deep/35'
                        : 'bg-ivory-50 border-lilac-deep/20 hover:border-lilac-deep/45'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'w-5 h-5 rounded-full border flex items-center justify-center shrink-0',
                          done
                            ? 'bg-lilac-deep border-lilac-deep text-ivory-50 animate-check-pop'
                            : 'border-lilac-deep/60 bg-lilac-soft/50'
                        )}
                      >
                        {done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-sm truncate',
                            done ? 'text-lilac-ink line-through' : 'text-ink'
                          )}
                        >
                          {r.name}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {r.preferredTime ? `${r.preferredTime} · ` : ''}
                          {r.duration}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'text-[10px] rounded-full px-2.5 py-0.5 font-semibold shrink-0',
                        done ? 'bg-lilac text-lilac-ink' : 'bg-ivory-200 text-ink-muted'
                      )}
                    >
                      {done ? 'Done' : 'Pause'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
          <button
            type="button"
            onClick={() => openQuickAdd('ritual')}
            className="mt-3 w-full rounded-full bg-lilac-soft border border-lilac-deep/25 py-2 text-xs font-semibold text-lilac-ink hover:bg-lilac/70 transition"
          >
            + Add your own ritual
          </button>
        </section>
      </div>

      {/* My Habits — full interactive add/edit/delete right from Today! */}
      <HabitSection
        compact
        title="My habits"
        subtitle="750 ml bottles, walking steps & your own"
      />

      {/* Gentle Fast Food Tracker */}
      <FastFoodTracker />

      {/* Rant & Reflect Bento Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/write?tab=rant"
          className="paper-card-crisp p-4 sm:p-5 bg-gradient-to-br from-blush via-blush-soft to-peach-soft border-blush-deep/40 flex items-center justify-between gap-3 hover:-translate-y-0.5 transition group"
        >
          <div>
            <p className="font-hand text-xl text-blush-ink leading-none">let it out</p>
            <h3 className="font-serif text-2xl font-semibold text-olive-ink mt-1">
              Rant
            </h3>
            <p className="text-xs text-ink-soft mt-1">
              Say whatever&apos;s on your mind — burn it or save privately.
            </p>
          </div>
          <RantScribble className="w-24 h-16 shrink-0 group-hover:scale-105 transition" />
        </Link>

        <Link
          href="/write?tab=journal"
          className="paper-card-crisp p-4 sm:p-5 bg-gradient-to-br from-sage via-sage-soft to-lilac-soft/75 border-sage-deep/35 flex items-center justify-between gap-3 hover:-translate-y-0.5 transition group"
        >
          <div>
            <p className="font-hand text-xl text-sage-ink leading-none">quiet corner</p>
            <h3 className="font-serif text-2xl font-semibold text-olive-ink mt-1">
              Reflect
            </h3>
            <p className="text-xs text-ink-soft mt-1 line-clamp-2">{prompt}</p>
          </div>
          <ReflectBubbles className="w-24 h-16 shrink-0 group-hover:scale-105 transition" />
        </Link>
      </section>

      {/* Money Today + Next Up Bento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Money Today Card */}
        <section className="paper-card-crisp p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-br from-sky-soft/75 via-ivory-50 to-sage-soft/65 border-sky-deep/25">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-sky-ink uppercase tracking-wider">
                Money today
              </p>
              <Link
                href="/money"
                className="text-xs font-semibold text-sky-ink hover:underline"
              >
                Open budget
              </Link>
            </div>
            <p className="text-[11px] text-ink-muted mt-2">Safe to spend today</p>
            <p className="font-serif text-4xl font-semibold text-olive-ink leading-tight">
              {formatINR(safePerDay)}
            </p>
            <p className="text-xs text-ink-soft mt-0.5">
              {formatINR(monthExpenses)} spent so far this month
            </p>
            {nextBill && (
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-butter-soft/85 border border-butter-deep/25 px-3 py-2 text-xs">
                <span className="text-ink-soft">
                  Upcoming: <strong className="text-ink">{nextBill.name}</strong> (due{' '}
                  {nextBill.dueDay}th)
                </span>
                <span className="font-semibold text-butter-ink">
                  {formatINR(nextBill.amount)}
                </span>
              </div>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => openQuickAdd('expense')}
              className="soft-pill-btn flex-1 bg-sage text-sage-ink border border-sage-deep/35 text-xs hover:brightness-95"
            >
              + Add expense
            </button>
            <Link
              href="/money"
              className="soft-pill-btn bg-ivory-50 text-sky-ink border border-sky-deep/30 text-xs hover:bg-sky-soft"
            >
              Tracker
            </Link>
          </div>
        </section>

        {/* Up Next: Timeline + Content Post */}
        <section className="paper-card p-4 sm:p-5 space-y-3 bg-gradient-to-br from-ivory-50 via-peach-soft/35 to-lilac-soft/55">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-peach-ink uppercase tracking-wider">
              Coming up softly
            </p>
            <Link href="/plan" className="text-xs font-semibold text-peach-ink hover:underline">
              Timeline
            </Link>
          </div>

          {nextBlock ? (
            <div className="flex items-start gap-3 rounded-2xl bg-sky-soft/90 border border-sky-deep/25 p-3">
              <span className="w-9 h-9 rounded-xl bg-ivory-50 flex items-center justify-center shrink-0 text-sky-ink shadow-sm">
                <Clock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-sky-ink font-semibold">
                  {formatTime12(nextBlock.startTime)} – {formatTime12(nextBlock.endTime)}
                </p>
                <p className="text-sm font-semibold text-olive-ink truncate">
                  {nextBlock.title}
                </p>
                {nextBlock.subtitle && (
                  <p className="text-xs text-ink-soft truncate">{nextBlock.subtitle}</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-ink-muted">No open timeline blocks for this day.</p>
          )}

          {upcomingPost && (
            <Link
              href="/create"
              className="flex items-start gap-3 rounded-2xl bg-lilac-soft border border-lilac-deep/25 p-3 hover:border-lilac-deep/45 transition"
            >
              <span className="w-9 h-9 rounded-xl bg-ivory-50 flex items-center justify-center shrink-0 text-lilac-ink shadow-sm">
                <Clapperboard className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] rounded-full bg-lilac px-2 py-0.5 font-semibold text-lilac-ink">
                    {upcomingPost.platform}
                  </span>
                  <span className="text-[10px] text-ink-muted font-medium">{upcomingPost.status}</span>
                </div>
                <p className="text-sm font-semibold text-olive-ink mt-1 truncate">
                  {upcomingPost.title}
                </p>
              </div>
            </Link>
          )}
        </section>
      </div>

      {/* Gentle Closing Reminder */}
      <footer className="paper-card px-5 py-4 text-center bg-gradient-to-r from-butter-soft/75 via-ivory-50 to-peach-soft/75 border-peach-deep/20">
        <p className="text-[10px] tracking-[0.16em] uppercase text-peach-ink font-semibold flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" /> a little reminder
        </p>
        <p className="font-hand text-2xl text-olive-dark mt-1">
          There is no rush. You&apos;re growing.
        </p>
      </footer>
    </div>
  );
}
