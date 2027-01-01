'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import { useAangan } from '@/lib/store';
import { ExpenseCategory } from '@/lib/types';
import {
  cn,
  currentMonthISO,
  formatINR,
  formatShortDate,
  getDaysLeftInMonth,
  todayISO,
} from '@/lib/utils';

const CATEGORIES: ExpenseCategory[] = [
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

const BAR_COLORS = ['#6C9E5E', '#E38275', '#E8B84A', '#E79470', '#9680D0', '#6BA5CC'];

export function MoneyView() {
  const {
    state,
    addTransaction,
    deleteTransaction,
    addBill,
    toggleBillPaid,
    deleteBill,
    updateBudget,
  } = useAangan();

  const month = currentMonthISO();
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showBudgetEdit, setShowBudgetEdit] = useState(false);
  const [showBillForm, setShowBillForm] = useState(false);

  // Tx form
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCat, setTxCat] = useState<ExpenseCategory>('Food & Cafés');
  const [txDate, setTxDate] = useState(todayISO());

  // Bill form
  const [bName, setBName] = useState('');
  const [bAmount, setBAmount] = useState('');
  const [bDay, setBDay] = useState('5');
  const [bCat, setBCat] = useState<ExpenseCategory>('Subscriptions');

  // Budget form
  const [budgetDraft, setBudgetDraft] = useState(String(state.budget.monthlyBudget));

  const monthTx = useMemo(
    () => state.transactions.filter((t) => t.date.startsWith(month)),
    [state.transactions, month]
  );

  const spent = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const income = monthTx
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const remaining = state.budget.monthlyBudget - spent;
  const daysLeft = getDaysLeftInMonth();
  const safePerDay = Math.max(0, Math.round(remaining / daysLeft));
  const usedPct = Math.min(
    100,
    Math.round((spent / Math.max(1, state.budget.monthlyBudget)) * 100)
  );

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return Array.from(map.entries())
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, [monthTx]);

  const filteredTx = monthTx.filter((t) => (filter === 'all' ? true : t.type === filter));

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txTitle.trim() || !(Number(txAmount) > 0)) return;
    addTransaction({
      title: txTitle.trim(),
      amount: Number(txAmount),
      type: txType,
      category: txCat,
      date: txDate,
    });
    setTxTitle('');
    setTxAmount('');
    setShowAdd(false);
  };

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || !(Number(bAmount) > 0)) return;
    addBill({
      name: bName.trim(),
      amount: Number(bAmount),
      dueDay: Math.min(31, Math.max(1, Number(bDay) || 1)),
      category: bCat,
    });
    setBName('');
    setBAmount('');
    setShowBillForm(false);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetDraft);
    if (num > 0) updateBudget({ monthlyBudget: num });
    setShowBudgetEdit(false);
  };

  return (
    <div className="space-y-5 animate-float-up">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-sky-ink leading-none">
            calm finance tracker
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
            Money &amp; <span className="italic text-sky-ink">softness.</span>
          </h1>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="soft-pill-btn bg-sky-ink text-ivory-50 text-xs shadow-paper"
        >
          <Plus className="w-4 h-4" /> Log
        </button>
      </header>

      {/* Safe to spend Hero Card */}
      <section className="paper-card-crisp p-5 bg-gradient-to-br from-sky-soft via-sage-soft/75 to-butter-soft/80 border-sky-deep/30">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-ink-muted uppercase tracking-wider">
              Safe to spend today ({daysLeft} days left)
            </p>
            <p className="font-serif text-4xl sm:text-5xl font-semibold text-olive-ink mt-1">
              {formatINR(safePerDay)}
            </p>
          </div>
          <button
            onClick={() => {
              setBudgetDraft(String(state.budget.monthlyBudget));
              setShowBudgetEdit((v) => !v);
            }}
            className="rounded-full bg-ivory-50 border border-taupe-soft px-3 py-1.5 text-xs text-ink-soft flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Budget
          </button>
        </div>

        {showBudgetEdit && (
          <form onSubmit={handleSaveBudget} className="mt-3 flex gap-2 animate-soft-pop">
            <input
              type="number"
              className="soft-input max-w-[200px]"
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
            />
            <button
              type="submit"
              className="rounded-2xl bg-olive-ink text-ivory-50 px-4 text-xs font-medium"
            >
              Update ₹
            </button>
          </form>
        )}

        <div className="mt-4 h-3 rounded-full bg-ivory-200 border border-taupe-soft/60 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${usedPct}%`,
              background:
                usedPct > 85
                  ? 'linear-gradient(90deg, #F2C4BE, #D17064)'
                  : 'linear-gradient(90deg, #749E66, #6BA5CC)',
            }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-ivory-50/85 border border-taupe-soft/55 p-2.5">
            <p className="text-[10px] text-ink-muted uppercase">Spent</p>
            <p className="text-sm font-semibold text-blush-ink mt-0.5">
              {formatINR(spent)}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory-50/85 border border-taupe-soft/55 p-2.5">
            <p className="text-[10px] text-ink-muted uppercase">Income</p>
            <p className="text-sm font-semibold text-sage-ink mt-0.5">
              {formatINR(income)}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory-50/85 border border-taupe-soft/55 p-2.5">
            <p className="text-[10px] text-ink-muted uppercase">Left</p>
            <p
              className={cn(
                'text-sm font-semibold mt-0.5',
                remaining < 0 ? 'text-blush-ink' : 'text-olive-ink'
              )}
            >
              {formatINR(remaining)}
            </p>
          </div>
        </div>
      </section>

      {/* Inline Add Transaction Form */}
      {showAdd && (
        <form
          onSubmit={handleAddTx}
          className="paper-card p-4 space-y-3 animate-soft-pop"
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTxType('expense')}
              className={cn(
                'rounded-2xl py-2 text-xs font-medium border',
                txType === 'expense'
                  ? 'bg-blush border-blush-deep/40 text-blush-ink'
                  : 'bg-ivory-50 border-taupe-soft text-ink-soft'
              )}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setTxType('income')}
              className={cn(
                'rounded-2xl py-2 text-xs font-medium border',
                txType === 'income'
                  ? 'bg-sage border-sage-deep/40 text-sage-ink'
                  : 'bg-ivory-50 border-taupe-soft text-ink-soft'
              )}
            >
              Income
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              className="soft-input"
              placeholder="Title (e.g. Café coffee, Collab fee)"
              value={txTitle}
              onChange={(e) => setTxTitle(e.target.value)}
            />
            <input
              className="soft-input"
              type="number"
              min="1"
              placeholder="Amount (₹)"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              className="soft-input"
              value={txCat}
              onChange={(e) => setTxCat(e.target.value as ExpenseCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              className="soft-input"
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-olive-ink text-ivory-50 py-2.5 text-sm font-medium"
          >
            Save entry
          </button>
        </form>
      )}

      {/* Two columns: Category Chart + Monthly Bills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="paper-card p-4 sm:p-5">
          <h2 className="font-serif text-xl font-semibold text-olive-ink mb-3">
            Where it went
          </h2>
          {categoryData.length === 0 ? (
            <p className="text-xs text-ink-muted py-8 text-center">
              Log an expense to see your soft breakdown.
            </p>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 0, right: 12, bottom: 0, left: 4 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={108}
                    tick={{ fontSize: 11, fill: '#5E5549' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [formatINR(Number(val)), 'Spent']}
                    contentStyle={{
                      backgroundColor: '#FDFBF8',
                      border: '1px solid #D9CABB',
                      borderRadius: 14,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 8, 8]} barSize={16}>
                    {categoryData.map((_, idx) => (
                      <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="paper-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-olive-ink">
              Bills &amp; essentials
            </h2>
            <button
              onClick={() => setShowBillForm((v) => !v)}
              className="text-xs font-medium text-sage-ink flex items-center gap-0.5"
            >
              <Plus className="w-3.5 h-3.5" /> Bill
            </button>
          </div>

          {showBillForm && (
            <form onSubmit={handleAddBill} className="space-y-2 animate-soft-pop">
              <div className="grid grid-cols-3 gap-2">
                <input
                  className="soft-input col-span-2 text-xs py-2"
                  placeholder="Bill name"
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                />
                <input
                  className="soft-input text-xs py-2"
                  type="number"
                  placeholder="Day"
                  value={bDay}
                  onChange={(e) => setBDay(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  className="soft-input text-xs py-2"
                  type="number"
                  placeholder="Amount (₹)"
                  value={bAmount}
                  onChange={(e) => setBAmount(e.target.value)}
                />
                <select
                  className="soft-input text-xs py-2"
                  value={bCat}
                  onChange={(e) => setBCat(e.target.value as ExpenseCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-olive-ink text-ivory-50 py-2 text-xs font-medium"
              >
                Save bill
              </button>
            </form>
          )}

          <div className="space-y-2">
            {state.bills.map((b) => {
              const paid = b.paidMonths.includes(month);
              return (
                <div
                  key={b.id}
                  className={cn(
                    'flex items-center justify-between gap-2 p-2.5 rounded-2xl border',
                    paid
                      ? 'bg-sage-soft/75 border-sage-deep/25'
                      : 'bg-ivory-50 border-taupe-soft/65'
                  )}
                >
                  <button
                    onClick={() => toggleBillPaid(b.id, month)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                  >
                    <span
                      className={cn(
                        'w-5 h-5 rounded-full border flex items-center justify-center shrink-0',
                        paid
                          ? 'bg-sage-deep border-sage-deep text-ivory-50'
                          : 'border-taupe'
                      )}
                    >
                      {paid && <Check className="w-3 h-3" strokeWidth={2.5} />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-sm truncate',
                          paid ? 'line-through text-ink-muted' : 'text-ink'
                        )}
                      >
                        {b.name}
                      </p>
                      <p className="text-[10px] text-ink-muted">Due {b.dueDay}th</p>
                    </div>
                  </button>
                  <span className="text-xs font-semibold text-olive-ink">
                    {formatINR(b.amount)}
                  </span>
                  <button
                    onClick={() => deleteBill(b.id)}
                    className="text-ink-muted hover:text-blush-ink p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Ledger */}
      <section className="paper-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-serif text-xl font-semibold text-olive-ink">
            This month&apos;s ledger
          </h2>
          <div className="flex gap-1 bg-ivory-200/70 p-1 rounded-full">
            {(['all', 'expense', 'income'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-medium capitalize transition',
                  filter === f ? 'bg-ivory-50 text-olive-ink shadow-sm' : 'text-ink-muted'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredTx.length === 0 ? (
            <p className="text-xs text-ink-muted py-4 text-center">No entries yet.</p>
          ) : (
            filteredTx.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-ivory-50 border border-taupe-soft/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center shrink-0',
                      t.type === 'income'
                        ? 'bg-sage text-sage-ink'
                        : 'bg-blush-soft text-blush-ink'
                    )}
                  >
                    {t.type === 'income' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{t.title}</p>
                    <p className="text-[11px] text-ink-muted">
                      {t.category} · {formatShortDate(t.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      t.type === 'income' ? 'text-sage-ink' : 'text-olive-ink'
                    )}
                  >
                    {t.type === 'income' ? '+' : '−'}
                    {formatINR(t.amount)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="text-ink-muted hover:text-blush-ink p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
