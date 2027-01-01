'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Star,
  Trash2,
  Pencil,
  Sparkles,
  BookOpen,
  Heart,
  Sun,
  Moon,
  Laptop,
  Camera,
  Coffee,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAangan } from '@/lib/store';
import { Task, TimeOfDay, TimelineBlock } from '@/lib/types';
import {
  cn,
  durationLabel,
  formatPrettyDate,
  formatTime12,
  todayISO,
} from '@/lib/utils';
import { WeekStrip } from './WeekStrip';
import { DayProgressCard } from './DayProgressCard';
import { HABIT_COLORS, HabitSection } from './HabitSection';
import { FastFoodTracker } from './FastFoodTracker';
import { MeadowBanner, MoodFlower } from './MoodFlower';
import { MoodLevel } from '@/lib/types';

const TL_ICONS = {
  sun: Sun,
  coffee: Coffee,
  sparkles: Sparkles,
  laptop: Laptop,
  camera: Camera,
  moon: Moon,
  heart: Heart,
  book: BookOpen,
};

const TL_COLORS: Record<
  TimelineBlock['color'],
  { pill: string; ring: string; doneRing: string }
> = {
  butter: {
    pill: 'bg-[#F2B830] text-white shadow-sm',
    ring: 'border-[#E6A71E]',
    doneRing: 'bg-[#F2B830] border-[#F2B830] text-white',
  },
  sage: {
    pill: 'bg-[#7CAE5E] text-white shadow-sm',
    ring: 'border-[#6D9F4F]',
    doneRing: 'bg-[#7CAE5E] border-[#7CAE5E] text-white',
  },
  blush: {
    pill: 'bg-[#E99090] text-white shadow-sm',
    ring: 'border-[#DE7A7A]',
    doneRing: 'bg-[#E99090] border-[#E99090] text-white',
  },
  lilac: {
    pill: 'bg-[#7C4D6D] text-white shadow-sm',
    ring: 'border-[#7C4D6D]',
    doneRing: 'bg-[#7C4D6D] border-[#7C4D6D] text-white',
  },
  sky: {
    pill: 'bg-[#5B82AC] text-white shadow-sm',
    ring: 'border-[#4D739C]',
    doneRing: 'bg-[#5B82AC] border-[#5B82AC] text-white',
  },
  peach: {
    pill: 'bg-[#E3845B] text-white shadow-sm',
    ring: 'border-[#D47349]',
    doneRing: 'bg-[#E3845B] border-[#E3845B] text-white',
  },
};

function blockMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return Math.max(15, eh * 60 + em - (sh * 60 + sm));
}

const BUCKET_META: {
  id: TimeOfDay;
  label: string;
  accent: string;
  cardTint: string;
}[] = [
  {
    id: 'morning',
    label: 'Morning',
    accent: 'bg-butter text-butter-ink border border-butter-deep/30',
    cardTint: 'bg-gradient-to-br from-ivory-50 to-butter-soft/65 border-butter-deep/25',
  },
  {
    id: 'daytime',
    label: 'Daytime',
    accent: 'bg-sky-paper text-sky-ink border border-sky-deep/30',
    cardTint: 'bg-gradient-to-br from-ivory-50 to-sky-soft/75 border-sky-deep/25',
  },
  {
    id: 'evening',
    label: 'Evening',
    accent: 'bg-lilac text-lilac-ink border border-lilac-deep/30',
    cardTint: 'bg-gradient-to-br from-ivory-50 to-lilac-soft/75 border-lilac-deep/25',
  },
  {
    id: 'anytime',
    label: 'Anytime',
    accent: 'bg-sage text-sage-ink border border-sage-deep/30',
    cardTint: 'bg-gradient-to-br from-ivory-50 to-sage-soft/75 border-sage-deep/25',
  },
];

const TASK_TAGS: NonNullable<Task['tag']>[] = [
  'Personal',
  'Wellness',
  'Home',
  'Create',
  'Hive',
  'Work',
];

