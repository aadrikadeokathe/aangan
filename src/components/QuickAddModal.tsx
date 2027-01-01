'use client';

import React, { useState } from 'react';
import {
  X,
  CheckSquare,
  Heart,
  Flower2,
  Clock,
  IndianRupee,
  Flame,
  BookOpen,
  Clapperboard,
  Check,
} from 'lucide-react';
import { QuickAddTab, useAangan } from '@/lib/store';
import {
  ContentFormat,
  ContentPlatform,
  ExpenseCategory,
  HabitItem,
  JournalSection,
  RitualCategory,
  TimeOfDay,
  TimelineBlock,
} from '@/lib/types';
import { cn, RANT_TAGS, todayISO } from '@/lib/utils';
import { HABIT_COLORS, HABIT_ICON_OPTIONS } from './HabitSection';

const TABS: {
  id: QuickAddTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: string;
}[] = [
  { id: 'task', label: 'Task', icon: CheckSquare, active: 'bg-sky-paper text-sky-ink border-sky-deep/40' },
  { id: 'habit', label: 'Habit', icon: Heart, active: 'bg-peach text-peach-ink border-peach-deep/40' },
  { id: 'ritual', label: 'Ritual', icon: Flower2, active: 'bg-lilac text-lilac-ink border-lilac-deep/40' },
  { id: 'block', label: 'Block', icon: Clock, active: 'bg-butter text-butter-ink border-butter-deep/40' },
  { id: 'expense', label: 'Money', icon: IndianRupee, active: 'bg-sage text-sage-ink border-sage-deep/40' },
  { id: 'rant', label: 'Rant', icon: Flame, active: 'bg-blush text-blush-ink border-blush-deep/40' },
  { id: 'journal', label: 'Journal', icon: BookOpen, active: 'bg-sage text-sage-ink border-sage-deep/40' },
  { id: 'content', label: 'Idea', icon: Clapperboard, active: 'bg-lilac text-lilac-ink border-lilac-deep/40' },
];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Cafés',
  'Travel & Metro',
  'Skincare & Wellness',
  'Shopping',
  'Rent & Home',
  'Subscriptions',
  'Hive & Tools',
  'Content & Shoot',
  'Salary',
  'Brand Collab',
  'Other',
];

const RITUAL_CATEGORIES: RitualCategory[] = [
  'Morning rituals',
  'Mantras & listening',
  'Prayer & devotion',
  'Evening rituals',
  'Personal habits',
  'Weekly practices',
];

const TASK_TAGS: NonNullable<import('@/lib/types').Task['tag']>[] = [
  'Personal',
  'Wellness',
  'Home',
  'Create',
  'Hive',
  'Work',
];

