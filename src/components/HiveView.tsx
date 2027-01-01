'use client';

import React, { useState } from 'react';
import { Check, Plus, Trash2, Rocket } from 'lucide-react';
import { useAangan } from '@/lib/store';
import { HiveBoardStatus, HiveLane } from '@/lib/types';
import { cn, formatShortDate, todayISO } from '@/lib/utils';

const STATUSES: HiveBoardStatus[] = ['Backlog', 'To-do', 'In progress', 'Done'];
const LANES: HiveLane[] = ['Now', 'Next', 'Later'];

export function HiveView() {
  const {
    state,
    updateHiveVision,
    addHiveTask,
    updateHiveTask,
    deleteHiveTask,
    addHiveMilestone,
    toggleHiveMilestone,
    deleteHiveMilestone,
    addHiveNote,
    deleteHiveNote,
  } = useAangan();

  const { hive } = state;
  const [taskTitle, setTaskTitle] = useState('');
  const [taskLane, setTaskLane] = useState<HiveLane>('Now');
  const [msTitle, setMsTitle] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteKind, setNoteKind] = useState<
    'Founder note' | 'Customer interview' | 'Weekly check-in'
  >('Founder note');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addHiveTask({ title: taskTitle.trim(), status: 'To-do', lane: taskLane });
    setTaskTitle('');
  };

  const handleAddMs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    addHiveMilestone({ title: msTitle.trim(), target: 'TBD', done: false });
    setMsTitle('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    addHiveNote({
      title: noteTitle.trim() || noteKind,
      body: noteBody.trim(),
      kind: noteKind,
      date: todayISO(),
    });
    setNoteTitle('');
    setNoteBody('');
  };

  return (
    <div className="space-y-5 animate-float-up">
      <header>
        <p className="font-hand text-xl text-sage-ink leading-none flex items-center gap-1">
          <Rocket className="w-4 h-4 text-peach-deep" /> product headquarters
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
          Build — <span className="italic text-sage-ink">Hive.</span>
        </h1>
        <p className="text-xs text-ink-soft mt-1">
          A product-building journey — calm, focused, interview-led.
        </p>
      </header>

      {/* Product Vision */}
      <section className="paper-card-crisp p-4 sm:p-5 space-y-3 bg-gradient-to-br from-sage-soft via-butter-soft/65 to-peach-soft/45 border-sage-deep/30">
        <div>
          <label className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
            Product vision
          </label>
          <textarea
            className="soft-input mt-1 min-h-[58px] resize-none"
            value={hive.vision}
            onChange={(e) => updateHiveVision({ vision: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
              Problem statement
            </label>
            <textarea
              className="soft-input mt-1 min-h-[58px] resize-none"
              value={hive.problem}
              onChange={(e) => updateHiveVision({ problem: e.target.value })}
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
              Target users
            </label>
            <textarea
              className="soft-input mt-1 min-h-[58px] resize-none"
              value={hive.targetUsers}
              onChange={(e) => updateHiveVision({ targetUsers: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Roadmap / Tasks */}
      <section className="paper-card p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-olive-ink">
          Roadmap &amp; tasks
        </h2>
        <form onSubmit={handleAddTask} className="flex flex-wrap sm:flex-nowrap gap-2">
          <input
            className="soft-input flex-1"
            placeholder="Next Hive product step..."
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
          />
          <select
            className="soft-input w-24"
            value={taskLane}
            onChange={(e) => setTaskLane(e.target.value as HiveLane)}
          >
            {LANES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-2xl bg-olive-ink text-ivory-50 px-4 text-xs font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {LANES.map((lane) => {
            const items = hive.tasks.filter((t) => t.lane === lane);
            return (
              <div
                key={lane}
                className="rounded-2xl bg-ivory-200/55 border border-taupe-soft/65 p-3 space-y-2"
              >
                <p className="text-xs font-semibold text-olive-ink uppercase tracking-wider">
                  {lane}
                </p>
                {items.length === 0 ? (
                  <p className="text-[11px] text-ink-muted">Nothing here yet.</p>
                ) : (
                  items.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl bg-ivory-50 border border-taupe-soft/70 p-2.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-ink">{t.title}</p>
                        <button
                          onClick={() => deleteHiveTask(t.id)}
                          className="text-ink-muted hover:text-blush-ink"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <select
                        className="rounded-full bg-sage-soft text-sage-ink text-[10px] font-medium px-2.5 py-0.5"
                        value={t.status}
                        onChange={(e) =>
                          updateHiveTask(t.id, {
                            status: e.target.value as HiveBoardStatus,
                          })
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Milestones */}
      <section className="paper-card p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-xl font-semibold text-olive-ink">Milestones</h2>
        <div className="space-y-2">
          {hive.milestones.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-ivory-50 border border-taupe-soft/65"
            >
              <button
                onClick={() => toggleHiveMilestone(m.id)}
                className="flex items-center gap-2.5 text-left flex-1"
              >
                <span
                  className={cn(
                    'w-5 h-5 rounded-full border flex items-center justify-center shrink-0',
                    m.done
                      ? 'bg-sage-deep border-sage-deep text-ivory-50'
                      : 'border-taupe'
                  )}
                >
                  {m.done && <Check className="w-3 h-3" />}
                </span>
                <span
                  className={cn('text-sm', m.done && 'line-through text-ink-muted')}
                >
                  {m.title}
                </span>
              </button>
              <span className="text-[11px] text-ink-muted">{m.target}</span>
              <button
                onClick={() => deleteHiveMilestone(m.id)}
                className="text-ink-muted hover:text-blush-ink p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddMs} className="flex gap-2">
          <input
            className="soft-input text-xs py-2"
            placeholder="Add milestone..."
            value={msTitle}
            onChange={(e) => setMsTitle(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-2xl bg-olive-ink text-ivory-50 px-3.5 text-xs font-medium"
          >
            Add
          </button>
        </form>
      </section>

      {/* Founder Notebook */}
      <section className="paper-card p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-xl font-semibold text-olive-ink">
          Founder notebook &amp; interviews
        </h2>
        <form onSubmit={handleAddNote} className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              className="soft-input"
              value={noteKind}
              onChange={(e) =>
                setNoteKind(
                  e.target.value as
                    | 'Founder note'
                    | 'Customer interview'
                    | 'Weekly check-in'
                )
              }
            >
              <option value="Founder note">Founder note</option>
              <option value="Customer interview">Customer interview</option>
              <option value="Weekly check-in">Weekly check-in</option>
            </select>
            <input
              className="soft-input"
              placeholder="Note title"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
            />
          </div>
          <textarea
            className="soft-input min-h-[80px] resize-none"
            placeholder="What did we build, learn, or hear from users?"
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-full bg-olive-ink text-ivory-50 px-5 py-2 text-xs font-medium"
          >
            Save note
          </button>
        </form>

        <div className="space-y-2.5 pt-2">
          {hive.notes.map((n) => (
            <article
              key={n.id}
              className="rounded-2xl bg-ivory-50 border border-taupe-soft/70 p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-butter-soft text-butter-ink px-2 py-0.5 text-[10px] font-medium">
                    {n.kind}
                  </span>
                  <span className="text-[10px] text-ink-muted">
                    {formatShortDate(n.date)}
                  </span>
                </div>
                <button
                  onClick={() => deleteHiveNote(n.id)}
                  className="text-ink-muted hover:text-blush-ink"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-sm font-semibold text-olive-ink">{n.title}</h3>
              <p className="text-xs text-ink-soft whitespace-pre-wrap">{n.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