const TAG_STYLE: Record<NonNullable<Task['tag']>, string> = {
  Personal: 'bg-peach-soft text-peach-ink',
  Wellness: 'bg-sage-soft text-sage-ink',
  Home: 'bg-butter-soft text-butter-ink',
  Create: 'bg-lilac-soft text-lilac-ink',
  Hive: 'bg-sky-soft text-sky-ink',
  Work: 'bg-ivory-200 text-olive-ink',
};

export function PlanView() {
  const {
    state,
    selectedDate,
    setSelectedDate,
    setCheckIn,
    addTask,
    toggleTask,
    toggleTaskPriority,
    updateTask,
    deleteTask,
    addTimelineBlock,
    updateTimelineBlock,
    toggleTimelineBlock,
    deleteTimelineBlock,
  } = useAangan();

  const [tab, setTab] = useState<'checklists' | 'timeline' | 'calendar'>('checklists');

  // Add / edit task state
  const [newTask, setNewTask] = useState('');
  const [newBucket, setNewBucket] = useState<TimeOfDay>('daytime');
  const [newTag, setNewTag] = useState<NonNullable<Task['tag']>>('Personal');
  const [newPriority, setNewPriority] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');

  // Add / edit timeline block
  const [showTlForm, setShowTlForm] = useState(false);
  const [editingTlId, setEditingTlId] = useState<string | null>(null);
  const [tlTitle, setTlTitle] = useState('');
  const [tlSub, setTlSub] = useState('');
  const [tlStart, setTlStart] = useState('09:00');
  const [tlEnd, setTlEnd] = useState('10:00');
  const [tlIcon, setTlIcon] = useState<TimelineBlock['icon']>('sparkles');
  const [tlColor, setTlColor] = useState<TimelineBlock['color']>('peach');

  // Calendar month navigation
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  });

  const dayTasks = state.tasks.filter((t) => t.date === selectedDate);
  const dayBlocks = state.timeline
    .filter((b) => b.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addTask({
      title: newTask.trim(),
      done: false,
      priority: newPriority,
      date: selectedDate,
      bucket: newBucket,
      tag: newTag,
    });
    setNewTask('');
    setNewPriority(false);
  };

  const commitTaskEdit = (id: string) => {
    if (editingTaskTitle.trim()) {
      updateTask(id, { title: editingTaskTitle.trim() });
    }
    setEditingTaskId(null);
    setEditingTaskTitle('');
  };

  const openEditTl = (b: TimelineBlock) => {
    setEditingTlId(b.id);
    setTlTitle(b.title);
    setTlSub(b.subtitle || '');
    setTlStart(b.startTime);
    setTlEnd(b.endTime);
    setTlIcon(b.icon);
    setTlColor(b.color);
    setShowTlForm(true);
  };

  const handleSaveTl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tlTitle.trim()) return;
    const payload = {
      date: selectedDate,
      startTime: tlStart,
      endTime: tlEnd,
      title: tlTitle.trim(),
      subtitle: tlSub.trim() || undefined,
      icon: tlIcon,
      color: tlColor,
    };
    if (editingTlId) {
      updateTimelineBlock(editingTlId, payload);
    } else {
      addTimelineBlock({ ...payload, done: false });
    }
    setEditingTlId(null);
    setTlTitle('');
    setTlSub('');
    setShowTlForm(false);
  };

  const calCells = useMemo(() => {
    const first = new Date(calMonth.y, calMonth.m, 1);
    const daysInMonth = new Date(calMonth.y, calMonth.m + 1, 0).getDate();
    const startPad = (first.getDay() + 6) % 7; // Mon start
    const cells: (number | null)[] = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calMonth]);

  const monthTitle = new Date(calMonth.y, calMonth.m, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5 animate-float-up">
      <header>
        <p className="font-hand text-xl text-sage-ink leading-none">
          planner, habits &amp; checklists
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
          Shape your day <span className="italic text-sage-ink">softly.</span>
        </h1>
        <p className="text-xs text-ink-muted mt-0.5">{formatPrettyDate(selectedDate)}</p>
      </header>

      <WeekStrip />

      <DayProgressCard date={selectedDate} />

      {/* Switcher Pills */}
      <div className="flex gap-1.5 bg-ivory-50/95 border border-taupe-soft/80 rounded-full p-1 w-fit shadow-sm">
        {(
          [
            { id: 'checklists', label: 'Habits & Lists', active: 'bg-sage text-sage-ink' },
            { id: 'timeline', label: 'Timeline', active: 'bg-butter text-butter-ink' },
            { id: 'calendar', label: 'Calendar', active: 'bg-lilac text-lilac-ink' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-semibold transition',
              tab === t.id
                ? `${t.active} shadow-sm`
                : 'text-ink-soft hover:text-olive-ink'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CHECKLISTS + PROGRESS-FILLED HABIT CARDS */}
      {tab === 'checklists' && (
        <div className="space-y-6">
          <HabitSection />

          <FastFoodTracker />

          {/* Add task */}
          <form onSubmit={handleAddTask} className="paper-card p-4 space-y-3 bg-gradient-to-br from-ivory-50 to-sky-soft/45 border-sky-deep/20">
            <div className="flex gap-2">
              <input
                className="soft-input"
                placeholder="Add a task for this day..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <button
                type="submit"
                className="rounded-2xl bg-olive-ink text-ivory-50 px-4 text-sm font-medium shrink-0 hover:bg-olive-dark"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {BUCKET_META.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setNewBucket(b.id)}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-semibold transition',
                      newBucket === b.id
                        ? b.accent
                        : 'bg-ivory-50 border border-taupe-soft text-ink-muted'
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-ink-soft cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPriority}
                  onChange={(e) => setNewPriority(e.target.checked)}
                  className="accent-[#DC774E]"
                />
                Top 3 priority
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TASK_TAGS.map((tg) => (
                <button
                  key={tg}
                  type="button"
                  onClick={() => setNewTag(tg)}
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[10px] font-medium border transition',
                    newTag === tg
                      ? `${TAG_STYLE[tg]} border-olive/30`
                      : 'bg-ivory-50 border-taupe-soft/70 text-ink-muted'
                  )}
                >
                  {tg}
                </button>
              ))}
            </div>
          </form>

          {/* Bucketed Daily Checklists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BUCKET_META.map((bucket) => {
              const items = dayTasks.filter((t) => t.bucket === bucket.id);
              const done = items.filter((t) => t.done).length;
              return (
                <section
                  key={bucket.id}
                  className={cn('paper-card-crisp p-4', bucket.cardTint)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={cn(
                        'rounded-full px-3 py-1 text-xs font-semibold',
                        bucket.accent
                      )}
                    >
                      {bucket.label}
                    </span>
                    <span className="text-xs font-medium text-ink-soft">
                      {done}/{items.length}
                    </span>
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-ink-muted py-2">Open space — nothing here yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((t) => (
                        <div
                          key={t.id}
                          className={cn(
                            'flex items-center gap-2 p-2.5 rounded-2xl border transition',
                            t.done
                              ? 'bg-ivory-50/60 border-sage-deep/25'
                              : 'bg-ivory-50 border-taupe-soft/75'
                          )}
                        >
                          <button
                            onClick={() => toggleTask(t.id)}
                            className={cn(
                              'w-5 h-5 rounded-full border flex items-center justify-center shrink-0',
                              t.done
                                ? 'bg-sage-deep border-sage-deep text-ivory-50 animate-check-pop'
                                : 'border-taupe'
                            )}
                          >
                            {t.done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                          </button>
                          {editingTaskId === t.id ? (
                            <input
                              className="soft-input py-1 px-2 text-xs flex-1"
                              value={editingTaskTitle}
                              onChange={(e) => setEditingTaskTitle(e.target.value)}
                              onBlur={() => commitTaskEdit(t.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitTaskEdit(t.id);
                                if (e.key === 'Escape') setEditingTaskId(null);
                              }}
                              autoFocus
                            />
                          ) : (
                            <div className="flex-1 min-w-0">
                              <span
                                className={cn(
                                  'text-sm block truncate',
                                  t.done && 'line-through text-ink-muted'
                                )}
                              >
                                {t.title}
                              </span>
                              {t.tag && (
                                <span
                                  className={cn(
                                    'inline-block rounded-full px-2 py-0.2 text-[9px] font-semibold mt-0.5',
                                    TAG_STYLE[t.tag]
                                  )}
                                >
                                  {t.tag}
                                </span>
                              )}
                            </div>
                          )}
                          <button
                            onClick={() => {
                              setEditingTaskId(t.id);
                              setEditingTaskTitle(t.title);
                            }}
                            className="p-1 text-ink-muted hover:text-olive-ink"
                            aria-label="Edit task"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => toggleTaskPriority(t.id)}
                            title="Mark as top 3 priority"
                            className="p-1 text-ink-muted hover:text-butter-deep"
                          >
                            <Star
                              className={cn(
                                'w-3.5 h-3.5',
                                t.priority && 'text-butter-deep fill-butter'
                              )}
                            />
                          </button>
                          <button
                            onClick={() => deleteTask(t.id)}
                            className="p-1 text-ink-muted hover:text-blush-ink"
                            aria-label="Delete task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* STRUCTURED VERTICAL TIMELINE */}
      {tab === 'timeline' && (
        <section className="paper-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-olive-ink">
                Day flow
              </h2>
              <p className="text-xs text-ink-muted">Tap a circle to mark a block gently done.</p>
            </div>
            <button
              onClick={() => {
                setEditingTlId(null);
                setTlTitle('');
                setTlSub('');
                setShowTlForm((v) => !v);
              }}
              className="soft-pill-btn bg-butter border border-butter-deep/40 text-butter-ink text-xs py-1.5 px-3"
            >
              <Plus className="w-3.5 h-3.5" /> Block
            </button>
          </div>

          {showTlForm && (
            <form
              onSubmit={handleSaveTl}
              className="rounded-2xl bg-butter-soft/55 border border-butter-deep/25 p-3.5 space-y-2.5 animate-soft-pop"
            >
              <input
                className="soft-input"
                placeholder="Block title (e.g. Film morning reel)"
                value={tlTitle}
                onChange={(e) => setTlTitle(e.target.value)}
              />
              <input
                className="soft-input"
                placeholder="Tiny note (optional)"
                value={tlSub}
                onChange={(e) => setTlSub(e.target.value)}
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="time"
                  className="soft-input"
                  value={tlStart}
                  onChange={(e) => setTlStart(e.target.value)}
                />
                <input
                  type="time"
                  className="soft-input"
                  value={tlEnd}
                  onChange={(e) => setTlEnd(e.target.value)}
                />
                <select
                  className="soft-input"
                  value={tlIcon}
                  onChange={(e) => setTlIcon(e.target.value as TimelineBlock['icon'])}
                >
                  {Object.keys(TL_ICONS).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  {(Object.keys(HABIT_COLORS) as TimelineBlock['color'][]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTlColor(c)}
                      className={cn(
                        'w-7 h-7 rounded-full border-2 flex items-center justify-center transition',
                        HABIT_COLORS[c].swatch,
                        tlColor === c ? 'border-olive-ink scale-110' : 'border-ivory-50'
                      )}
                    >
                      {tlColor === c && <Check className="w-3 h-3 text-ivory-50" strokeWidth={3} />}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-medium"
                >
                  {editingTlId ? 'Update block' : 'Add to timeline'}
                </button>
              </div>
            </form>
          )}

          {/* Quick circular top priorities row (Structured inspired) */}
          {dayTasks.filter((t) => t.priority).length > 0 && (
            <div className="flex items-start gap-4 overflow-x-auto no-scrollbar pb-2 border-b border-taupe-soft/50">
              {dayTasks
                .filter((t) => t.priority)
                .slice(0, 4)
                .map((task, idx) => {
                  const colors = [
                    'bg-[#7CAE5E]',
                    'bg-[#E99090]',
                    'bg-[#F2B830]',
                    'bg-[#5B82AC]',
                  ];
                  return (
                    <button
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className="flex flex-col items-center gap-1.5 min-w-[74px] max-w-[90px] group"
                    >
                      <span
                        className={cn(
                          'w-12 h-12 rounded-full text-white flex items-center justify-center shadow-sm transition group-active:scale-95',
                          colors[idx % colors.length],
                          task.done && 'opacity-50'
                        )}
                      >
                        {task.done ? (
                          <Check className="w-5 h-5" strokeWidth={2.6} />
                        ) : (
                          <Star className="w-5 h-5" />
                        )}
                      </span>
                      <span
                        className={cn(
                          'text-[11px] font-medium text-ink-soft leading-tight text-center line-clamp-2',
                          task.done && 'line-through text-ink-muted'
                        )}
                      >
                        {task.title}
                      </span>
                    </button>
                  );
                })}
            </div>
          )}

          {dayBlocks.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No blocks scheduled for this day yet.
            </p>
          ) : (
            <div className="relative space-y-2">
              {dayBlocks.map((b, idx) => {
                const Icon = TL_ICONS[b.icon] || Sparkles;
                const style = TL_COLORS[b.color] || TL_COLORS.sage;
                const mins = blockMinutes(b.startTime, b.endTime);
                // Taller capsule pill for longer blocks (matching Structured aesthetic!)
                const pillHeight = mins >= 120 ? 'min-h-[106px]' : mins >= 60 ? 'min-h-[76px]' : 'min-h-[54px]';
                return (
                  <div key={b.id} className="flex gap-3 sm:gap-4 items-stretch">
                    {/* Crisp left time column */}
                    <div className="w-12 shrink-0 flex flex-col justify-between py-2 text-right">
                      <p className="text-[11px] font-semibold text-ink-soft">{b.startTime}</p>
                      <p className="text-[10px] text-ink-muted">{b.endTime}</p>
                    </div>

                    {/* Vivid vertical pill capsule + connector line */}
                    <div className="relative flex flex-col items-center shrink-0">
                      <button
                        onClick={() => toggleTimelineBlock(b.id)}
                        className={cn(
                          'w-12 rounded-full flex items-center justify-center z-10 transition active:scale-95',
                          pillHeight,
                          style.pill,
                          b.done && 'opacity-55'
                        )}
                        title="Toggle done"
                      >
                        <Icon className="w-5 h-5" />
                      </button>
                      {idx < dayBlocks.length - 1 && (
                        <span className="w-[2px] flex-1 bg-taupe-soft/75 my-1" />
                      )}
                    </div>

                    {/* Clean content + colored hollow ring on right */}
                    <div className="flex-1 flex items-center justify-between gap-3 py-2 border-b border-taupe-soft/35">
                      <div className="min-w-0">
                        <p className="text-[11px] text-ink-muted">
                          {formatTime12(b.startTime)} – {formatTime12(b.endTime)} ({durationLabel(b.startTime, b.endTime)})
                        </p>
                        <p
                          className={cn(
                            'text-base font-semibold text-olive-ink mt-0.5',
                            b.done && 'line-through text-ink-muted'
                          )}
                        >
                          {b.title}
                        </p>
                        {b.subtitle && (
                          <p className="text-xs text-ink-soft mt-0.5">{b.subtitle}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => openEditTl(b)}
                          className="text-ink-muted hover:text-olive-ink p-1"
                          aria-label="Edit block"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteTimelineBlock(b.id)}
                          className="text-ink-muted hover:text-blush-ink p-1"
                          aria-label="Delete block"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleTimelineBlock(b.id)}
                          aria-label="Complete block"
                          className={cn(
                            'w-7 h-7 rounded-full border-2 flex items-center justify-center transition active:scale-90',
                            b.done ? style.doneRing : `bg-transparent ${style.ring}`
                          )}
                        >
                          {b.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* MONTHLY FLOWER MOOD CALENDAR (sky & meadow aesthetic!) */}
      {tab === 'calendar' && (
        <section className="overflow-hidden rounded-[2rem] border border-[#9EC2DF] shadow-paper bg-gradient-to-b from-[#9ECAE8] via-[#B4D7EE] to-[#CBE5F4]">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MoodFlower level={5} className="w-8 h-8" />
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#23435B]">
                  {monthTitle}
                </h2>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() =>
                    setCalMonth((p) =>
                      p.m === 0 ? { y: p.y - 1, m: 11 } : { y: p.y, m: p.m - 1 }
                    )
                  }
                  className="w-8 h-8 rounded-full border border-white/60 bg-white/55 text-[#23435B] flex items-center justify-center hover:bg-white/85"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setCalMonth((p) =>
                      p.m === 11 ? { y: p.y + 1, m: 0 } : { y: p.y, m: p.m + 1 }
                    )
                  }
                  className="w-8 h-8 rounded-full border border-white/60 bg-white/55 text-[#23435B] flex items-center justify-center hover:bg-white/85"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#3C627E]">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2.5 gap-x-1">
              {calCells.map((day, i) => {
                if (!day) return <div key={`pad-${i}`} />;
                const iso = `${calMonth.y}-${String(calMonth.m + 1).padStart(2, '0')}-${String(
                  day
                ).padStart(2, '0')}`;
                const mood = state.checkIns[iso]?.mood;
                const hasTask = state.tasks.some((t) => t.date === iso);
                const hasPost = state.content.some((c) => c.scheduledDate === iso);
                const hasBill = state.bills.some((b) => b.dueDay === day);
                const isSelected = iso === selectedDate;
                const isToday = iso === todayISO();

                return (
                  <button
                    key={iso}
                    onClick={() => setSelectedDate(iso)}
                    className="flex flex-col items-center justify-center gap-0.5 transition active:scale-95 group"
                  >
                    {mood ? (
                      <MoodFlower
                        level={mood}
                        className={cn(
                          'w-10 h-10 sm:w-11 sm:h-11 drop-shadow-sm transition',
                          isSelected && 'scale-110'
                        )}
                      />
                    ) : (
                      <span
                        className={cn(
                          'w-9 h-9 sm:w-10 sm:h-10 rounded-full transition flex items-center justify-center',
                          isSelected
                            ? 'bg-white/80 ring-2 ring-[#5E934E]'
                            : 'bg-[#DCE3E8]/85 group-hover:bg-white/70'
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        'text-[11px] font-semibold px-2 py-0.5 rounded-full leading-none',
                        isSelected
                          ? 'bg-[#5E934E] text-white'
                          : isToday
                            ? 'text-[#396A32] font-bold'
                            : 'text-[#35556D]'
                      )}
                    >
                      {day}
                    </span>
                    <span className="flex gap-1 h-1">
                      {hasTask && <span className="w-1 h-1 rounded-full bg-[#4E803F]" />}
                      {hasPost && <span className="w-1 h-1 rounded-full bg-[#7C4D6D]" />}
                      {hasBill && <span className="w-1 h-1 rounded-full bg-[#D17064]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick mood flower logger for the selected date */}
            <div className="rounded-3xl bg-white/65 backdrop-blur-sm border border-white/80 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-[#2C4E67] text-center">
                Pick a mood flower for {formatPrettyDate(selectedDate)}
              </p>
              <div className="flex items-center justify-around gap-1">
                {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => {
                  const labels = { 1: 'Heavy', 2: 'Low', 3: 'Okay', 4: 'Good', 5: 'Bright' };
                  const active = state.checkIns[selectedDate]?.mood === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setCheckIn(
                          selectedDate,
                          lvl,
                          state.checkIns[selectedDate]?.energy ?? 3,
                          state.checkIns[selectedDate]?.note
                        )
                      }
                      className={cn(
                        'flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl transition active:scale-95',
                        active ? 'bg-white shadow-sm ring-2 ring-[#5E934E]/60' : 'hover:bg-white/60'
                      )}
                    >
                      <MoodFlower level={lvl} className="w-9 h-9" />
                      <span className="text-[10px] font-semibold text-[#2C4E67]">
                        {labels[lvl]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <MeadowBanner className="w-full h-24 sm:h-28 -mt-2" />
        </section>
      )}
    </div>
  );
}
