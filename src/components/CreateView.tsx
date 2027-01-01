'use client';

import React, { useState } from 'react';
import { Plus, Trash2, MapPin, Edit3, X } from 'lucide-react';
import { useAangan } from '@/lib/store';
import {
  CollabStatus,
  ContentFormat,
  ContentIdea,
  ContentPlatform,
  ContentStatus,
} from '@/lib/types';
import { cn, formatINR } from '@/lib/utils';

const STATUSES: ContentStatus[] = [
  'Idea',
  'Briefed',
  'Scripted',
  'Filmed',
  'Edited',
  'Scheduled',
  'Published',
];

const COLLAB_STATUSES: CollabStatus[] = [
  'To contact',
  'Contacted',
  'Replied',
  'Gifted',
  'Paid',
];

export function CreateView() {
  const {
    state,
    addContent,
    updateContent,
    deleteContent,
    addCollab,
    updateCollab,
    deleteCollab,
  } = useAangan();

  const [tab, setTab] = useState<'ideas' | 'collabs'>('ideas');
  const [editing, setEditing] = useState<ContentIdea | null>(null);

  // Add idea
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [cTitle, setCTitle] = useState('');
  const [cPlatform, setCPlatform] = useState<ContentPlatform>('Instagram');
  const [cPillar, setCPillar] = useState('Life in Gurgaon');
  const [cFormat, setCFormat] = useState<ContentFormat>('Talking head');

  // Add collab
  const [showCollabForm, setShowCollabForm] = useState(false);
  const [biz, setBiz] = useState('');
  const [industry, setIndustry] = useState('Café / Restaurant');
  const [loc, setLoc] = useState('Gurgaon');
  const [contact, setContact] = useState('');
  const [fee, setFee] = useState('');
  const [notes, setNotes] = useState('');

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    addContent({
      title: cTitle.trim(),
      platform: cPlatform,
      pillar: cPillar.trim() || 'Personal Brand',
      format: cFormat,
      status: 'Idea',
      priority: 'Medium',
    });
    setCTitle('');
    setShowIdeaForm(false);
  };

  const handleAddCollab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biz.trim()) return;
    addCollab({
      business: biz.trim(),
      industry,
      location: loc.trim() || 'Gurgaon',
      contact: contact.trim(),
      status: 'To contact',
      collabType: 'Reel',
      fee: Number(fee) || 0,
      notes: notes.trim() || undefined,
    });
    setBiz('');
    setContact('');
    setFee('');
    setNotes('');
    setShowCollabForm(false);
  };

  const paidPipeline = state.collabs
    .filter((c) => c.status === 'Paid')
    .reduce((s, c) => s + c.fee, 0);

  return (
    <div className="space-y-5 animate-float-up">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-peach-ink leading-none">creator studio</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
            Create &amp; <span className="italic text-peach-ink">collaborate.</span>
          </h1>
        </div>
        <button
          onClick={() =>
            tab === 'ideas' ? setShowIdeaForm((v) => !v) : setShowCollabForm((v) => !v)
          }
          className="soft-pill-btn bg-peach-deep text-ivory-50 text-xs shadow-paper"
        >
          <Plus className="w-4 h-4" /> {tab === 'ideas' ? 'Idea' : 'Brand'}
        </button>
      </header>

      <div className="flex gap-2 bg-ivory-50/90 border border-taupe-soft/75 rounded-full p-1 w-fit">
        {(
          [
            { id: 'ideas', label: 'Ideas & scripts' },
            { id: 'collabs', label: 'Brand CRM (Gurgaon)' },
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

      {/* IDEAS */}
      {tab === 'ideas' && (
        <div className="space-y-4">
          {showIdeaForm && (
            <form
              onSubmit={handleAddIdea}
              className="paper-card p-4 space-y-2.5 animate-soft-pop"
            >
              <input
                className="soft-input"
                placeholder="Working title..."
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  className="soft-input"
                  value={cPlatform}
                  onChange={(e) => setCPlatform(e.target.value as ContentPlatform)}
                >
                  <option value="Instagram">Instagram</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
                <select
                  className="soft-input"
                  value={cFormat}
                  onChange={(e) => setCFormat(e.target.value as ContentFormat)}
                >
                  {[
                    'Talking head',
                    'GRWM',
                    'Voiceover',
                    'Vlog',
                    'Carousel',
                    'Text post',
                  ].map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <input
                  className="soft-input"
                  placeholder="Content pillar"
                  value={cPillar}
                  onChange={(e) => setCPillar(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-medium"
              >
                Save idea
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {state.content.map((c) => (
              <article key={c.id} className="paper-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[10px] font-medium',
                        c.platform === 'Instagram'
                          ? 'bg-blush-soft text-blush-ink'
                          : 'bg-sky-paper text-sky-ink'
                      )}
                    >
                      {c.platform}
                    </span>
                    <span className="rounded-full bg-ivory-200 text-ink-soft px-2.5 py-0.5 text-[10px]">
                      {c.format}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditing(c)}
                      className="text-ink-muted hover:text-olive-ink p-1"
                      aria-label="Edit script"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteContent(c.id)}
                      className="text-ink-muted hover:text-blush-ink p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-xl font-semibold text-olive-ink leading-snug">
                    {c.title}
                  </h3>
                  <p className="text-[11px] text-ink-muted mt-0.5">{c.pillar}</p>
                  {c.hook && (
                    <p className="text-xs text-ink-soft mt-2 italic">
                      &ldquo;{c.hook}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-taupe-soft/45">
                  <select
                    className="rounded-full bg-sage-soft border border-sage-deep/25 px-3 py-1 text-[11px] font-medium text-sage-ink focus:outline-none"
                    value={c.status}
                    onChange={(e) =>
                      updateContent(c.id, { status: e.target.value as ContentStatus })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setEditing(c)}
                    className="text-xs font-medium text-sage-ink hover:underline"
                  >
                    Open script
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* BRAND COLLABS CRM */}
      {tab === 'collabs' && (
        <div className="space-y-4">
          <div className="paper-card p-4 flex items-center justify-between bg-sage-soft/55">
            <div>
              <p className="text-[11px] text-ink-muted uppercase tracking-wider">
                Paid collabs logged
              </p>
              <p className="font-serif text-2xl font-semibold text-olive-ink">
                {formatINR(paidPipeline)}
              </p>
            </div>
            <p className="text-xs text-ink-soft">{state.collabs.length} brands tracked</p>
          </div>

          {showCollabForm && (
            <form
              onSubmit={handleAddCollab}
              className="paper-card p-4 space-y-2.5 animate-soft-pop"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  className="soft-input"
                  placeholder="Business / café name"
                  value={biz}
                  onChange={(e) => setBiz(e.target.value)}
                />
                <input
                  className="soft-input"
                  placeholder="Industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  className="soft-input"
                  placeholder="Location"
                  value={loc}
                  onChange={(e) => setLoc(e.target.value)}
                />
                <input
                  className="soft-input"
                  placeholder="@handle or email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
                <input
                  className="soft-input"
                  type="number"
                  placeholder="Fee (₹)"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                />
              </div>
              <input
                className="soft-input"
                placeholder="Outreach notes / deliverables"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <button
                type="submit"
                className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-medium"
              >
                Add brand
              </button>
            </form>
          )}

          <div className="space-y-3">
            {state.collabs.map((c) => (
              <div key={c.id} className="paper-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-olive-ink">
                      {c.business}
                    </h3>
                    <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {c.location} · {c.industry}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteCollab(c.id)}
                    className="text-ink-muted hover:text-blush-ink p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {c.notes && <p className="text-xs text-ink-soft">{c.notes}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-taupe-soft/45">
                  <div className="flex items-center gap-2">
                    <select
                      className="rounded-full bg-butter-soft border border-butter-deep/35 px-3 py-1 text-[11px] font-medium text-butter-ink"
                      value={c.status}
                      onChange={(e) =>
                        updateCollab(c.id, { status: e.target.value as CollabStatus })
                      }
                    >
                      {COLLAB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {c.contact && (
                      <span className="text-[11px] text-ink-muted">{c.contact}</span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-olive-ink">
                    {c.fee > 0 ? formatINR(c.fee) : 'Gifted / TBD'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Script Editor Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-olive-ink/35 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[88vh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] bg-ivory border border-taupe-soft p-5 space-y-3 shadow-paper-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-olive-ink">
                Script &amp; brief
              </h3>
              <button
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-full bg-ivory-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              className="soft-input"
              value={editing.title}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, title: v });
                updateContent(editing.id, { title: v });
              }}
              placeholder="Working title"
            />
            <input
              className="soft-input"
              value={editing.hook || ''}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, hook: v });
                updateContent(editing.id, { hook: v });
              }}
              placeholder="Opening hook"
            />
            <textarea
              className="soft-input min-h-[120px]"
              value={editing.script || ''}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, script: v });
                updateContent(editing.id, { script: v });
              }}
              placeholder="Full script..."
            />
            <textarea
              className="soft-input min-h-[80px]"
              value={editing.shotList || ''}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, shotList: v });
                updateContent(editing.id, { shotList: v });
              }}
              placeholder="Shot list (one per line)"
            />
            <textarea
              className="soft-input min-h-[70px]"
              value={editing.caption || ''}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, caption: v });
                updateContent(editing.id, { caption: v });
              }}
              placeholder="Caption & hashtags"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="soft-input"
                value={editing.scheduledDate || ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setEditing({ ...editing, scheduledDate: v });
                  updateContent(editing.id, { scheduledDate: v });
                }}
              />
              <input
                className="soft-input"
                value={editing.publishedUrl || ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setEditing({ ...editing, publishedUrl: v });
                  updateContent(editing.id, { publishedUrl: v });
                }}
                placeholder="Published link"
              />
            </div>
            <button
              onClick={() => setEditing(null)}
              className="w-full rounded-full bg-olive-ink text-ivory-50 py-2.5 text-sm font-medium"
            >
              Done editing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
