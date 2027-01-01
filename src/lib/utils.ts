export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function formatINR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(abs);
  return `${amount < 0 ? '-' : ''}₹${formatted}`;
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up, quiet soul';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Soft night';
}

export function formatPrettyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function getWeekDates(anchorISO: string): {
  iso: string;
  dayShort: string;
  dayNum: number;
}[] {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const jsDay = base.getDay(); // 0=Sun..6=Sat
  const diffToMon = (jsDay + 6) % 7;
  const mon = new Date(base);
  mon.setDate(base.getDate() - diffToMon);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((dayShort, idx) => {
    const dt = new Date(mon);
    dt.setDate(mon.getDate() + idx);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
    return { iso, dayShort, dayNum: dt.getDate() };
  });
}

export function getDaysLeftInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.max(1, lastDay - now.getDate() + 1);
}

export function formatTime12(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function durationLabel(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const mins = Math.max(0, eh * 60 + em - (sh * 60 + sm));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const r = mins % 60;
    return r ? `${h}h ${r}m` : `${h}h`;
  }
  return `${mins} min`;
}

export const AFFIRMATIONS = [
  'There is no rush. You are growing.',
  'You do not have to do everything. Just begin.',
  'Soft days still count as progress.',
  'Make room for the life you are quietly building.',
  'Notice what feels light today and lean toward it.',
  'One honest step beats a perfect plan.',
  'Your pace is allowed to be gentle.',
];

export const JOURNAL_PROMPTS = [
  'What made today feel a little softer or special?',
  'What am I carrying emotionally right now?',
  'What do I wish I could tell someone today?',
  'What am I quietly proud of this week?',
  'What do I want to remember about this season of life?',
  'If today were a chapter title, what would I call it?',
];

export const RANT_TAGS = [
  'Overwhelmed',
  'Annoyed',
  'Anxious',
  'Tired',
  'Overthinking',
  'Work',
  'Money',
  'Just venting',
];

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