export function QuickAddModal() {
  const {
    quickAddOpen,
    quickAddTab,
    openQuickAdd,
    closeQuickAdd,
    selectedDate,
    addTask,
    addHabit,
    addRitual,
    addTimelineBlock,
    addTransaction,
    addRant,
    addJournal,
    addContent,
  } = useAangan();

  // Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskBucket, setTaskBucket] = useState<TimeOfDay>('daytime');
  const [taskTag, setTaskTag] = useState<import('@/lib/types').Task['tag']>('Personal');
  const [taskPriority, setTaskPriority] = useState(false);

  // Habit state
  const [hTitle, setHTitle] = useState('');
  const [hSub, setHSub] = useState('');
  const [hTarget, setHTarget] = useState('3');
  const [hUnit, setHUnit] = useState('times');
  const [hIcon, setHIcon] = useState<HabitItem['icon']>('heart');
  const [hColor, setHColor] = useState<HabitItem['color']>('peach');

  // Ritual state
  const [rName, setRName] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rCat, setRCat] = useState<RitualCategory>('Morning rituals');
  const [rFreq, setRFreq] = useState<'Daily' | 'Weekly' | 'As felt'>('Daily');
  const [rDur, setRDur] = useState('10 min');

  // Timeline block state
  const [bTitle, setBTitle] = useState('');
  const [bStart, setBStart] = useState('09:00');
  const [bEnd, setBEnd] = useState('10:00');
  const [bColor, setBColor] = useState<TimelineBlock['color']>('butter');

  // Money state
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txCat, setTxCat] = useState<ExpenseCategory>('Food & Cafés');

  // Rant state
  const [rantBody, setRantBody] = useState('');
  const [rantTags, setRantTags] = useState<string[]>(['Just venting']);

  // Journal state
  const [jTitle, setJTitle] = useState('');
  const [jBody, setJBody] = useState('');
  const [jSection, setJSection] = useState<JournalSection>('Daily journal');

  // Content state
  const [cTitle, setCTitle] = useState('');
  const [cPlatform, setCPlatform] = useState<ContentPlatform>('Instagram');
  const [cFormat, setCFormat] = useState<ContentFormat>('Talking head');

  if (!quickAddOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickAddTab === 'task' && taskTitle.trim()) {
      addTask({
        title: taskTitle.trim(),
        done: false,
        priority: taskPriority,
        date: selectedDate || todayISO(),
        bucket: taskBucket,
        tag: taskTag,
      });
      setTaskTitle('');
      setTaskPriority(false);
      closeQuickAdd();
    } else if (quickAddTab === 'habit' && hTitle.trim()) {
      addHabit({
        title: hTitle.trim(),
        subtitle: hSub.trim() || undefined,
        target: Math.max(1, Number(hTarget) || 1),
        unit: hUnit.trim() || 'times',
        icon: hIcon,
        color: hColor,
      });
      setHTitle('');
      setHSub('');
      closeQuickAdd();
    } else if (quickAddTab === 'ritual' && rName.trim()) {
      addRitual({
        name: rName.trim(),
        description: rDesc.trim(),
        category: rCat,
        frequency: rFreq,
        duration: rDur.trim() || '5 min',
      });
      setRName('');
      setRDesc('');
      closeQuickAdd();
    } else if (quickAddTab === 'block' && bTitle.trim()) {
      addTimelineBlock({
        date: selectedDate || todayISO(),
        startTime: bStart,
        endTime: bEnd,
        title: bTitle.trim(),
        done: false,
        icon: 'sparkles',
        color: bColor,
      });
      setBTitle('');
      closeQuickAdd();
    } else if (quickAddTab === 'expense' && txTitle.trim() && Number(txAmount) > 0) {
      addTransaction({
        title: txTitle.trim(),
        amount: Number(txAmount),
        type: txType,
        category: txCat,
        date: todayISO(),
      });
      setTxTitle('');
      setTxAmount('');
      closeQuickAdd();
    } else if (quickAddTab === 'rant' && rantBody.trim()) {
      addRant({
        body: rantBody.trim(),
        tags: rantTags,
        released: false,
        date: todayISO(),
      });
      setRantBody('');
      closeQuickAdd();
    } else if (quickAddTab === 'journal' && (jTitle.trim() || jBody.trim())) {
      addJournal({
        title: jTitle.trim() || 'Quiet note',
        body: jBody.trim(),
        section: jSection,
        date: todayISO(),
      });
      setJTitle('');
      setJBody('');
      closeQuickAdd();
    } else if (quickAddTab === 'content' && cTitle.trim()) {
      addContent({
        title: cTitle.trim(),
        platform: cPlatform,
        pillar: 'Personal Brand',
        format: cFormat,
        status: 'Idea',
        priority: 'Medium',
      });
      setCTitle('');
      closeQuickAdd();
    }
  };

  const toggleRantTag = (tag: string) => {
    setRantTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-olive-ink/40 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={closeQuickAdd}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem] bg-ivory border border-taupe-soft shadow-paper-lg p-5 safe-bottom animate-float-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-hand text-xl text-peach-ink leading-none">quick add</p>
            <h3 className="font-serif text-2xl font-semibold text-olive-ink">
              Drop something into aangan.
            </h3>
          </div>
          <button
            onClick={closeQuickAdd}
            className="w-9 h-9 rounded-full bg-ivory-200 flex items-center justify-center text-ink-soft hover:bg-taupe-soft transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Color-coded Tab pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-3">
          {TABS.map(({ id, label, icon: Icon, active }) => (
            <button
              key={id}
              type="button"
              onClick={() => openQuickAdd(id)}
              className={cn(
                'soft-pill-btn text-xs border whitespace-nowrap py-1.5 px-3',
                quickAddTab === id
                  ? `${active} font-semibold shadow-sm`
                  : 'bg-ivory-50 text-ink-soft border-taupe-soft hover:border-taupe'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {quickAddTab === 'task' && (
            <>
              <input
                className="soft-input"
                placeholder="What do you want to make room for?"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                autoFocus
              />
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex gap-1.5 flex-wrap">
                  {(['morning', 'daytime', 'evening', 'anytime'] as TimeOfDay[]).map(
                    (b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setTaskBucket(b)}
                        className={cn(
                          'rounded-full px-3 py-1 text-xs capitalize border transition',
                          taskBucket === b
                            ? 'bg-sky-paper border-sky-deep/40 text-sky-ink font-medium'
                            : 'bg-ivory-50 border-taupe-soft text-ink-soft'
                        )}
                      >
                        {b}
                      </button>
                    )
                  )}
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs text-ink-soft cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.checked)}
                    className="rounded border-taupe accent-[#DC774E]"
                  />
                  Top 3 priority
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TASK_TAGS.map((tg) => (
                  <button
                    key={tg}
                    type="button"
                    onClick={() => setTaskTag(tg)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] border transition',
                      taskTag === tg
                        ? 'bg-butter border-butter-deep/40 text-butter-ink font-medium'
                        : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                    )}
                  >
                    {tg}
                  </button>
                ))}
              </div>
            </>
          )}

          {quickAddTab === 'habit' && (
            <>
              <input
                className="soft-input"
                placeholder="Habit name (e.g. Herbal tea, Morning walk)"
                value={hTitle}
                onChange={(e) => setHTitle(e.target.value)}
                autoFocus
              />
              <input
                className="soft-input"
                placeholder="Short note (optional)"
                value={hSub}
                onChange={(e) => setHSub(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  className="soft-input"
                  type="number"
                  min="1"
                  placeholder="Daily goal"
                  value={hTarget}
                  onChange={(e) => setHTarget(e.target.value)}
                />
                <input
                  className="soft-input"
                  placeholder="Unit (glasses, min...)"
                  value={hUnit}
                  onChange={(e) => setHUnit(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HABIT_ICON_OPTIONS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHIcon(id)}
                    title={label}
                    className={cn(
                      'w-8 h-8 rounded-xl border flex items-center justify-center transition',
                      hIcon === id
                        ? `${HABIT_COLORS[hColor].bar} ${HABIT_COLORS[hColor].border} ${HABIT_COLORS[hColor].ink}`
                        : 'bg-ivory-50 border-taupe-soft text-ink-muted'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(HABIT_COLORS) as HabitItem['color'][]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setHColor(c)}
                    className={cn(
                      'w-7 h-7 rounded-full border-2 flex items-center justify-center transition',
                      HABIT_COLORS[c].swatch,
                      hColor === c ? 'border-olive-ink scale-110' : 'border-ivory-50'
                    )}
                  >
                    {hColor === c && <Check className="w-3 h-3 text-ivory-50" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </>
          )}

          {quickAddTab === 'ritual' && (
            <>
              <input
                className="soft-input"
                placeholder="Ritual or mantra name..."
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                autoFocus
              />
              <textarea
                className="soft-input min-h-[70px] resize-none"
                placeholder="Description or note (optional)"
                value={rDesc}
                onChange={(e) => setRDesc(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  className="soft-input"
                  value={rCat}
                  onChange={(e) => setRCat(e.target.value as RitualCategory)}
                >
                  {RITUAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className="soft-input"
                  value={rFreq}
                  onChange={(e) => setRFreq(e.target.value as 'Daily' | 'Weekly' | 'As felt')}
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="As felt">As felt</option>
                </select>
                <input
                  className="soft-input"
                  placeholder="Duration"
                  value={rDur}
                  onChange={(e) => setRDur(e.target.value)}
                />
              </div>
            </>
          )}

          {quickAddTab === 'block' && (
            <>
              <input
                className="soft-input"
                placeholder="Timeline block (e.g. Deep work, Evening walk)"
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                autoFocus
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  className="soft-input"
                  value={bStart}
                  onChange={(e) => setBStart(e.target.value)}
                />
                <input
                  type="time"
                  className="soft-input"
                  value={bEnd}
                  onChange={(e) => setBEnd(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(HABIT_COLORS) as TimelineBlock['color'][]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBColor(c)}
                    className={cn(
                      'w-7 h-7 rounded-full border-2 flex items-center justify-center transition',
                      HABIT_COLORS[c].swatch,
                      bColor === c ? 'border-olive-ink scale-110' : 'border-ivory-50'
                    )}
                  >
                    {bColor === c && <Check className="w-3 h-3 text-ivory-50" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </>
          )}

          {quickAddTab === 'expense' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTxType('expense')}
                  className={cn(
                    'rounded-2xl py-2 text-sm border font-medium transition',
                    txType === 'expense'
                      ? 'bg-blush border-blush-deep/50 text-blush-ink'
                      : 'bg-ivory-50 border-taupe-soft text-ink-soft'
                  )}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('income')}
                  className={cn(
                    'rounded-2xl py-2 text-sm border font-medium transition',
                    txType === 'income'
                      ? 'bg-sage border-sage-deep/50 text-sage-ink'
                      : 'bg-ivory-50 border-taupe-soft text-ink-soft'
                  )}
                >
                  Income
                </button>
              </div>
              <input
                className="soft-input"
                placeholder="What was it for? (e.g. iced latte, cab)"
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                autoFocus
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  className="soft-input"
                  type="number"
                  min="1"
                  placeholder="Amount (₹)"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                />
                <select
                  className="soft-input"
                  value={txCat}
                  onChange={(e) => setTxCat(e.target.value as ExpenseCategory)}
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {quickAddTab === 'rant' && (
            <>
              <textarea
                className="soft-input min-h-[120px] resize-none bg-blush-soft/55"
                placeholder="Say whatever's on your mind. No filter, no neat sentences needed..."
                value={rantBody}
                onChange={(e) => setRantBody(e.target.value)}
                autoFocus
              />
              <div className="flex flex-wrap gap-1.5">
                {RANT_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleRantTag(tag)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] border transition',
                      rantTags.includes(tag)
                        ? 'bg-blush border-blush-deep/50 text-blush-ink font-medium'
                        : 'bg-ivory-50 border-taupe-soft text-ink-soft'
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </>
          )}

          {quickAddTab === 'journal' && (
            <>
              <select
                className="soft-input"
                value={jSection}
                onChange={(e) => setJSection(e.target.value as JournalSection)}
              >
                {[
                  'Daily journal',
                  'Gratitude',
                  "What I'm feeling",
                  'Things I want to remember',
                  'Letters I never sent',
                  'Memories of Dad',
                  'Dreams & future plans',
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                className="soft-input"
                placeholder="Little title"
                value={jTitle}
                onChange={(e) => setJTitle(e.target.value)}
              />
              <textarea
                className="soft-input min-h-[100px] resize-none"
                placeholder="Write just for yourself..."
                value={jBody}
                onChange={(e) => setJBody(e.target.value)}
                autoFocus
              />
            </>
          )}

          {quickAddTab === 'content' && (
            <>
              <input
                className="soft-input"
                placeholder="Working idea title..."
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                autoFocus
              />
              <div className="grid grid-cols-2 gap-2">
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
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-gradient-to-r from-peach-deep to-blush-deep text-ivory-50 py-3 text-sm font-semibold shadow-paper hover:brightness-105 active:scale-[0.98] transition"
          >
            Save to aangan.
          </button>
        </form>
      </div>
    </div>
  );
}
