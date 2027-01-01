'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  CalendarCheck2,
  Plus,
  Wallet,
  BookHeart,
  Flower2,
  Clapperboard,
  Rocket,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { useAangan } from '@/lib/store';
import { cn } from '@/lib/utils';
import { TulipMark } from './Doodles';
import { QuickAddModal } from './QuickAddModal';

const SIDEBAR_LINKS = [
  { href: '/', label: 'Today', icon: Home, activeClass: 'bg-butter text-butter-ink border-butter-deep/35' },
  { href: '/plan', label: 'Planner & Habits', icon: CalendarCheck2, activeClass: 'bg-sage text-sage-ink border-sage-deep/35' },
  { href: '/money', label: 'Money', icon: Wallet, activeClass: 'bg-sky-paper text-sky-ink border-sky-deep/35' },
  { href: '/write', label: 'Journal & Rant', icon: BookHeart, activeClass: 'bg-blush text-blush-ink border-blush-deep/35' },
  { href: '/rituals', label: 'Rituals', icon: Flower2, activeClass: 'bg-lilac text-lilac-ink border-lilac-deep/35' },
  { href: '/create', label: 'Create Studio', icon: Clapperboard, activeClass: 'bg-peach text-peach-ink border-peach-deep/35' },
  { href: '/hive', label: 'Build — Hive', icon: Rocket, activeClass: 'bg-sage text-sage-ink border-sage-deep/35' },
  { href: '/settings', label: 'Settings & Sync', icon: Settings, activeClass: 'bg-butter-soft text-butter-ink border-butter-deep/30' },
];

