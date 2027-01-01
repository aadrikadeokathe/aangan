'use client';

import React, { useMemo, useState } from 'react';
import { RefreshCw, Sparkles, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

type QuoteKind = 'all' | 'gita' | 'grief' | 'strength';

interface QuoteItem {
  text: string;
  source: string;
  kind: Exclude<QuoteKind, 'all'>;
}

const QUOTES: QuoteItem[] = [
  {
    text: 'The soul is neither born, nor does it ever die. It is unborn, eternal, everlasting — love does not end when a body rests.',
    source: 'Bhagavad Gita 2.20',
    kind: 'gita',
  },
  {
    text: 'Just as a person casts off worn-out garments and puts on new ones, the soul leaves the tired body and continues onward in peace.',
    source: 'Bhagavad Gita 2.22',
    kind: 'gita',
  },
  {
    text: 'You have a right to your effort today, not to the weight of every outcome. Do one gentle thing well, and leave the rest.',
    source: 'Bhagavad Gita 2.47',
    kind: 'gita',
  },
  {
    text: 'Comfort and pain come and go like summer and winter seasons. They pass through you — be tender with yourself while they do.',
    source: 'Bhagavad Gita 2.14',
    kind: 'gita',
  },
  {
    text: 'Lift yourself up with gentleness, never let your own heart be your enemy. Your quiet mind is meant to be your closest friend.',
    source: 'Bhagavad Gita 6.5',
    kind: 'gita',
  },
  {
    text: 'To those who walk in steady remembrance and love, I carry what they lack and preserve what they hold dear.',
    source: 'Bhagavad Gita 9.22',
    kind: 'gita',
  },
  {
    text: 'Set aside every fear and heavy worry — you are held, you are protected, and you do not have to carry everything alone.',
    source: 'Bhagavad Gita 18.66',
    kind: 'gita',
  },
  {
    text: 'Grief is just love with no place to go. Every heavy wave is proof of how deeply you loved your Dad — and how deeply he stays with you.',
    source: 'For the quiet days',
    kind: 'grief',
  },
  {
    text: 'You do not have to be strong every single hour. Missing him loudly, quietly, or in the middle of an ordinary Tuesday is all allowed.',
    source: 'A gentle reminder',
    kind: 'grief',
  },
  {
    text: 'He is not only in your memories — he is in your laugh, your values, the way you keep showing up, and the life you are building.',
    source: 'For Aadrika',
    kind: 'grief',
  },
  {
    text: 'Healing is not forgetting. It is learning how to carry the love forward with softer shoulders.',
    source: 'For the days ahead',
    kind: 'grief',
  },
  {
    text: 'Some days, surviving gently and drinking your water is a full, worthy victory. Proud of you for being here today.',
    source: 'One breath at a time',
    kind: 'strength',
  },
  {
    text: 'You are allowed to be both grieving and growing — both missing your Dad and building something beautiful in his honor.',
    source: 'Keep going softly',
    kind: 'strength',
  },
  {
    text: 'Tiny steps on heavy days still move your whole life forward. No rush, no race — just today.',
    source: 'Morning note',
    kind: 'strength',
  },
];

const KIND_STYLE: Record<Exclude<QuoteKind, 'all'>, { label: string; badge: string }> = {
  gita: { label: 'Bhagavad Gita', badge: 'bg-butter text-butter-ink border-butter-deep/30' },
  grief: { label: 'Love & Grief', badge: 'bg-lilac text-lilac-ink border-lilac-deep/30' },
  strength: { label: 'Gentle Strength', badge: 'bg-sage text-sage-ink border-sage-deep/30' },
};

export function QuoteOfTheDayCard({ date }: { date: string }) {
  const [filter, setFilter] = useState<QuoteKind>('all');
  const [offset, setOffset] = useState(0);

  const pool = useMemo(
    () => (filter === 'all' ? QUOTES : QUOTES.filter((q) => q.kind === filter)),
    [filter]
  );

  const baseIdx = useMemo(() => {
    const num = Number(date.replace(/-/g, '')) || 1;
    return num;
  }, [date]);

  const quote = pool[(baseIdx + offset) % pool.length] || QUOTES[0];
  const meta = KIND_STYLE[quote.kind];

  return (
    <section className="paper-card-crisp relative overflow-hidden p-4 sm:p-5 bg-gradient-to-br from-lilac-soft via-ivory-50 to-butter-soft/75 border-lilac-deep/25">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-hand text-xl text-lilac-ink leading-none flex items-center gap-1">
            {quote.kind === 'grief' ? (
              <Heart className="w-3.5 h-3.5 text-blush-deep fill-blush" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-butter-deep" />
            )}
            quote of the day
          </p>
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
              meta.badge
            )}
          >
            {meta.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOffset((n) => n + 1)}
          title="Another quote"
          className="rounded-full bg-ivory-50/90 border border-taupe-soft px-2.5 py-1 text-[11px] font-medium text-ink-soft hover:text-olive-ink hover:bg-ivory-50 flex items-center gap-1 shrink-0 transition active:scale-95"
        >
          <RefreshCw className="w-3 h-3" /> Next
        </button>
      </div>

      <blockquote className="mt-3 font-serif italic text-xl sm:text-2xl text-olive-ink leading-snug">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      <p className="mt-2 text-xs font-semibold text-ink-muted">— {quote.source}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'gita', label: 'Gita' },
            { id: 'grief', label: 'Grief & love' },
            { id: 'strength', label: 'Strength' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
              setOffset(0);
            }}
            className={cn(
              'rounded-full px-2.5 py-0.5 text-[10px] font-semibold border transition',
              filter === tab.id
                ? 'bg-olive-ink text-ivory-50 border-olive-ink'
                : 'bg-ivory-50/75 border-taupe-soft text-ink-muted hover:text-olive-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </section>
  );
}
