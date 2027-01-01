'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  MapPin,
  Edit3,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { useAangan } from '@/lib/store';
import {
  CollabStatus,
  ContentFormat,
  ContentIdea,
  ContentPlatform,
  ContentStatus,
} from '@/lib/types';
import { cn, formatINR, formatPrettyDate, todayISO } from '@/lib/utils';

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

const FORMATS: ContentFormat[] = [
  'Talking head',
  'GRWM',
  'Voiceover',
  'Vlog',
  'Carousel',
  'Text post',
];

const STATUS_BADGE: Record<ContentStatus, string> = {
  Idea: 'bg-ivory-200 text-ink-soft',
  Briefed: 'bg-butter-soft text-butter-ink',
  Scripted: 'bg-lilac-soft text-lilac-ink',
  Filmed: 'bg-peach-soft text-peach-ink',
  Edited: 'bg-sky-soft text-sky-ink',
  Scheduled: 'bg-sage text-sage-ink',
  Published: 'bg-sage-deep text-ivory-50',
};

export function CreateView() {
  const {
    state,
    addContent,
    updateContent,
    deleteContent,
    addCollab,
    updateCollab,
    deleteCollab,
    showToast,
  } = useAangan();

  const [tab, setTab] = useState<'calendar' | 'ideas' | 'collabs'>('calendar');
  const [editing, setEditing] = useState<ContentIdea | null>(null);

  // Calendar state
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  });
  const [calDate, setCalDate] = useState<string>(() => todayISO());
  const [platformFilter, setPlatformFilter] = useState<'All' | ContentPlatform>('All');

  // Add idea (shared with calendar quick schedule)
  const [showIdeaForm, setShowIdeaForm] = useState(false);
  const [cTitle, setCTitle] = useState('');
  const [cPlatform, setCPlatform] = useState<ContentPlatform>('Instagram');
  const [cPillar, setCPillar] = useState('Life in Gurgaon');
  const [cFormat, setCFormat] = useState<ContentFormat>('Talking head');
  const [cStatus, setCStatus] = useState<ContentStatus>('Scheduled');
  const [cDate, setCDate] = useState<string>(() => todayISO());

  // Add collab
  const [showCollabForm, setShowCollabForm] = useState(false);
  const [biz, setBiz] = useState('');
  const [industry, setIndustry] = useState('Café / Restaurant');
  const [loc, setLoc] = useState('Gurgaon');
  const [contact, setContact] = useState('');
  const [fee, setFee] = useState('');
  const [notes, setNotes] = useState('');

  const handleAddIdea = (e: React.FormEvent, forcedDate?: string) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    addContent({
      title: cTitle.trim(),
      platform: cPlatform,
      pillar: cPillar.trim() || 'Personal Brand',
      format: cFormat,
      status: forcedDate ? cStatus : 'Idea',
      priority: 'Medium',
      scheduledDate: forcedDate !== undefined ? forcedDate : cDate || undefined,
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

  const filteredContent = useMemo(
    () =>
      platformFilter === 'All'
        ? state.content
        : state.content.filter((c) => c.platform === platformFilter),
    [state.content, platformFilter]
  );

  const monthPrefix = `${calMonth.y}-${String(calMonth.m + 1).padStart(2, '0')}`;
  const monthPosts = useMemo(
    () => filteredContent.filter((c) => c.scheduledDate?.startsWith(monthPrefix)),
    [filteredContent, monthPrefix]
  );
  const selectedDayPosts = useMemo(
    () => filteredContent.filter((c) => c.scheduledDate === calDate),
    [filteredContent, calDate]
  );
  const unscheduled = useMemo(
    () => filteredContent.filter((c) => !c.scheduledDate),
    [filteredContent]
  );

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

  const paidPipeline = state.collabs
    .filter((c) => c.status === 'Paid')
    .reduce((s, c) => s + c.fee, 0);

  return (
    <div className="space-y-5 animate-float-up">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-peach-ink leading-none">
            social media planner &amp; studio
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
            Create &amp; <span className="italic text-peach-ink">collaborate.</span>
          </h1>
        </div>
        <button
          onClick={() => {
            if (tab === 'collabs') {
              setShowCollabForm((v) => !v);
            } else {
              setCDate(calDate);
              setShowIdeaForm((v) => !v);
            }
          }}
          className="soft-pill-btn bg-peach-deep text-ivory-50 text-xs shadow-paper shrink-0"
        >
          <Plus className="w-4 h-4" /> {tab === 'collabs' ? 'Brand' : 'Post'}
        </button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 bg-ivory-50/95 border border-taupe-soft/80 rounded-full p-1 w-fit shadow-sm">
          {(
            [
              { id: 'calendar', label: 'Calendar', active: 'bg-peach text-peach-ink' },
              { id: 'ideas', label: 'Ideas & scripts', active: 'bg-lilac text-lilac-ink' },
              { id: 'collabs', label: 'Brand CRM', active: 'bg-butter text-butter-ink' },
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

        {tab !== 'collabs' && (
          <div className="flex gap-1.5">
            {(['All', 'Instagram', 'LinkedIn'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPlatformFilter(p)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold border transition',
                  platformFilter === p
                    ? p === 'Instagram'
                      ? 'bg-blush text-blush-ink border-blush-deep/40'
                      : p === 'LinkedIn'
                        ? 'bg-sky-paper text-sky-ink border-sky-deep/40'
                        : 'bg-olive-ink text-ivory-50 border-olive-ink'
                    : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                )}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Shared quick Add Post form */}
      {showIdeaForm && tab !== 'collabs' && (
        <form
          onSubmit={(e) => handleAddIdea(e)}
          className="paper-card-crisp p-4 space-y-2.5 bg-gradient-to-br from-peach-soft/65 via-ivory-50 to-lilac-soft/45 border-peach-deep/30 animate-soft-pop"
        >
          <p className="font-hand text-xl text-peach-ink leading-none">
            plan a post
          </p>
          <input
            className="soft-input"
            placeholder="What are you posting? (title or hook)"
            value={cTitle}
            onChange={(e) => setCTitle(e.target.value)}
            autoFocus
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="soft-input"
              value={cDate}
              onChange={(e) => setCDate(e.target.value)}
            />
            <select
              className="soft-input"
              value={cStatus}
              onChange={(e) => setCStatus(e.target.value as ContentStatus)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <input
              className="soft-input sm:max-w-xs"
              placeholder="Content pillar (e.g. Life in Gurgaon)"
              value={cPillar}
              onChange={(e) => setCPillar(e.target.value)}
            />
            <button
              type="submit"
              className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-semibold"
            >
              Save to calendar
            </button>
          </div>
        </form>
      )}

      {/* SOCIAL MEDIA CONTENT CALENDAR */}
      {tab === 'calendar' && (
        <div className="space-y-4">
          {/* Month Card */}
          <section className="paper-card-crisp p-4 sm:p-5 space-y-4 bg-gradient-to-br from-ivory-50 via-peach-soft/30 to-lilac-soft/45 border-peach-deep/25">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-olive-ink leading-none">
                  {monthTitle}
                </h2>
                <p className="text-[11px] text-ink-muted mt-1">
                  {monthPosts.length} planned ·{' '}
                  <span className="text-blush-ink font-semibold">
                    {monthPosts.filter((p) => p.platform === 'Instagram').length} IG
                  </span>{' '}
                  ·{' '}
                  <span className="text-sky-ink font-semibold">
                    {monthPosts.filter((p) => p.platform === 'LinkedIn').length} LinkedIn
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const now = new Date();
                    setCalMonth({ y: now.getFullYear(), m: now.getMonth() });
                    setCalDate(todayISO());
                  }}
                  className="rounded-full border border-taupe-soft bg-ivory-50 px-3 py-1 text-[11px] font-semibold text-olive-ink hover:bg-peach-soft"
                >
                  Today
                </button>
                <button
                  onClick={() =>
                    setCalMonth((p) =>
                      p.m === 0 ? { y: p.y - 1, m: 11 } : { y: p.y, m: p.m - 1 }
                    )
                  }
                  className="w-8 h-8 rounded-full border border-taupe-soft bg-ivory-50 flex items-center justify-center hover:bg-peach-soft"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setCalMonth((p) =>
                      p.m === 11 ? { y: p.y + 1, m: 0 } : { y: p.y, m: p.m + 1 }
                    )
                  }
                  className="w-8 h-8 rounded-full border border-taupe-soft bg-ivory-50 flex items-center justify-center hover:bg-peach-soft"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase font-semibold text-ink-muted">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calCells.map((day, i) => {
                if (!day) return <div key={`pad-${i}`} />;
                const iso = `${calMonth.y}-${String(calMonth.m + 1).padStart(
                  2,
                  '0'
                )}-${String(day).padStart(2, '0')}`;
                const dayPosts = filteredContent.filter((c) => c.scheduledDate === iso);
                const isSelected = iso === calDate;
                const isToday = iso === todayISO();

                return (
                  <button
                    key={iso}
                    onClick={() => setCalDate(iso)}
                    className={cn(
                      'min-h-[62px] sm:min-h-[82px] rounded-2xl border p-1.5 flex flex-col items-start justify-start gap-1 text-left transition active:scale-[0.97]',
                      isSelected
                        ? 'bg-ivory-50 border-peach-deep ring-2 ring-peach/60 shadow-sm'
                        : isToday
                          ? 'bg-butter-soft/85 border-butter-deep/40'
                          : 'bg-ivory-50/85 border-taupe-soft/65 hover:border-peach-deep/45 hover:bg-peach-soft/35'
                    )}
                  >
                    <span
                      className={cn(
                        'text-[11px] font-bold leading-none px-1.5 py-0.5 rounded-full',
                        isSelected
                          ? 'bg-peach-deep text-ivory-50'
                          : isToday
                            ? 'bg-butter text-butter-ink'
                            : 'text-ink-soft'
                      )}
                    >
                      {day}
                    </span>

                    {/* Desktop/tablet readable pills */}
                    <div className="hidden sm:flex flex-col gap-0.5 w-full overflow-hidden">
                      {dayPosts.slice(0, 2).map((p) => (
                        <span
                          key={p.id}
                          className={cn(
                            'text-[9px] font-semibold truncate rounded-md px-1.5 py-0.5 w-full',
                            p.platform === 'Instagram'
                              ? 'bg-blush text-blush-ink'
                              : 'bg-sky-paper text-sky-ink'
                          )}
                        >
                          {p.title}
                        </span>
                      ))}
                      {dayPosts.length > 2 && (
                        <span className="text-[9px] font-semibold text-ink-muted pl-1">
                          +{dayPosts.length - 2} more
                        </span>
                      )}
                    </div>

                    {/* Mobile color dots */}
                    <div className="flex sm:hidden flex-wrap gap-1 mt-auto">
                      {dayPosts.map((p) => (
                        <span
                          key={p.id}
                          className={cn(
                            'w-2 h-2 rounded-full',
                            p.platform === 'Instagram' ? 'bg-blush-deep' : 'bg-sky-deep'
                          )}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] text-ink-muted pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blush-deep" /> Instagram
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-deep" /> LinkedIn
              </span>
              <span className="ml-auto text-[11px] italic">
                Tap any date to add or edit posts
              </span>
            </div>
          </section>

          {/* Selected Date Panel */}
          <section className="paper-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-peach-ink flex items-center gap-1">
                  <CalendarIcon className="w-3 h-3" /> Selected day
                </p>
                <h3 className="font-serif text-2xl font-semibold text-olive-ink">
                  {formatPrettyDate(calDate)}
                </h3>
              </div>
              <span className="rounded-full bg-ivory-200 px-3 py-1 text-[11px] font-semibold text-ink-soft">
                {selectedDayPosts.length} post{selectedDayPosts.length === 1 ? '' : 's'}
              </span>
            </div>

            {selectedDayPosts.length === 0 ? (
              <p className="text-xs text-ink-muted py-1">
                Nothing planned on this day yet — schedule something below!
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayPosts.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      'rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2',
                      c.platform === 'Instagram'
                        ? 'bg-blush-soft/65 border-blush-deep/25'
                        : 'bg-sky-soft/75 border-sky-deep/25'
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            c.platform === 'Instagram'
                              ? 'bg-blush text-blush-ink'
                              : 'bg-sky-paper text-sky-ink'
                          )}
                        >
                          {c.platform}
                        </span>
                        <span className="rounded-full bg-ivory-50 px-2 py-0.5 text-[10px] text-ink-soft">
                          {c.format}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            STATUS_BADGE[c.status]
                          )}
                        >
                          {c.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-olive-ink mt-1 truncate">
                        {c.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setEditing(c)}
                        className="rounded-full bg-ivory-50 border border-taupe-soft px-3 py-1 text-[11px] font-semibold text-olive-ink hover:bg-butter-soft"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          updateContent(c.id, { scheduledDate: undefined });
                          showToast('Moved to unscheduled ideas');
                        }}
                        className="text-[11px] text-ink-muted hover:text-olive-ink px-2 py-1"
                        title="Unschedule"
                      >
                        Unpin
                      </button>
                      <button
                        onClick={() => deleteContent(c.id)}
                        className="text-ink-muted hover:text-blush-ink p-1"
                        aria-label="Delete post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick schedule right onto selected date */}
            <form
              onSubmit={(e) => handleAddIdea(e, calDate)}
              className="pt-2 border-t border-taupe-soft/50 space-y-2"
            >
              <p className="text-[11px] font-semibold text-ink-soft">
                + Add a post for {formatPrettyDate(calDate)}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  className="soft-input flex-1 py-2 text-xs"
                  placeholder="What do you want to post?"
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                />
                <select
                  className="soft-input sm:w-32 py-2 text-xs"
                  value={cPlatform}
                  onChange={(e) => setCPlatform(e.target.value as ContentPlatform)}
                >
                  <option value="Instagram">Instagram</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
                <select
                  className="soft-input sm:w-32 py-2 text-xs"
                  value={cFormat}
                  onChange={(e) => setCFormat(e.target.value as ContentFormat)}
                >
                  {FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-2xl bg-peach-deep text-ivory-50 px-4 py-2 text-xs font-semibold shrink-0 hover:brightness-105"
                >
                  Schedule
                </button>
              </div>
            </form>
          </section>

          {/* Unscheduled ideas tray */}
          {unscheduled.length > 0 && (
            <section className="paper-card p-4 space-y-2.5 bg-lilac-soft/45 border-lilac-deep/20">
              <p className="text-xs font-semibold text-lilac-ink">
                Unscheduled ideas ({unscheduled.length}) — tap to drop onto{' '}
                {formatPrettyDate(calDate)}
              </p>
              <div className="flex flex-wrap gap-2">
                {unscheduled.map((idea) => (
                  <button
                    key={idea.id}
                    onClick={() => {
                      updateContent(idea.id, { scheduledDate: calDate });
                      showToast(`Scheduled for ${formatPrettyDate(calDate)}`);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition active:scale-95',
                      idea.platform === 'Instagram'
                        ? 'bg-blush-soft border-blush-deep/30 text-blush-ink hover:bg-blush'
                        : 'bg-sky-soft border-sky-deep/30 text-sky-ink hover:bg-sky-paper'
                    )}
                  >
                    <Plus className="w-3 h-3" /> {idea.title}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* IDEAS & SCRIPTS */}
      {tab === 'ideas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredContent.map((c) => (
            <article key={c.id} className="paper-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[10px] font-semibold',
                      c.platform === 'Instagram'
                        ? 'bg-blush text-blush-ink'
                        : 'bg-sky-paper text-sky-ink'
                    )}
                  >
                    {c.platform}
                  </span>
                  <span className="rounded-full bg-ivory-200 text-ink-soft px-2.5 py-0.5 text-[10px]">
                    {c.format}
                  </span>
                  {c.scheduledDate && (
                    <span className="rounded-full bg-peach-soft text-peach-ink px-2.5 py-0.5 text-[10px] font-medium">
                      {c.scheduledDate}
                    </span>
                  )}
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
                  className="text-xs font-semibold text-peach-ink hover:underline"
                >
                  Open script
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* BRAND COLLABS CRM */}
      {tab === 'collabs' && (
        <div className="space-y-4">
          <div className="paper-card p-4 flex items-center justify-between bg-gradient-to-r from-sage-soft to-butter-soft/75 border-sage-deep/25">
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

      {/* Script & Post Editor Modal */}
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
                Post, script &amp; date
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
            <div className="grid grid-cols-3 gap-2">
              <select
                className="soft-input text-xs py-2"
                value={editing.platform}
                onChange={(e) => {
                  const v = e.target.value as ContentPlatform;
                  setEditing({ ...editing, platform: v });
                  updateContent(editing.id, { platform: v });
                }}
              >
                <option value="Instagram">Instagram</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
              <select
                className="soft-input text-xs py-2"
                value={editing.format}
                onChange={(e) => {
                  const v = e.target.value as ContentFormat;
                  setEditing({ ...editing, format: v });
                  updateContent(editing.id, { format: v });
                }}
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <select
                className="soft-input text-xs py-2"
                value={editing.status}
                onChange={(e) => {
                  const v = e.target.value as ContentStatus;
                  setEditing({ ...editing, status: v });
                  updateContent(editing.id, { status: v });
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="soft-input"
                value={editing.scheduledDate || ''}
                onChange={(e) => {
                  const v = e.target.value || undefined;
                  setEditing({ ...editing, scheduledDate: v });
                  updateContent(editing.id, { scheduledDate: v });
                }}
              />
              <input
                className="soft-input"
                value={editing.pillar}
                onChange={(e) => {
                  const v = e.target.value;
                  setEditing({ ...editing, pillar: v });
                  updateContent(editing.id, { pillar: v });
                }}
                placeholder="Pillar"
              />
            </div>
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
            <input
              className="soft-input"
              value={editing.publishedUrl || ''}
              onChange={(e) => {
                const v = e.target.value;
                setEditing({ ...editing, publishedUrl: v });
                updateContent(editing.id, { publishedUrl: v });
              }}
              placeholder="Published link (optional)"
            />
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
