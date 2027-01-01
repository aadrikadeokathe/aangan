'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { useAangan } from '@/lib/store';
import { FastFoodTag } from '@/lib/types';
import { cn, formatShortDate, getWeekDates, todayISO } from '@/lib/utils';

const TAGS: { id: FastFoodTag; chip: string }[] = [
  { id: 'Fast food', chip: 'bg-blush text-blush-ink border-blush-deep/35' },
  { id: 'Order in', chip: 'bg-peach text-peach-ink border-peach-deep/35' },
  { id: 'Street food', chip: 'bg-butter text-butter-ink border-butter-deep/35' },
  { id: 'Sweets', chip: 'bg-lilac text-lilac-ink border-lilac-deep/35' },
  { id: 'Café', chip: 'bg-sky-paper text-sky-ink border-sky-deep/35' },
];

export function FastFoodTracker() {
  const { state, selectedDate, addFastFood, deleteFastFood, setFastFoodLimit } = useAangan();

  const [label, setLabel] = useState('');
  const [tag, setTag] = useState<FastFoodTag>('Fast food');
  const [showAdd, setShowAdd] = useState(false);

  const logs = useMemo(() => state.fastFoodLogs || [], [state.fastFoodLogs]);
  const weeklyLimit = state.fastFoodWeeklyLimit ?? 2;

  const weekISOs = useMemo(
    () => new Set(getWeekDates(selectedDate).map((d) => d.iso)),
    [selectedDate]
  );

  const weekLogs = useMemo(() => logs.filter((l) => weekISOs.has(l.date)), [logs, weekISOs]);
  const todayLogs = useMemo(
    () => logs.filter((l) => l.date === (selectedDate || todayISO())),
    [logs, selectedDate]
  );

  const pct =
    weeklyLimit > 0 ? Math.min(100, Math.round((weekLogs.length / weeklyLimit) * 100)) : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addFastFood({
      label: label.trim() || tag,
      tag,
      date: selectedDate || todayISO(),
    });
    setLabel('');
    setShowAdd(false);
  };

  return (
    <section className="paper-card p-4 sm:p-5 space-y-3 bg-gradient-to-br from-peach-soft/80 via-ivory-50 to-blush-soft/60 border-peach-deep/25">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-2xl bg-peach border border-peach-deep/30 flex items-center justify-center shrink-0 text-peach-ink shadow-sm">
            <UtensilsCrossed className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-serif text-xl font-semibold text-olive-ink leading-tight">
              Fast food &amp; outside meals
            </h3>
            <p className="text-xs text-ink-soft mt-0.5">
              {weekLogs.length} this week (soft goal: ≤ {weeklyLimit}) · {todayLogs.length} today
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="soft-pill-btn bg-peach border border-peach-deep/40 text-peach-ink text-xs py-1.5 px-3 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Log
        </button>
      </div>

      {/* Gentle awareness progress bar */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full rounded-full bg-ivory-50/90 border border-taupe-soft/75 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background:
                weekLogs.length > weeklyLimit
                  ? 'linear-gradient(90deg, #F2C4BE, #D17064)'
                  : 'linear-gradient(90deg, #F9DC8A, #E79470)',
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-ink-muted">
          <span>
            {weekLogs.length === 0
              ? 'All home-cooked so far this week'
              : weekLogs.length <= weeklyLimit
                ? 'Mindful & balanced — enjoy without guilt.'
                : 'Gentle nudge: maybe a warm home-cooked meal next?'}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <span>Goal:</span>
            <button
              type="button"
              onClick={() => setFastFoodLimit(weeklyLimit - 1)}
              className="w-5 h-5 rounded-full bg-ivory-50 border border-taupe-soft text-[10px] font-bold"
            >
              −
            </button>
            <span className="font-semibold text-olive-ink w-4 text-center">{weeklyLimit}</span>
            <button
              type="button"
              onClick={() => setFastFoodLimit(weeklyLimit + 1)}
              className="w-5 h-5 rounded-full bg-ivory-50 border border-taupe-soft text-[10px] font-bold"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="space-y-2 pt-1 animate-soft-pop">
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTag(t.id)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                  tag === t.id
                    ? `${t.chip} shadow-sm font-semibold`
                    : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                )}
              >
                {t.id}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="soft-input py-2 text-xs"
              placeholder="What did you have? (e.g. momos, pizza, burger)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="rounded-2xl bg-olive-ink text-ivory-50 px-4 text-xs font-medium shrink-0"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {weekLogs.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {weekLogs.slice(0, 6).map((item) => {
            const meta = TAGS.find((t) => t.id === item.tag) || TAGS[0];
            return (
              <span
                key={item.id}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border pl-2.5 pr-1.5 py-1 text-[11px] font-medium',
                  meta.chip
                )}
              >
                <span>
                  {item.label} <span className="opacity-70">· {formatShortDate(item.date)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => deleteFastFood(item.id)}
                  className="hover:opacity-100 opacity-60"
                  aria-label="Remove"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
