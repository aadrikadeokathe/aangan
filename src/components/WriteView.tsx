'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Flame, Lock, Sparkles, Trash2, Search, Wind } from 'lucide-react';
import { useAangan } from '@/lib/store';
import { JournalSection } from '@/lib/types';
import {
  cn,
  formatShortDate,
  JOURNAL_PROMPTS,
  RANT_TAGS,
  todayISO,
} from '@/lib/utils';
import { RantScribble, ReflectBubbles } from './Doodles';

const JOURNAL_SECTIONS: JournalSection[] = [
  'Daily journal',
  'Gratitude',
  "What I'm feeling",
  'Things I want to remember',
  'Letters I never sent',
  'Memories of Dad',
  'Dreams & future plans',
];

function WriteViewInner() {
  const searchParams = useSearchParams();
  const {
    state,
    addJournal,
    deleteJournal,
    addRant,
    deleteRant,
    addReflection,
    deleteReflection,
    showToast,
  } = useAangan();

  const initialTab =
    searchParams.get('tab') === 'rant'
      ? 'rant'
      : searchParams.get('tab') === 'reflections'
        ? 'reflections'
        : 'journal';

  const [tab, setTab] = useState<'journal' | 'rant' | 'reflections'>(initialTab);

  useEffect(() => {
    const qp = searchParams.get('tab');
    if (qp === 'rant' || qp === 'journal' || qp === 'reflections') setTab(qp);
  }, [searchParams]);

  // Rant state
  const [rantText, setRantText] = useState('');
  const [rantTags, setRantTags] = useState<string[]>(['Just venting']);
  const [burning, setBurning] = useState(false);

  // Journal state
  const [jSection, setJSection] = useState<JournalSection>('Daily journal');
  const [jFilter, setJFilter] = useState<JournalSection | 'All'>('All');
  const [jQuery, setJQuery] = useState('');
  const [jTitle, setJTitle] = useState('');
  const [jBody, setJBody] = useState('');
  const [jPrompt, setJPrompt] = useState(JOURNAL_PROMPTS[0]);

  // Reflection state
  const [rType, setRType] = useState<'weekly' | 'monthly'>('weekly');
  const [rLabel, setRLabel] = useState(() => `Week of ${formatShortDate(todayISO())}`);
  const [rAcc, setRAcc] = useState('');
  const [rAvoid, setRAvoid] = useState('');
  const [rEnjoy, setREnjoy] = useState('');
  const [rLearn, setRLearn] = useState('');
  const [rNext, setRNext] = useState('');

  const handleToggleRantTag = (tag: string) => {
    setRantTags((p) => (p.includes(tag) ? p.filter((x) => x !== tag) : [...p, tag]));
  };

  const handleSaveRant = () => {
    if (!rantText.trim()) return;
    addRant({
      body: rantText.trim(),
      tags: rantTags,
      released: false,
      date: todayISO(),
    });
    setRantText('');
  };

  const handleBurnRant = () => {
    if (!rantText.trim()) return;
    setBurning(true);
    setTimeout(() => {
      setRantText('');
      setBurning(false);
      showToast('Let it go. Lighter now.');
    }, 850);
  };

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jBody.trim() && !jTitle.trim()) return;
    addJournal({
      title: jTitle.trim() || jSection,
      body: jBody.trim(),
      section: jSection,
      prompt: jPrompt,
      date: todayISO(),
    });
    setJTitle('');
    setJBody('');
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rAcc.trim() && !rLearn.trim() && !rEnjoy.trim()) return;
    addReflection({
      weekLabel: rLabel.trim() || 'Reflection',
      type: rType,
      accomplished: rAcc.trim(),
      avoided: rAvoid.trim(),
      enjoyed: rEnjoy.trim(),
      learned: rLearn.trim(),
      nextAttention: rNext.trim(),
    });
    setRAcc('');
    setRAvoid('');
    setREnjoy('');
    setRLearn('');
    setRNext('');
  };

  const filteredJournal = state.journal.filter((j) => {
    const okSec = jFilter === 'All' || j.section === jFilter;
    const q = jQuery.trim().toLowerCase();
    const okQ =
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.body.toLowerCase().includes(q) ||
      j.section.toLowerCase().includes(q);
    return okSec && okQ;
  });

  return (
    <div className="space-y-5 animate-float-up">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-blush-ink leading-none flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> completely private
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
            Write, <span className="italic text-blush-ink">rant</span> &amp; reflect.
          </h1>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 bg-ivory-50/90 border border-taupe-soft/75 rounded-full p-1 w-fit">
        {(
          [
            { id: 'journal', label: 'Journal' },
            { id: 'rant', label: 'Rant space' },
            { id: 'reflections', label: 'Reflections' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-medium transition',
              tab === t.id
                ? 'bg-olive-ink text-ivory-50 shadow-sm'
                : 'text-ink-soft hover:text-olive-ink'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* RANT SPACE (Screenshot 3 inspired) */}
      {tab === 'rant' && (
        <div className="space-y-5">
          <section className="paper-card-crisp p-5 bg-gradient-to-br from-blush via-blush-soft to-peach-soft border-blush-deep/35 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-hand text-xl text-blush-ink leading-none">
                  no filter needed
                </p>
                <h2 className="font-serif text-3xl font-semibold text-olive-ink mt-1">
                  Say whatever&apos;s on your mind.
                </h2>
                <p className="text-xs text-ink-soft mt-1">
                  Vent messy, loud, or honest. Burn it to let it go — or tuck it away privately.
                </p>
              </div>
              <RantScribble className="w-24 h-16 shrink-0 hidden sm:block" />
            </div>

            <div className={cn(burning && 'animate-burn-fade')}>
              <textarea
                value={rantText}
                onChange={(e) => setRantText(e.target.value)}
                placeholder="Start typing everything that is bothering you right now..."
                className="w-full min-h-[190px] rounded-3xl border border-blush-deep/40 bg-ivory-50/90 p-4 text-sm text-ink leading-relaxed placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-blush resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {RANT_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleRantTag(tag)}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-medium border transition',
                    rantTags.includes(tag)
                      ? 'bg-blush border-blush-deep/50 text-blush-ink'
                      : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleBurnRant}
                disabled={!rantText.trim() || burning}
                className="soft-pill-btn flex-1 bg-blush border border-blush-deep/50 text-blush-ink disabled:opacity-50"
              >
                <Wind className="w-4 h-4" />
                Let it go (dissolve)
              </button>
              <button
                type="button"
                onClick={handleSaveRant}
                disabled={!rantText.trim() || burning}
                className="soft-pill-btn flex-1 bg-olive-ink text-ivory-50 disabled:opacity-50"
              >
                <Flame className="w-4 h-4" />
                Save privately
              </button>
            </div>
          </section>

          {state.rants.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="font-serif text-xl font-semibold text-olive-ink">
                Saved rants ({state.rants.length})
              </h3>
              {state.rants.map((r) => (
                <article
                  key={r.id}
                  className="paper-card p-4 space-y-2 bg-ivory-50/95"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] text-ink-muted">
                        {formatShortDate(r.date)}
                      </span>
                      {r.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-blush-soft text-blush-ink px-2 py-0.5 text-[10px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => deleteRant(r.id)}
                      className="text-ink-muted hover:text-blush-ink p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                    {r.body}
                  </p>
                </article>
              ))}
            </section>
          )}
        </div>
      )}

      {/* JOURNAL */}
      {tab === 'journal' && (
        <div className="space-y-5">
          <form onSubmit={handleSaveJournal} className="paper-card-crisp p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-hand text-lg text-sage-ink leading-none">
                  gentle prompt
                </p>
                <p className="text-sm text-ink-soft mt-1">{jPrompt}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const idx = JOURNAL_PROMPTS.indexOf(jPrompt);
                  setJPrompt(JOURNAL_PROMPTS[(idx + 1) % JOURNAL_PROMPTS.length]);
                }}
                className="rounded-full bg-ivory-200 px-3 py-1 text-[11px] text-ink-soft shrink-0 hover:bg-taupe-soft transition"
              >
                New prompt
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                className="soft-input"
                value={jSection}
                onChange={(e) => setJSection(e.target.value as JournalSection)}
              >
                {JOURNAL_SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                className="soft-input"
                placeholder="Title of this entry"
                value={jTitle}
                onChange={(e) => setJTitle(e.target.value)}
              />
            </div>

            <textarea
              value={jBody}
              onChange={(e) => setJBody(e.target.value)}
              placeholder="Write as softly or honestly as you like. Nobody sees this but you."
              className="w-full min-h-[160px] rounded-3xl border border-taupe-soft bg-ivory-50 p-4 text-sm text-ink leading-relaxed placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-sage resize-none"
            />

            <button
              type="submit"
              className="soft-pill-btn bg-olive-ink text-ivory-50 w-full sm:w-auto px-6"
            >
              Save privately
            </button>
          </form>

          {/* Search & filter */}
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                className="soft-input pl-10"
                placeholder="Search memories, letters, notes..."
                value={jQuery}
                onChange={(e) => setJQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(['All', ...JOURNAL_SECTIONS] as const).map((sec) => (
                <button
                  key={sec}
                  onClick={() => setJFilter(sec)}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] whitespace-nowrap border transition',
                    jFilter === sec
                      ? 'bg-sage border-sage-deep/40 text-sage-ink font-medium'
                      : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                  )}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredJournal.length === 0 ? (
              <p className="text-xs text-ink-muted py-6 text-center">
                No matching entries yet.
              </p>
            ) : (
              filteredJournal.map((j) => (
                <article key={j.id} className="paper-card p-4 sm:p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-sage-soft text-sage-ink px-2.5 py-0.5 text-[10px] font-medium">
                        {j.section}
                      </span>
                      <h3 className="font-serif text-xl font-semibold text-olive-ink mt-1">
                        {j.title}
                      </h3>
                      <p className="text-[11px] text-ink-muted">
                        {formatShortDate(j.date)}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteJournal(j.id)}
                      className="text-ink-muted hover:text-blush-ink p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                    {j.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* REFLECTIONS (Weekly & Monthly — no life score!) */}
      {tab === 'reflections' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveReflection}
            className="paper-card-crisp p-5 space-y-3 bg-gradient-to-br from-sage-soft via-butter-soft/45 to-lilac-soft/65 border-sage-deep/30"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-hand text-xl text-sage-ink leading-none">
                  5–10 quiet minutes
                </p>
                <h2 className="font-serif text-2xl font-semibold text-olive-ink">
                  Looking back without obsessing
                </h2>
                <p className="text-xs text-ink-soft">
                  No life score, no grades — just gentle noticing.
                </p>
              </div>
              <ReflectBubbles className="w-20 h-14 shrink-0 hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex gap-1.5">
                {(['weekly', 'monthly'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRType(t)}
                    className={cn(
                      'flex-1 rounded-2xl py-2 text-xs font-medium capitalize border',
                      rType === t
                        ? 'bg-olive-ink text-ivory-50 border-olive-ink'
                        : 'bg-ivory-50 border-taupe-soft text-ink-soft'
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                className="soft-input"
                value={rLabel}
                onChange={(e) => setRLabel(e.target.value)}
                placeholder="Label (e.g. Week of Jan 1)"
              />
            </div>

            {[
              { label: 'What did I accomplish?', v: rAcc, set: setRAcc },
              { label: 'What did I avoid?', v: rAvoid, set: setRAvoid },
              { label: 'What did I genuinely enjoy?', v: rEnjoy, set: setREnjoy },
              { label: 'What did I learn?', v: rLearn, set: setRLearn },
              { label: 'What needs gentle attention next?', v: rNext, set: setRNext },
            ].map((field) => (
              <div key={field.label} className="space-y-1">
                <label className="text-xs font-medium text-olive-dark">
                  {field.label}
                </label>
                <textarea
                  className="soft-input min-h-[64px] resize-none"
                  value={field.v}
                  onChange={(e) => field.set(e.target.value)}
                />
              </div>
            ))}

            <button
              type="submit"
              className="soft-pill-btn bg-olive-ink text-ivory-50 px-6"
            >
              <Sparkles className="w-3.5 h-3.5" /> Save reflection
            </button>
          </form>

          {state.reflections.map((ref) => (
            <article key={ref.id} className="paper-card p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-sage-ink font-semibold">
                    {ref.type} reflection
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-olive-ink">
                    {ref.weekLabel}
                  </h3>
                </div>
                <button
                  onClick={() => deleteReflection(ref.id)}
                  className="text-ink-muted hover:text-blush-ink p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {ref.accomplished && (
                <p className="text-xs text-ink">
                  <strong className="text-olive-ink">Accomplished:</strong>{' '}
                  {ref.accomplished}
                </p>
              )}
              {ref.avoided && (
                <p className="text-xs text-ink">
                  <strong className="text-olive-ink">Avoided:</strong> {ref.avoided}
                </p>
              )}
              {ref.enjoyed && (
                <p className="text-xs text-ink">
                  <strong className="text-olive-ink">Enjoyed:</strong> {ref.enjoyed}
                </p>
              )}
              {ref.learned && (
                <p className="text-xs text-ink">
                  <strong className="text-olive-ink">Learned:</strong> {ref.learned}
                </p>
              )}
              {ref.nextAttention && (
                <p className="text-xs text-ink">
                  <strong className="text-olive-ink">Next attention:</strong>{' '}
                  {ref.nextAttention}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function WriteView() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-ink-muted">Opening notebook...</div>}>
      <WriteViewInner />
    </Suspense>
  );
}
