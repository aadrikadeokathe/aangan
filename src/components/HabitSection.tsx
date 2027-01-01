'use client';

import React, { useState } from 'react';
import {
  Droplets,
  Utensils,
  Sparkles,
  BookOpen,
  Activity,
  Sun,
  Heart,
  Moon,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import { useAangan } from '@/lib/store';
import { HabitItem } from '@/lib/types';
import { cn } from '@/lib/utils';

export const HABIT_ICON_OPTIONS: {
  id: HabitItem['icon'];
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'water', label: 'Water', Icon: Droplets },
  { id: 'eat', label: 'Meals', Icon: Utensils },
  { id: 'move', label: 'Move', Icon: Activity },
  { id: 'skincare', label: 'Care', Icon: Sparkles },
  { id: 'book', label: 'Read', Icon: BookOpen },
  { id: 'sun', label: 'Sun', Icon: Sun },
  { id: 'heart', label: 'Self', Icon: Heart },
  { id: 'sleep', label: 'Sleep', Icon: Moon },
  { id: 'clean', label: 'Tidy', Icon: Sparkles },
];

export const HABIT_ICONS: Record<
  HabitItem['icon'],
  React.ComponentType<{ className?: string }>
> = {
  water: Droplets,
  eat: Utensils,
  clean: Sparkles,
  book: BookOpen,
  move: Activity,
  skincare: Sparkles,
  sun: Sun,
  heart: Heart,
  sleep: Moon,
};

export const HABIT_COLORS: Record<
  HabitItem['color'],
  {
    label: string;
    track: string;
    bar: string;
    border: string;
    ink: string;
    swatch: string;
  }
> = {
  sage: {
    label: 'Sage',
    track: 'bg-sage-soft',
    bar: 'bg-sage',
    border: 'border-sage-deep/35',
    ink: 'text-sage-ink',
    swatch: 'bg-[#86AE77]',
  },
  peach: {
    label: 'Peach',
    track: 'bg-peach-soft',
    bar: 'bg-peach',
    border: 'border-peach-deep/35',
    ink: 'text-peach-ink',
    swatch: 'bg-[#E79470]',
  },
  blush: {
    label: 'Blush',
    track: 'bg-blush-soft',
    bar: 'bg-blush',
    border: 'border-blush-deep/35',
    ink: 'text-blush-ink',
    swatch: 'bg-[#DF8A81]',
  },
  butter: {
    label: 'Honey',
    track: 'bg-butter-soft',
    bar: 'bg-butter',
    border: 'border-butter-deep/35',
    ink: 'text-butter-ink',
    swatch: 'bg-[#E9BC4F]',
  },
  sky: {
    label: 'Sky',
    track: 'bg-sky-soft',
    bar: 'bg-sky-paper',
    border: 'border-sky-deep/35',
    ink: 'text-sky-ink',
    swatch: 'bg-[#73ACD0]',
  },
  lilac: {
    label: 'Lilac',
    track: 'bg-lilac-soft',
    bar: 'bg-lilac',
    border: 'border-lilac-deep/35',
    ink: 'text-lilac-ink',
    swatch: 'bg-[#9E8AD4]',
  },
};

const QUICK_UNITS = ['bottles (750 ml)', 'steps', 'min', 'times', 'pages', 'meals'];

const HABIT_PRESETS: {
  title: string;
  subtitle: string;
  target: number;
  unit: string;
  icon: HabitItem['icon'];
  color: HabitItem['color'];
}[] = [
  {
    title: 'Drink water',
    subtitle: '750 ml bottle · 4 = 3 L',
    target: 4,
    unit: 'bottles (750 ml)',
    icon: 'water',
    color: 'sky',
  },
  {
    title: 'Walking tracker',
    subtitle: 'daily steps & gentle movement',
    target: 8000,
    unit: 'steps',
    icon: 'move',
    color: 'sage',
  },
  {
    title: 'Take vitamins',
    subtitle: 'with breakfast',
    target: 1,
    unit: 'times',
    icon: 'heart',
    color: 'peach',
  },
  {
    title: 'Herbal tea',
    subtitle: 'warm midday pause',
    target: 2,
    unit: 'cups',
    icon: 'eat',
    color: 'butter',
  },
  {
    title: 'Read pages',
    subtitle: 'before bed',
    target: 15,
    unit: 'pages',
    icon: 'book',
    color: 'lilac',
  },
  {
    title: 'No phone AM',
    subtitle: 'first 30 min awake',
    target: 30,
    unit: 'min',
    icon: 'sleep',
    color: 'blush',
  },
];

