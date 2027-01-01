'use client';

import React, { useRef, useState } from 'react';
import {
  Cloud,
  Download,
  Upload,
  Smartphone,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useAangan } from '@/lib/store';

export function SettingsView() {
  const {
    state,
    updateProfile,
    exportJSON,
    importJSON,
    resetToDemo,
    clearAllData,
    cloudEnabled,
    syncStatus,
    syncError,
    lastSyncedAt,
    cloudUserEmail,
    syncNow,
    signInWithMagicLink,
    signOutCloud,
    showToast,
  } = useAangan();

  const fileRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJSON(String(reader.result || ''));
      if (!ok) showToast('Could not read that backup file');
    };
    reader.readAsText(file);
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const res = await signInWithMagicLink(email.trim());
    setAuthMsg(res.message);
  };

  return (
    <div className="space-y-5 animate-float-up">
      <header>
        <p className="font-hand text-xl text-sage-ink leading-none">your corner</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-olive-ink">
          Settings, sync &amp; install.
        </h1>
      </header>

      {/* Profile */}
      <section className="paper-card p-5 space-y-3">
        <h2 className="font-serif text-xl font-semibold text-olive-ink">
          Personal details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-ink-muted">Your name</label>
            <input
              className="soft-input mt-1"
              value={state.profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-[11px] text-ink-muted">City</label>
            <input
              className="soft-input mt-1"
              value={state.profile.city}
              onChange={(e) => updateProfile({ city: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="text-[11px] text-ink-muted">Personal tagline</label>
          <input
            className="soft-input mt-1"
            value={state.profile.tagline}
            onChange={(e) => updateProfile({ tagline: e.target.value })}
          />
        </div>
      </section>

      {/* Install as Phone App (PWA) */}
      <section className="paper-card-crisp p-5 space-y-3 bg-gradient-to-br from-sage-soft/55 via-ivory-50 to-butter-soft/45">
        <div className="flex items-center gap-2 text-olive-ink">
          <Smartphone className="w-5 h-5" />
          <h2 className="font-serif text-xl font-semibold">
            Put aangan. on your phone home screen
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ink-soft">
          <div className="rounded-2xl bg-ivory-50/90 border border-taupe-soft/60 p-3.5 space-y-1">
            <p className="font-semibold text-olive-ink">iPhone (Safari)</p>
            <p>1. Open your Vercel link in Safari.</p>
            <p>2. Tap the Share icon at the bottom.</p>
            <p>3. Tap &ldquo;Add to Home Screen&rdquo; → Add.</p>
          </div>
          <div className="rounded-2xl bg-ivory-50/90 border border-taupe-soft/60 p-3.5 space-y-1">
            <p className="font-semibold text-olive-ink">Android (Chrome)</p>
            <p>1. Open your Vercel link in Chrome.</p>
            <p>2. Tap the 3-dot menu at the top.</p>
            <p>3. Tap &ldquo;Add to Home screen&rdquo; or &ldquo;Install app&rdquo;.</p>
          </div>
        </div>
      </section>

      {/* Optional Supabase Cloud Sync */}
      <section className="paper-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-olive-ink">
            <Cloud className="w-5 h-5" />
            <h2 className="font-serif text-xl font-semibold">
              Cloud sync (optional Supabase)
            </h2>
          </div>
          <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[10px] font-medium text-ink-soft capitalize">
            {syncStatus}
          </span>
        </div>

        {cloudEnabled ? (
          cloudUserEmail ? (
            <div className="space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-ink-soft">
                    Signed in as <strong className="text-olive-ink">{cloudUserEmail}</strong>
                  </p>
                  {lastSyncedAt && (
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      Last synced at {lastSyncedAt} · auto-syncs when you open this tab
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => syncNow()}
                    className="soft-pill-btn bg-sage border border-sage-deep/30 text-sage-ink text-xs py-1.5 px-3"
                  >
                    Sync now
                  </button>
                  <button
                    onClick={() => signOutCloud()}
                    className="soft-pill-btn bg-ivory-200 text-xs py-1.5 px-3"
                  >
                    Sign out
                  </button>
                </div>
              </div>
              {syncError && (
                <div className="rounded-2xl bg-blush-soft border border-blush-deep/35 p-3 text-blush-ink text-[11px]">
                  <strong>Sync error:</strong> {syncError}
                  {syncError.toLowerCase().includes('aangan_state') && (
                    <p className="mt-1">
                      Run <code>supabase/schema.sql</code> in your Supabase SQL Editor first.
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleMagicLink} className="space-y-2">
              <p className="text-xs text-ink-soft">
                Sign in with a magic email link to sync your phone &amp; laptop.
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  className="soft-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button
                  type="submit"
                  className="rounded-2xl bg-olive-ink text-ivory-50 px-4 text-xs font-medium shrink-0"
                >
                  Send link
                </button>
              </div>
              {authMsg && <p className="text-xs text-sage-ink">{authMsg}</p>}
            </form>
          )
        ) : (
          <div className="text-xs text-ink-soft space-y-1.5 leading-relaxed">
            <p>
              Right now everything is saved locally in this browser. To sync between
              your phone and laptop (free tier):
            </p>
            <p>1. Create a free project at supabase.com.</p>
            <p>2. Run <code>supabase/schema.sql</code> in the SQL Editor.</p>
            <p>
              3. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in Vercel Environment Variables.
            </p>
          </div>
        )}
      </section>

      {/* Backup & Reset */}
      <section className="paper-card p-5 space-y-3">
        <h2 className="font-serif text-xl font-semibold text-olive-ink">
          Backups &amp; reset
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportJSON}
            className="soft-pill-btn bg-sage border border-sage-deep/30 text-sage-ink text-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="soft-pill-btn bg-ivory-50 border border-taupe-soft text-ink text-xs"
          >
            <Upload className="w-3.5 h-3.5" /> Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => {
              if (confirm('Restore starter sample data? This replaces current local items.'))
                resetToDemo();
            }}
            className="soft-pill-btn bg-butter-soft border border-butter-deep/30 text-butter-ink text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restore demo
          </button>
          <button
            onClick={() => {
              if (confirm('Clear all entries and start with a completely blank aangan.?'))
                clearAllData();
            }}
            className="soft-pill-btn bg-blush-soft border border-blush-deep/30 text-blush-ink text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" /> Start blank
          </button>
        </div>
      </section>
    </div>
  );
}
