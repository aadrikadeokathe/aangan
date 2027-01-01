'use client';

import React, { useState } from 'react';
import { Check, ExternalLink, Plus, Trash2, Pencil, Flower2, X } from 'lucide-react';
import { useAangan } from '@/lib/store';
import { Ritual, RitualCategory } from '@/lib/types';
import { cn, todayISO } from '@/lib/utils';

const CATEGORIES: RitualCategory[] = [
  'Morning rituals',
  'Mantras & listening',
  'Prayer & devotion',
  'Evening rituals',
  'Personal habits',
  'Weekly practices',
];

const CAT_META: Record<RitualCategory, { pill: string; tint: string; check: string }> = {
  'Morning rituals': {
    pill: 'bg-butter text-butter-ink border-butter-deep/30',
    tint: 'from-ivory-50 to-butter-soft/65 border-butter-deep/25',
    check: 'bg-butter-deep border-butter-deep',
  },
  'Mantras & listening': {
    pill: 'bg-lilac text-lilac-ink border-lilac-deep/30',
    tint: 'from-ivory-50 to-lilac-soft/75 border-lilac-deep/25',
    check: 'bg-lilac-deep border-lilac-deep',
  },
  'Prayer & devotion': {
    pill: 'bg-peach text-peach-ink border-peach-deep/30',
    tint: 'from-ivory-50 to-peach-soft/75 border-peach-deep/25',
    check: 'bg-peach-deep border-peach-deep',
  },
  'Evening rituals': {
    pill: 'bg-sky-paper text-sky-ink border-sky-deep/30',
    tint: 'from-ivory-50 to-sky-soft/75 border-sky-deep/25',
    check: 'bg-sky-deep border-sky-deep',
  },
  'Personal habits': {
    pill: 'bg-blush text-blush-ink border-blush-deep/30',
    tint: 'from-ivory-50 to-blush-soft/75 border-blush-deep/25',
    check: 'bg-blush-deep border-blush-deep',
  },
  'Weekly practices': {
    pill: 'bg-sage text-sage-ink border-sage-deep/30',
    tint: 'from-ivory-50 to-sage-soft/75 border-sage-deep/25',
    check: 'bg-sage-deep border-sage-deep',
  },
};

export function RitualsView() {
  const { state, addRitual, updateRitual, toggleRitual, deleteRitual } = useAangan();
  const today = todayISO();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<RitualCategory>('Morning rituals');
  const [freq, setFreq] = useState<'Daily' | 'Weekly' | 'As felt'>('Daily');
  const [duration, setDuration] = useState('10 min');
  const [time, setTime] = useState('');
  const [link, setLink] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDesc('');
    setCategory('Morning rituals');
    setFreq('Daily');
    setDuration('10 min');
    setTime('');
    setLink('');
  };

  const openEdit = (r: Ritual) => {
    setEditingId(r.id);
    setName(r.name);
    setDesc(r.description);
    setCategory(r.category);
    setFreq(r.frequency);
    setDuration(r.duration);
    setTime(r.preferredTime || '');
    setLink(r.link || '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: desc.trim(),
      category,
      frequency: freq,
      duration: duration.trim() || '5 min',
      preferredTime: time.trim() || undefined,
      link: link.trim() || undefined,
    };
    if (editingId) {
      updateRitual(editingId, payload);
    } else {
      addRitual(payload);
    }
    resetForm();
    setShowForm(false);
  };

  return (
    <div className="space-y-5 animate-float-up">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-lilac-ink leading-none flex items-center gap-1">
            <Flower2 className="w-4 h-4" /> faith is not a competition
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
            Rituals &amp; <span className="italic text-lilac-ink">mantras.</span>
          </h1>
          <p className="text-xs text-ink-soft mt-1">
            No missed-day guilt, no broken streaks. Return whenever your heart asks.
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm && !editingId) {
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="soft-pill-btn bg-lilac border border-lilac-deep/35 text-lilac-ink text-xs shrink-0 hover:bg-lilac-soft"
        >
          <Plus className="w-4 h-4" /> Add ritual
        </button>
      </header>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="paper-card-crisp p-4 space-y-2.5 bg-gradient-to-br from-ivory-50 via-lilac-soft/45 to-peach-soft/35 animate-soft-pop"
        >
          <div className="flex items-center justify-between">
            <p className="font-hand text-xl text-lilac-ink leading-none">
              {editingId ? 'edit ritual' : 'add your own ritual or mantra'}
            </p>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="w-7 h-7 rounded-full bg-ivory-200 flex items-center justify-center text-ink-soft"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <input
            className="soft-input"
            placeholder="Ritual or mantra name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <textarea
            className="soft-input min-h-[68px] resize-none"
            placeholder="Description or astrologer note"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              className="soft-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as RitualCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              className="soft-input"
              value={freq}
              onChange={(e) => setFreq(e.target.value as 'Daily' | 'Weekly' | 'As felt')}
            >
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="As felt">As felt</option>
            </select>
            <input
              className="soft-input"
              placeholder="Duration (e.g. 10 min)"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              className="soft-input"
              placeholder="Preferred time (e.g. 08:00 AM)"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <input
              className="soft-input"
              placeholder="Optional YouTube / audio link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-medium"
          >
            {editingId ? 'Update ritual' : 'Save ritual'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {CATEGORIES.map((cat) => {
          const items = state.rituals.filter((r) => r.category === cat);
          if (items.length === 0) return null;
          const meta = CAT_META[cat];
          return (
            <section key={cat} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className={cn('rounded-full border px-3 py-0.5 text-xs font-semibold', meta.pill)}>
                  {cat}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((r) => {
                  const doneToday = r.completedDates.includes(today);
                  return (
                    <div
                      key={r.id}
                      className={cn(
                        'paper-card p-4 flex flex-col justify-between gap-3 transition bg-gradient-to-br',
                        meta.tint,
                        doneToday && 'ring-2 ring-sage-deep/30'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          onClick={() => toggleRitual(r.id, today)}
                          className="flex items-start gap-3 text-left flex-1"
                        >
                          <span
                            className={cn(
                              'mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition',
                              doneToday
                                ? `${meta.check} text-ivory-50 animate-check-pop`
                                : 'border-taupe bg-ivory-50'
                            )}
                          >
                            {doneToday && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                          </span>
                          <div>
                            <p
                              className={cn(
                                'text-sm font-semibold text-olive-ink',
                                doneToday && 'opacity-75'
                              )}
                            >
                              {r.name}
                            </p>
                            {r.description && (
                              <p className="text-xs text-ink-soft mt-0.5 leading-relaxed">
                                {r.description}
                              </p>
                            )}
                          </div>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={() => openEdit(r)}
                            className="text-ink-muted hover:text-olive-ink p-1"
                            aria-label="Edit ritual"
                            title="Edit ritual"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteRitual(r.id)}
                            className="text-ink-muted hover:text-blush-ink p-1"
                            aria-label="Delete ritual"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-taupe-soft/50 text-[11px] text-ink-soft">
                        <span>
                          {r.frequency} · {r.duration}
                          {r.preferredTime ? ` · ${r.preferredTime}` : ''}
                        </span>
                        {r.link && (
                          <a
                            href={r.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-butter text-butter-ink px-2.5 py-0.5 font-semibold border border-butter-deep/25"
                          >
                            Listen <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
