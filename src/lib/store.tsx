'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Bill,
  BrandCollab,
  BudgetConfig,
  ContentIdea,
  EnergyLevel,
  FastFoodLog,
  HabitItem,
  HiveExperiment,
  HiveMilestone,
  HiveNote,
  HiveTask,
  JournalEntry,
  MoodLevel,
  RantEntry,
  Ritual,
  Task,
  TimelineBlock,
  Transaction,
  UserProfile,
  WeeklyReflection,
} from './types';
import { createSeedState } from './seed';
import { todayISO, uid } from './utils';
import { getSupabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEY = 'aangan_state_v1';

export type QuickAddTab =
  | 'task'
  | 'habit'
  | 'ritual'
  | 'block'
  | 'expense'
  | 'rant'
  | 'journal'
  | 'content';

interface AanganContextValue {
  state: AppState;
  hydrated: boolean;
  selectedDate: string;
  setSelectedDate: (iso: string) => void;
  quickAddOpen: boolean;
  quickAddTab: QuickAddTab;
  openQuickAdd: (tab?: QuickAddTab) => void;
  closeQuickAdd: () => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Profile
  updateProfile: (patch: Partial<UserProfile>) => void;

  // Tasks
  addTask: (task: Omit<Task, 'id'>) => void;
  toggleTask: (id: string) => void;
  toggleTaskPriority: (id: string) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Habits
  addHabit: (habit: Omit<HabitItem, 'id' | 'current' | 'lastUpdatedDate'>) => void;
  updateHabit: (id: string, patch: Partial<HabitItem>) => void;
  bumpHabit: (id: string, delta?: number) => void;
  deleteHabit: (id: string) => void;

  // Fast food tracker
  addFastFood: (entry: Omit<FastFoodLog, 'id' | 'createdAt'>) => void;
  deleteFastFood: (id: string) => void;
  setFastFoodLimit: (limit: number) => void;

  // Timeline
  addTimelineBlock: (block: Omit<TimelineBlock, 'id'>) => void;
  updateTimelineBlock: (id: string, patch: Partial<TimelineBlock>) => void;
  toggleTimelineBlock: (id: string) => void;
  deleteTimelineBlock: (id: string) => void;

  // Rituals
  addRitual: (ritual: Omit<Ritual, 'id' | 'completedDates'>) => void;
  toggleRitual: (id: string, date?: string) => void;
  updateRitual: (id: string, patch: Partial<Ritual>) => void;
  deleteRitual: (id: string) => void;

  // Check-ins
  setCheckIn: (date: string, mood: MoodLevel, energy: EnergyLevel, note?: string) => void;

  // Journal & Rants & Reflections
  addJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  deleteJournal: (id: string) => void;
  addRant: (rant: Omit<RantEntry, 'id' | 'createdAt'>) => void;
  deleteRant: (id: string) => void;
  addReflection: (ref: Omit<WeeklyReflection, 'id' | 'createdAt'>) => void;
  deleteReflection: (id: string) => void;

  // Money
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addBill: (bill: Omit<Bill, 'id' | 'paidMonths'>) => void;
  toggleBillPaid: (id: string, monthISO: string) => void;
  deleteBill: (id: string) => void;
  updateBudget: (patch: Partial<BudgetConfig>) => void;

  // Create & Collabs
  addContent: (idea: Omit<ContentIdea, 'id'>) => void;
  updateContent: (id: string, patch: Partial<ContentIdea>) => void;
  deleteContent: (id: string) => void;
  addCollab: (collab: Omit<BrandCollab, 'id'>) => void;
  updateCollab: (id: string, patch: Partial<BrandCollab>) => void;
  deleteCollab: (id: string) => void;

  // Hive
  updateHiveVision: (patch: { vision?: string; problem?: string; targetUsers?: string }) => void;
  addHiveTask: (t: Omit<HiveTask, 'id'>) => void;
  updateHiveTask: (id: string, patch: Partial<HiveTask>) => void;
  deleteHiveTask: (id: string) => void;
  addHiveExperiment: (e: Omit<HiveExperiment, 'id'>) => void;
  updateHiveExperiment: (id: string, patch: Partial<HiveExperiment>) => void;
  deleteHiveExperiment: (id: string) => void;
  addHiveMilestone: (m: Omit<HiveMilestone, 'id'>) => void;
  toggleHiveMilestone: (id: string) => void;
  deleteHiveMilestone: (id: string) => void;
  addHiveNote: (n: Omit<HiveNote, 'id'>) => void;
  deleteHiveNote: (id: string) => void;

  // Backup / Reset
  exportJSON: () => void;
  importJSON: (raw: string) => boolean;
  resetToDemo: () => void;
  clearAllData: () => void;

  // Cloud status
  cloudEnabled: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'signed-out' | 'error';
  syncError: string | null;
  lastSyncedAt: string | null;
  cloudUserEmail: string | null;
  syncNow: () => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<{ ok: boolean; message: string }>;
  signOutCloud: () => Promise<void>;
}

const AanganContext = createContext<AanganContextValue | null>(null);

function normalizeHabitsForToday(st: AppState): AppState {
  const today = todayISO();
  let changed = false;
  let habits = st.habits.map((h) => {
    let next = h;
    // Upgrade legacy 8-glasses water habit to 750 ml bottles
    if (
      next.id === 'h1' &&
      next.unit === 'glasses' &&
      next.title.toLowerCase().includes('water')
    ) {
      changed = true;
      next = {
        ...next,
        subtitle: '750 ml bottle · 4 = 3 L',
        target: 4,
        current: Math.min(4, Math.round((next.current * 250) / 750)),
        unit: 'bottles (750 ml)',
      };
    }
    if (next.lastUpdatedDate !== today) {
      changed = true;
      next = { ...next, current: 0, lastUpdatedDate: today };
    }
    return next;
  });

  // Add walking steps tracker if user doesn't have one yet
  const hasStepsHabit = habits.some((h) => h.unit.toLowerCase().includes('step'));
  if (!hasStepsHabit) {
    changed = true;
    habits = [
      ...habits,
      {
        id: 'h6',
        title: 'Walking tracker',
        subtitle: 'daily steps & gentle movement',
        icon: 'move',
        color: 'sage',
        target: 8000,
        current: 0,
        unit: 'steps',
        lastUpdatedDate: today,
      },
    ];
  }

  return changed ? { ...st, habits } : st;
}

export function AanganProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => todayISO());
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<QuickAddTab>('task');
  const [toast, setToast] = useState<string | null>(null);
  const [cloudUserId, setCloudUserId] = useState<string | null>(null);
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    'local' | 'syncing' | 'synced' | 'signed-out' | 'error'
  >(isSupabaseConfigured ? 'signed-out' : 'local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPulledCloudRef = useRef(false);
  const suppressNextPushRef = useRef(false);
  const lastRemoteUpdatedAtRef = useRef<string | null>(null);
  const latestStateRef = useRef<AppState>(state);
  latestStateRef.current = state;

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tasks)) {
          setState(normalizeHabitsForToday(parsed));
        }
      }
    } catch {
      // fallback to seed
    }
    setHydrated(true);
  }, []);

  // Helper: pull latest state from Supabase safely (never overwrites before pull!)
  const pullCloudState = useRef(async (userId: string, force = false) => {
    const sb = getSupabase();
    if (!sb) return;
    // Don't clobber an active local save waiting to upload unless forced
    if (!force && syncTimer.current) return;
    setSyncStatus('syncing');
    setSyncError(null);
    const { data: row, error } = await sb
      .from('aangan_state')
      .select('state_json, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      hasPulledCloudRef.current = false;
      setSyncError(error.message);
      setSyncStatus('error');
      return;
    }

    if (row?.state_json) {
      const remoteTs = row.updated_at ?? null;
      if (force || !lastRemoteUpdatedAtRef.current || remoteTs !== lastRemoteUpdatedAtRef.current) {
        suppressNextPushRef.current = true;
        lastRemoteUpdatedAtRef.current = remoteTs;
        setState(normalizeHabitsForToday(row.state_json as AppState));
      }
      hasPulledCloudRef.current = true;
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      setSyncStatus('synced');
    } else {
      // First time this account signs in: seed their cloud row with current local state
      const { data: saved, error: upErr } = await sb
        .from('aangan_state')
        .upsert({
          user_id: userId,
          state_json: latestStateRef.current,
        })
        .select('updated_at')
        .maybeSingle();
      if (upErr) {
        hasPulledCloudRef.current = false;
        setSyncError(upErr.message);
        setSyncStatus('error');
        return;
      }
      lastRemoteUpdatedAtRef.current = saved?.updated_at ?? null;
      hasPulledCloudRef.current = true;
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      setSyncStatus('synced');
    }
  });

  // Optional Supabase session, initial pull, and auth state listener
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    let active = true;
    const handleSession = async (userId: string | null, email: string | null) => {
      if (!active) return;
      if (!userId) {
        hasPulledCloudRef.current = false;
        lastRemoteUpdatedAtRef.current = null;
        setCloudUserId(null);
        setCloudUserEmail(null);
        setSyncError(null);
        setSyncStatus('signed-out');
        return;
      }
      setCloudUserId(userId);
      setCloudUserEmail(email);
      await pullCloudState.current(userId);
    };

    sb.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      handleSession(user?.id ?? null, user?.email ?? null);
    });

    const { data: sub } = sb.auth.onAuthStateChange((_ev, session) => {
      const user = session?.user;
      handleSession(user?.id ?? null, user?.email ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Auto-pull latest cloud state whenever the user returns to this tab / phone app
  useEffect(() => {
    if (!cloudUserId) return;
    const onResume = () => {
      if (document.visibilityState === 'visible') {
        pullCloudState.current(cloudUserId);
      }
    };
    window.addEventListener('focus', onResume);
    document.addEventListener('visibilitychange', onResume);
    return () => {
      window.removeEventListener('focus', onResume);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [cloudUserId]);

  // Persist to localStorage (and optional Supabase debounced — only after initial pull!)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota full fallback silently
    }

    if (suppressNextPushRef.current) {
      suppressNextPushRef.current = false;
      return;
    }

    const sb = getSupabase();
    if (sb && cloudUserId && hasPulledCloudRef.current) {
      if (syncTimer.current) clearTimeout(syncTimer.current);
      setSyncStatus('syncing');
      syncTimer.current = setTimeout(async () => {
        syncTimer.current = null;
        const { data: saved, error } = await sb
          .from('aangan_state')
          .upsert({
            user_id: cloudUserId,
            state_json: state,
          })
          .select('updated_at')
          .maybeSingle();
        if (error) {
          setSyncError(error.message);
          setSyncStatus('error');
        } else {
          lastRemoteUpdatedAtRef.current = saved?.updated_at ?? lastRemoteUpdatedAtRef.current;
          setSyncError(null);
          setLastSyncedAt(
            new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          );
          setSyncStatus('synced');
        }
      }, 600);
    }
  }, [state, hydrated, cloudUserId]);

  const update = (fn: (prev: AppState) => AppState) => setState(fn);

  const openQuickAdd = (tab: QuickAddTab = 'task') => {
    setQuickAddTab(tab);
    setQuickAddOpen(true);
  };

  const value: AanganContextValue = {
    state,
    hydrated,
    selectedDate,
    setSelectedDate,
    quickAddOpen,
    quickAddTab,
    openQuickAdd,
    closeQuickAdd: () => setQuickAddOpen(false),
    toast,
    showToast,

    updateProfile: (patch) =>
      update((s) => ({ ...s, profile: { ...s.profile, ...patch } })),

    addTask: (task) => {
      update((s) => ({ ...s, tasks: [{ ...task, id: uid('t') }, ...s.tasks] }));
      showToast('Added to your day');
    },
    toggleTask: (id) =>
      update((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      })),
    toggleTaskPriority: (id) =>
      update((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, priority: !t.priority } : t)),
      })),
    updateTask: (id, patch) =>
      update((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    deleteTask: (id) =>
      update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) })),

    addHabit: (habit) => {
      update((s) => ({
        ...s,
        habits: [
          ...s.habits,
          { ...habit, id: uid('h'), current: 0, lastUpdatedDate: todayISO() },
        ],
      }));
      showToast('Habit added');
    },
    updateHabit: (id, patch) => {
      update((s) => ({
        ...s,
        habits: s.habits.map((h) => {
          if (h.id !== id) return h;
          const target = patch.target !== undefined ? Math.max(1, patch.target) : h.target;
          return { ...h, ...patch, target, current: Math.min(h.current, target) };
        }),
      }));
      showToast('Habit updated');
    },
    bumpHabit: (id, delta = 1) =>
      update((s) => ({
        ...s,
        habits: s.habits.map((h) => {
          if (h.id !== id) return h;
          const next = Math.max(0, Math.min(h.target, h.current + delta));
          return { ...h, current: next, lastUpdatedDate: todayISO() };
        }),
      })),
    deleteHabit: (id) =>
      update((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) })),

    addFastFood: (entry) => {
      update((s) => ({
        ...s,
        fastFoodLogs: [
          { ...entry, id: uid('ff'), createdAt: new Date().toISOString() },
          ...(s.fastFoodLogs || []),
        ],
      }));
      showToast('Logged gently — no guilt');
    },
    deleteFastFood: (id) =>
      update((s) => ({
        ...s,
        fastFoodLogs: (s.fastFoodLogs || []).filter((f) => f.id !== id),
      })),
    setFastFoodLimit: (limit) =>
      update((s) => ({
        ...s,
        fastFoodWeeklyLimit: Math.max(0, Math.min(21, limit)),
      })),

    addTimelineBlock: (block) => {
      update((s) => ({
        ...s,
        timeline: [...s.timeline, { ...block, id: uid('tl') }].sort((a, b) =>
          a.startTime.localeCompare(b.startTime)
        ),
      }));
      showToast('Added to timeline');
    },
    updateTimelineBlock: (id, patch) => {
      update((s) => ({
        ...s,
        timeline: s.timeline
          .map((b) => (b.id === id ? { ...b, ...patch } : b))
          .sort((a, b) => a.startTime.localeCompare(b.startTime)),
      }));
      showToast('Block updated');
    },
    toggleTimelineBlock: (id) =>
      update((s) => ({
        ...s,
        timeline: s.timeline.map((b) => (b.id === id ? { ...b, done: !b.done } : b)),
      })),
    deleteTimelineBlock: (id) =>
      update((s) => ({ ...s, timeline: s.timeline.filter((b) => b.id !== id) })),

    addRitual: (ritual) => {
      update((s) => ({
        ...s,
        rituals: [...s.rituals, { ...ritual, id: uid('r'), completedDates: [] }],
      }));
      showToast('Ritual added');
    },
    toggleRitual: (id, date = todayISO()) =>
      update((s) => ({
        ...s,
        rituals: s.rituals.map((r) => {
          if (r.id !== id) return r;
          const exists = r.completedDates.includes(date);
          return {
            ...r,
            completedDates: exists
              ? r.completedDates.filter((d) => d !== date)
              : [...r.completedDates, date],
          };
        }),
      })),
    updateRitual: (id, patch) =>
      update((s) => ({
        ...s,
        rituals: s.rituals.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      })),
    deleteRitual: (id) =>
      update((s) => ({ ...s, rituals: s.rituals.filter((r) => r.id !== id) })),

    setCheckIn: (date, mood, energy, note) => {
      update((s) => ({
        ...s,
        checkIns: { ...s.checkIns, [date]: { date, mood, energy, note } },
      }));
      showToast('Check-in saved gently');
    },

    addJournal: (entry) => {
      update((s) => ({
        ...s,
        journal: [
          { ...entry, id: uid('j'), createdAt: new Date().toISOString() },
          ...s.journal,
        ],
      }));
      showToast('Saved privately');
    },
    deleteJournal: (id) =>
      update((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) })),

    addRant: (rant) => {
      update((s) => ({
        ...s,
        rants: [
          { ...rant, id: uid('rant'), createdAt: new Date().toISOString() },
          ...s.rants,
        ],
      }));
      showToast(rant.released ? 'Let go & cleared' : 'Saved privately');
    },
    deleteRant: (id) =>
      update((s) => ({ ...s, rants: s.rants.filter((r) => r.id !== id) })),

    addReflection: (ref) => {
      update((s) => ({
        ...s,
        reflections: [
          { ...ref, id: uid('ref'), createdAt: new Date().toISOString() },
          ...s.reflections,
        ],
      }));
      showToast('Reflection saved');
    },
    deleteReflection: (id) =>
      update((s) => ({ ...s, reflections: s.reflections.filter((r) => r.id !== id) })),

    addTransaction: (tx) => {
      update((s) => ({
        ...s,
        transactions: [{ ...tx, id: uid('tx') }, ...s.transactions],
      }));
      showToast(tx.type === 'income' ? 'Income logged' : 'Expense logged');
    },
    deleteTransaction: (id) =>
      update((s) => ({
        ...s,
        transactions: s.transactions.filter((t) => t.id !== id),
      })),

    addBill: (bill) => {
      update((s) => ({
        ...s,
        bills: [...s.bills, { ...bill, id: uid('b'), paidMonths: [] }],
      }));
      showToast('Bill added');
    },
    toggleBillPaid: (id, monthISO) =>
      update((s) => ({
        ...s,
        bills: s.bills.map((b) => {
          if (b.id !== id) return b;
          const paid = b.paidMonths.includes(monthISO);
          return {
            ...b,
            paidMonths: paid
              ? b.paidMonths.filter((m) => m !== monthISO)
              : [...b.paidMonths, monthISO],
          };
        }),
      })),
    deleteBill: (id) =>
      update((s) => ({ ...s, bills: s.bills.filter((b) => b.id !== id) })),

    updateBudget: (patch) =>
      update((s) => ({ ...s, budget: { ...s.budget, ...patch } })),

    addContent: (idea) => {
      update((s) => ({
        ...s,
        content: [{ ...idea, id: uid('c') }, ...s.content],
      }));
      showToast('Content idea saved');
    },
    updateContent: (id, patch) =>
      update((s) => ({
        ...s,
        content: s.content.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteContent: (id) =>
      update((s) => ({ ...s, content: s.content.filter((c) => c.id !== id) })),

    addCollab: (collab) => {
      update((s) => ({
        ...s,
        collabs: [{ ...collab, id: uid('col') }, ...s.collabs],
      }));
      showToast('Brand added');
    },
    updateCollab: (id, patch) =>
      update((s) => ({
        ...s,
        collabs: s.collabs.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteCollab: (id) =>
      update((s) => ({ ...s, collabs: s.collabs.filter((c) => c.id !== id) })),

    updateHiveVision: (patch) =>
      update((s) => ({ ...s, hive: { ...s.hive, ...patch } })),
    addHiveTask: (t) =>
      update((s) => ({
        ...s,
        hive: { ...s.hive, tasks: [{ ...t, id: uid('ht') }, ...s.hive.tasks] },
      })),
    updateHiveTask: (id, patch) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          tasks: s.hive.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        },
      })),
    deleteHiveTask: (id) =>
      update((s) => ({
        ...s,
        hive: { ...s.hive, tasks: s.hive.tasks.filter((t) => t.id !== id) },
      })),
    addHiveExperiment: (e) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          experiments: [{ ...e, id: uid('he') }, ...s.hive.experiments],
        },
      })),
    updateHiveExperiment: (id, patch) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          experiments: s.hive.experiments.map((e) =>
            e.id === id ? { ...e, ...patch } : e
          ),
        },
      })),
    deleteHiveExperiment: (id) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          experiments: s.hive.experiments.filter((e) => e.id !== id),
        },
      })),
    addHiveMilestone: (m) =>
      update((s) => ({
        ...s,
        hive: { ...s.hive, milestones: [...s.hive.milestones, { ...m, id: uid('hm') }] },
      })),
    toggleHiveMilestone: (id) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          milestones: s.hive.milestones.map((m) =>
            m.id === id ? { ...m, done: !m.done } : m
          ),
        },
      })),
    deleteHiveMilestone: (id) =>
      update((s) => ({
        ...s,
        hive: {
          ...s.hive,
          milestones: s.hive.milestones.filter((m) => m.id !== id),
        },
      })),
    addHiveNote: (n) =>
      update((s) => ({
        ...s,
        hive: { ...s.hive, notes: [{ ...n, id: uid('hn') }, ...s.hive.notes] },
      })),
    deleteHiveNote: (id) =>
      update((s) => ({
        ...s,
        hive: { ...s.hive, notes: s.hive.notes.filter((n) => n.id !== id) },
      })),

    exportJSON: () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aangan-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup downloaded');
    },
    importJSON: (raw) => {
      try {
        const parsed = JSON.parse(raw) as AppState;
        if (!parsed || !Array.isArray(parsed.tasks)) return false;
        setState(parsed);
        showToast('Backup restored');
        return true;
      } catch {
        return false;
      }
    },
    resetToDemo: () => {
      setState(createSeedState());
      showToast('Starter data restored');
    },
    clearAllData: () => {
      const fresh = createSeedState();
      setState({
        ...fresh,
        tasks: [],
        habits: [],
        timeline: [],
        rituals: [],
        checkIns: {},
        journal: [],
        rants: [],
        reflections: [],
        transactions: [],
        bills: [],
        content: [],
        collabs: [],
        hive: {
          vision: '',
          problem: '',
          targetUsers: '',
          tasks: [],
          experiments: [],
          milestones: [],
          notes: [],
        },
      });
      showToast('Cleared — fresh blank notebook');
    },

    cloudEnabled: isSupabaseConfigured,
    syncStatus,
    syncError,
    lastSyncedAt,
    cloudUserEmail,
    syncNow: async () => {
      if (!cloudUserId) return;
      if (syncTimer.current) {
        clearTimeout(syncTimer.current);
        syncTimer.current = null;
      }
      await pullCloudState.current(cloudUserId, true);
      showToast('Synced with cloud');
    },
    signInWithMagicLink: async (email) => {
      const sb = getSupabase();
      if (!sb) return { ok: false, message: 'Supabase keys are not configured yet.' };
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: 'Check your email for the magic login link.' };
    },
    signOutCloud: async () => {
      const sb = getSupabase();
      if (sb) await sb.auth.signOut();
      setCloudUserId(null);
      setCloudUserEmail(null);
      setSyncStatus('signed-out');
      showToast('Signed out of cloud sync');
    },
  };

  return <AanganContext.Provider value={value}>{children}</AanganContext.Provider>;
}

export function useAangan(): AanganContextValue {
  const ctx = useContext(AanganContext);
  if (!ctx) throw new Error('useAangan must be used inside AanganProvider');
  return ctx;
}
