# aangan. 🌷

> Make room for the life you're building.

A warm, private, mobile-first **Progressive Web App (PWA)** designed like a calm paper journal — bringing together your daily priorities, progress-of-the-day bar, structured timeline, progress-filled habits, calm finance tracker (₹), spiritual rituals, private journal, cathartic rant space, Instagram/LinkedIn creator studio (+ Gurgaon brand collab CRM), and Hive product HQ.

## Run locally

```bash
cd ~/Desktop/aangan
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Push to GitHub & deploy on Vercel

```bash
cd ~/Desktop/aangan
git init
git add .
git commit -m "Initial build of aangan."
gh repo create aangan --private --source=. --remote=origin --push
```

(Or create an empty `aangan` repo on GitHub and run `git remote add origin <url> && git branch -M main && git push -u origin main`.)

Then connect the `aangan` repo in [vercel.com](https://vercel.com) → **New Project** → **Deploy**.

## Use it like an app on your phone

- **iPhone (Safari):** open your Vercel URL → Share → **Add to Home Screen** → Add.
- **Android (Chrome):** open your Vercel URL → ⋮ → **Add to Home screen** / **Install app**.

## Optional: Sync between phone & laptop with Supabase

Without Supabase, Aangan saves immediately in your browser (`localStorage`) with one-tap JSON backup/restore in **Settings**.

Whenever you want live cloud sync & private login:
1. Create a free project at [supabase.com](https://supabase.com).
2. Paste and run `supabase/schema.sql` in **SQL Editor**.
3. Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into Vercel **Environment Variables** (and `.env.local` locally), then redeploy.
4. Sign in via magic email link inside **Settings & Sync**.