const MOBILE_MORE = [
  { href: '/rituals', label: 'Rituals', desc: 'Mantras, prayer & gentle habits', icon: Flower2, chip: 'bg-lilac text-lilac-ink' },
  { href: '/create', label: 'Create Studio', desc: 'Ideas, scripts & Gurgaon collabs', icon: Clapperboard, chip: 'bg-peach text-peach-ink' },
  { href: '/hive', label: 'Build — Hive', desc: 'Product roadmap & founder notes', icon: Rocket, chip: 'bg-sage text-sage-ink' },
  { href: '/settings', label: 'Settings & Sync', desc: 'Backup, Supabase & install PWA', icon: Settings, chip: 'bg-butter text-butter-ink' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { openQuickAdd, toast, state, syncStatus } = useAangan();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-taupe-soft/80 bg-gradient-to-b from-ivory-50/95 via-ivory-50/90 to-peach-soft/45 backdrop-blur-sm px-5 py-6 justify-between">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <TulipMark className="w-8 h-8" />
            <div>
              <span className="font-serif italic text-3xl font-semibold leading-none text-olive-ink tracking-tight">
                aangan.
              </span>
              <p className="text-[10px] tracking-[0.14em] uppercase text-peach-ink/80 font-medium mt-0.5">
                {state.profile.city || 'home'}
              </p>
            </div>
          </Link>

          <button
            onClick={() => openQuickAdd('task')}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-peach-deep to-blush-deep text-ivory-50 py-2.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 shadow-paper hover:brightness-105 active:scale-[0.98] transition"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Quick add
          </button>

          <nav className="mt-6 space-y-1">
            {SIDEBAR_LINKS.map(({ href, label, icon: Icon, activeClass }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm border transition',
                    active
                      ? `${activeClass} font-semibold shadow-sm`
                      : 'border-transparent text-ink-soft hover:bg-ivory-200/75 hover:text-olive-ink'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-blush-soft via-peach-soft/80 to-butter-soft/75 border border-blush-deep/25 p-3.5">
          <p className="font-hand text-lg text-blush-ink leading-tight">
            &ldquo;{state.profile.tagline}&rdquo;
          </p>
          <p className="mt-2 text-[11px] text-ink-muted flex items-center gap-1.5">
            <span
              className={cn(
                'inline-block w-2 h-2 rounded-full',
                syncStatus === 'synced'
                  ? 'bg-sage-deep'
                  : syncStatus === 'syncing'
                    ? 'bg-butter-deep animate-pulse'
                    : syncStatus === 'error'
                      ? 'bg-blush-deep'
                      : 'bg-peach-deep'
              )}
            />
            {syncStatus === 'synced'
              ? 'Synced to cloud'
              : syncStatus === 'syncing'
                ? 'Syncing...'
                : syncStatus === 'error'
                  ? 'Sync error (check Settings)'
                  : syncStatus === 'signed-out'
                    ? 'Local (sign in to sync)'
                    : 'Saved on this device'}
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 safe-top bg-ivory/85 backdrop-blur-md border-b border-taupe-soft/60 px-4 pb-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <TulipMark className="w-6 h-6" />
          <span className="font-serif italic text-2xl font-semibold text-olive-ink tracking-tight">
            aangan.
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/rituals"
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-medium border flex items-center gap-1 transition',
              isActive('/rituals')
                ? 'bg-lilac border-lilac-deep/35 text-lilac-ink'
                : 'bg-lilac-soft/80 border-lilac-deep/20 text-lilac-ink'
            )}
          >
            <Flower2 className="w-3.5 h-3.5" />
            Rituals
          </Link>
          <button
            onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 rounded-full bg-peach-soft border border-peach-deep/25 flex items-center justify-center text-peach-ink active:scale-95 transition"
            aria-label="More spaces"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-28 lg:pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7">
          {children}
        </div>
      </main>

      {/* Mobile Floating Pill Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 pb-3 safe-bottom pointer-events-none">
        <div className="pointer-events-auto mx-auto max-w-md rounded-full bg-ivory-50/95 backdrop-blur-md border border-taupe-soft shadow-pill px-2 py-1.5 flex items-center justify-between">
          <MobileNavItem href="/" icon={Home} label="Today" active={isActive('/')} activeClass="bg-butter text-butter-ink" />
          <MobileNavItem
            href="/plan"
            icon={CalendarCheck2}
            label="Plan"
            active={isActive('/plan')}
            activeClass="bg-sage text-sage-ink"
          />

          <button
            onClick={() => openQuickAdd('task')}
            aria-label="Quick add"
            className="-mt-5 w-[54px] h-[54px] rounded-full bg-gradient-to-br from-peach-deep to-blush-deep border-2 border-ivory-50 text-ivory-50 shadow-paper-lg flex items-center justify-center active:scale-95 transition"
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </button>

          <MobileNavItem
            href="/money"
            icon={Wallet}
            label="Money"
            active={isActive('/money')}
            activeClass="bg-sky-paper text-sky-ink"
          />
          <MobileNavItem
            href="/write"
            icon={BookHeart}
            label="Write"
            active={isActive('/write')}
            activeClass="bg-blush text-blush-ink"
          />
        </div>
      </nav>

      {/* Mobile More Spaces Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-olive-ink/35 backdrop-blur-[2px] flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-[82%] max-w-xs bg-ivory h-full p-5 shadow-paper-lg border-l border-taupe-soft flex flex-col justify-between safe-top safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <TulipMark className="w-6 h-6" />
                  <span className="font-serif italic text-2xl font-semibold text-olive-ink">
                    more spaces
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-ivory-200 flex items-center justify-center text-ink-soft"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5">
                {MOBILE_MORE.map(({ href, label, desc, icon: Icon, chip }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      'flex items-start gap-3 p-3.5 rounded-2xl border transition',
                      isActive(href)
                        ? 'bg-sage-soft border-sage-deep/35 text-sage-ink'
                        : 'bg-ivory-50 border-taupe-soft/75 text-ink hover:bg-peach-soft/40'
                    )}
                  >
                    <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', chip)}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-xs text-ink-muted">{desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <p className="font-hand text-lg text-center text-peach-ink">
              Make room for the life you&apos;re building.
            </p>
          </div>
        </div>
      )}

      {/* Quick Add Modal */}
      <QuickAddModal />

      {/* Gentle Toast */}
      {toast && (
        <div className="fixed top-16 lg:top-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-olive-ink text-butter-soft text-xs font-medium px-4 py-2 shadow-paper-lg animate-soft-pop border border-butter/30">
          {toast}
        </div>
      )}
    </div>
  );
}

function MobileNavItem({
  href,
  icon: Icon,
  label,
  active,
  activeClass,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  activeClass: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-full text-[10px] font-semibold transition min-w-[54px]',
        active ? activeClass : 'text-ink-muted hover:text-ink'
      )}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </Link>
  );
}