function parseBottleMl(unit: string): number | null {
  const lower = unit.toLowerCase();
  if (!lower.includes('bottle') && !lower.includes('ml')) return null;
  const match = lower.match(/(\d{2,4})\s*ml/);
  if (match) return Number(match[1]);
  if (lower.includes('bottle')) return 750;
  return null;
}

function formatLiters(ml: number): string {
  const liters = ml / 1000;
  return Number.isInteger(liters) ? `${liters} L` : `${liters.toFixed(2).replace(/0$/, '')} L`;
}

export function HabitSection({
  title = 'Daily care & habits',
  subtitle = 'Tap + to fill your bar — add or edit your own anytime.',
  compact = false,
}: {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const { state, addHabit, updateHabit, bumpHabit, deleteHabit } = useAangan();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [hTitle, setHTitle] = useState('');
  const [hSub, setHSub] = useState('');
  const [hTarget, setHTarget] = useState('3');
  const [hUnit, setHUnit] = useState('times');
  const [hIcon, setHIcon] = useState<HabitItem['icon']>('heart');
  const [hColor, setHColor] = useState<HabitItem['color']>('peach');

  const resetForm = () => {
    setEditingId(null);
    setHTitle('');
    setHSub('');
    setHTarget('3');
    setHUnit('times');
    setHIcon('heart');
    setHColor('peach');
  };

  const openAdd = () => {
    if (formOpen && !editingId) {
      setFormOpen(false);
      return;
    }
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (h: HabitItem) => {
    setEditingId(h.id);
    setHTitle(h.title);
    setHSub(h.subtitle || '');
    setHTarget(String(h.target));
    setHUnit(h.unit);
    setHIcon(h.icon);
    setHColor(h.color);
    setFormOpen(true);
  };

  const applyPreset = (p: (typeof HABIT_PRESETS)[number]) => {
    setHTitle(p.title);
    setHSub(p.subtitle);
    setHTarget(String(p.target));
    setHUnit(p.unit);
    setHIcon(p.icon);
    setHColor(p.color);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hTitle.trim()) return;
    const payload = {
      title: hTitle.trim(),
      subtitle: hSub.trim() || undefined,
      target: Math.max(1, Number(hTarget) || 1),
      unit: hUnit.trim() || 'times',
      icon: hIcon,
      color: hColor,
    };
    if (editingId) {
      updateHabit(editingId, payload);
    } else {
      addHabit(payload);
    }
    resetForm();
    setFormOpen(false);
  };

  const completedCount = state.habits.filter((h) => h.current >= h.target).length;

  return (
    <section className={cn(compact ? 'paper-card p-4 sm:p-5 space-y-3' : 'space-y-3')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-olive-ink leading-tight">
            {title}
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            {state.habits.length > 0
              ? `${completedCount}/${state.habits.length} completed today · ${subtitle}`
              : 'Create your first gentle habit to track every day.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="soft-pill-btn bg-peach border border-peach-deep/40 text-peach-ink text-xs py-1.5 px-3 shrink-0 hover:bg-peach-soft"
        >
          {formOpen && !editingId ? (
            <>
              <X className="w-3.5 h-3.5" /> Close
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" /> Add habit
            </>
          )}
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="paper-card-crisp p-4 space-y-3 bg-gradient-to-br from-ivory-50 via-peach-soft/45 to-butter-soft/40 animate-soft-pop"
        >
          <div className="flex items-center justify-between">
            <p className="font-hand text-xl text-peach-ink leading-none">
              {editingId ? 'edit your habit' : 'create your own habit'}
            </p>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setFormOpen(false);
              }}
              className="w-7 h-7 rounded-full bg-ivory-200 flex items-center justify-center text-ink-soft hover:bg-taupe-soft"
              aria-label="Cancel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {!editingId && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-ink-muted">
                Quick ideas (tap to fill)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HABIT_PRESETS.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] font-medium border transition active:scale-95',
                      HABIT_COLORS[p.color].track,
                      HABIT_COLORS[p.color].border,
                      HABIT_COLORS[p.color].ink
                    )}
                  >
                    + {p.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              className="soft-input"
              placeholder="Habit name (e.g. Herbal tea, Stretch)"
              value={hTitle}
              onChange={(e) => setHTitle(e.target.value)}
              autoFocus
            />
            <input
              className="soft-input"
              placeholder="Tiny note (optional, e.g. slow breaths)"
              value={hSub}
              onChange={(e) => setHSub(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold block mb-1">
                Daily goal
              </label>
              <input
                className="soft-input py-2"
                type="number"
                min="1"
                value={hTarget}
                onChange={(e) => setHTarget(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <label className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold block mb-1">
                Unit
              </label>
              <div className="flex flex-wrap gap-1.5 items-center">
                <input
                  className="soft-input py-2 w-28"
                  placeholder="unit"
                  value={hUnit}
                  onChange={(e) => setHUnit(e.target.value)}
                />
                {QUICK_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setHUnit(u)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] border transition',
                      hUnit === u
                        ? 'bg-olive-ink text-ivory-50 border-olive-ink'
                        : 'bg-ivory-50 border-taupe-soft text-ink-muted hover:text-ink'
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Icon + Color pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold mb-1.5">
                Icon
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HABIT_ICON_OPTIONS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHIcon(id)}
                    title={label}
                    className={cn(
                      'w-9 h-9 rounded-2xl border flex items-center justify-center transition active:scale-95',
                      hIcon === id
                        ? `${HABIT_COLORS[hColor].bar} ${HABIT_COLORS[hColor].border} ${HABIT_COLORS[hColor].ink} shadow-sm`
                        : 'bg-ivory-50 border-taupe-soft text-ink-muted hover:text-ink'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold mb-1.5">
                Colour
              </p>
              <div className="flex flex-wrap gap-2 items-center">
                {(Object.keys(HABIT_COLORS) as HabitItem['color'][]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setHColor(c)}
                    title={HABIT_COLORS[c].label}
                    className={cn(
                      'w-8 h-8 rounded-full border-2 flex items-center justify-center transition active:scale-95',
                      HABIT_COLORS[c].swatch,
                      hColor === c
                        ? 'border-olive-ink scale-110 shadow-sm'
                        : 'border-ivory-50 opacity-85 hover:opacity-100'
                    )}
                  >
                    {hColor === c && <Check className="w-3.5 h-3.5 text-ivory-50" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setFormOpen(false);
              }}
              className="soft-pill-btn bg-ivory-50 border border-taupe-soft text-ink-soft text-xs py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="soft-pill-btn bg-olive-ink text-ivory-50 text-xs py-2 px-5 hover:bg-olive-dark"
            >
              {editingId ? 'Update habit' : 'Save habit'}
            </button>
          </div>
        </form>
      )}

      {state.habits.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-taupe-soft bg-ivory-50/70 p-6 text-center space-y-2">
          <p className="text-sm text-ink-soft">No habits yet — make this space yours.</p>
          <button
            type="button"
            onClick={openAdd}
            className="soft-pill-btn bg-sage text-sage-ink border border-sage-deep/30 text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add your first habit
          </button>
        </div>
      ) : (
        <div className={cn('space-y-2.5', compact && 'grid grid-cols-1 md:grid-cols-2 gap-2.5 space-y-0')}>
          {state.habits.map((h) => {
            const Icon = HABIT_ICONS[h.icon] || Heart;
            const colors = HABIT_COLORS[h.color] || HABIT_COLORS.sage;
            const pct = Math.min(100, Math.round((h.current / h.target) * 100));
            const done = h.current >= h.target;
            const bottleMl = parseBottleMl(h.unit);
            const isSteps = h.unit.toLowerCase().includes('step');
            const step = isSteps ? 500 : h.target >= 15 ? 5 : 1;
            const approxKm = isSteps ? ((h.current * 0.75) / 1000).toFixed(1) : null;
            const approxMin = isSteps ? Math.round(h.current / 100) : null;
            const showBottleRow = bottleMl !== null && h.target <= 8;

            return (
              <div
                key={h.id}
                className={cn(
                  'relative overflow-hidden rounded-3xl border p-3.5 shadow-sm transition space-y-2.5',
                  colors.track,
                  colors.border
                )}
              >
                {/* Filled progress backdrop */}
                <div
                  className={cn(
                    'absolute inset-y-0 left-0 transition-all duration-500 ease-out',
                    colors.bar
                  )}
                  style={{ width: `${pct}%` }}
                />

                <div className="relative z-10 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm',
                        done ? 'bg-ivory-50 text-sage-deep' : 'bg-ivory-50/90 text-olive-ink'
                      )}
                    >
                      {done ? <Check className="w-4 h-4" strokeWidth={2.5} /> : <Icon className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-olive-ink truncate flex items-center gap-1.5">
                        {h.title}
                        {done && (
                          <span className="rounded-full bg-ivory-50/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sage-ink">
                            Done
                          </span>
                        )}
                      </p>
                      <p className={cn('text-[11px] font-medium truncate', colors.ink)}>
                        {bottleMl ? (
                          <>
                            {h.current}/{h.target} bottles · {formatLiters(h.current * bottleMl)} /{' '}
                            {formatLiters(h.target * bottleMl)}
                          </>
                        ) : isSteps ? (
                          <>
                            {h.current.toLocaleString('en-IN')}/{h.target.toLocaleString('en-IN')} steps · ~
                            {approxKm} km · ~{approxMin} min
                          </>
                        ) : (
                          <>
                            {h.current}/{h.target} {h.unit}
                            {h.subtitle ? ` · ${h.subtitle}` : ''}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => bumpHabit(h.id, -step)}
                      className="w-7 h-7 rounded-full bg-ivory-50/90 border border-taupe-soft text-xs font-bold text-ink-soft hover:bg-ivory-50"
                      aria-label="Decrease"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => bumpHabit(h.id, step)}
                      className="rounded-full bg-ivory-50 border border-olive/35 px-2.5 h-7 text-xs font-semibold text-olive-ink hover:bg-butter-soft active:scale-95 transition"
                    >
                      +{isSteps ? '500' : step}
                    </button>
                    {isSteps && (
                      <button
                        type="button"
                        onClick={() => bumpHabit(h.id, 1000)}
                        className="rounded-full bg-sage-deep text-ivory-50 px-2.5 h-7 text-xs font-semibold hover:brightness-110 active:scale-95 transition"
                      >
                        +1k
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(h)}
                      className="w-7 h-7 rounded-full bg-ivory-50/65 flex items-center justify-center text-ink-soft hover:text-olive-ink hover:bg-ivory-50"
                      aria-label="Edit habit"
                      title="Edit habit"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHabit(h.id)}
                      className="w-7 h-7 rounded-full bg-ivory-50/65 flex items-center justify-center text-ink-soft hover:text-blush-ink hover:bg-ivory-50"
                      aria-label="Delete habit"
                      title="Delete habit"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Interactive visual 750 ml water bottles */}
                {showBottleRow && (
                  <div className="relative z-10 flex items-center gap-2 pt-0.5 flex-wrap">
                    {Array.from({ length: h.target }).map((_, i) => {
                      const filled = i < h.current;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            const nextCount = filled && i === h.current - 1 ? i : i + 1;
                            bumpHabit(h.id, nextCount - h.current);
                          }}
                          title={`Bottle ${i + 1} (${bottleMl} ml)`}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-2xl border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95',
                            filled
                              ? 'bg-sky-deep text-ivory-50 border-sky-ink/25 shadow-sm'
                              : 'bg-ivory-50/85 text-sky-ink border-sky-deep/30 hover:bg-ivory-50'
                          )}
                        >
                          <svg
                            viewBox="0 0 20 28"
                            className="w-3.5 h-4 shrink-0"
                            fill="none"
                            aria-hidden="true"
                          >
                            <rect
                              x="7"
                              y="1.5"
                              width="6"
                              height="3"
                              rx="1"
                              fill="currentColor"
                              opacity={filled ? 1 : 0.65}
                            />
                            <path
                              d="M6 6.5c0-1 .8-1.8 1.8-1.8h4.4c1 0 1.8.8 1.8 1.8v1.2c1.2.6 2 1.9 2 3.3v12.2c0 1.8-1.5 3.3-3.3 3.3H7.3C5.5 26.5 4 25 4 23.2V11c0-1.4.8-2.7 2-3.3V6.5Z"
                              fill={filled ? 'currentColor' : 'transparent'}
                              fillOpacity={filled ? 0.35 : 0}
                              stroke="currentColor"
                              strokeWidth="1.6"
                            />
                            {filled && (
                              <path
                                d="M5.5 14h9v9a1.8 1.8 0 0 1-1.8 1.8H7.3a1.8 1.8 0 0 1-1.8-1.8v-9Z"
                                fill="currentColor"
                              />
                            )}
                          </svg>
                          {bottleMl}ml
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
