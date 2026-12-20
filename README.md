# A❤️B Vibe — full-stack social app

React + Vite frontend, Supabase backend (auth, Postgres, storage, realtime).

## 1. Backend (once)
1. Create a project at https://supabase.com
2. Dashboard → **SQL Editor** → paste all of `supabase/schema.sql` → **Run** (safe to re-run).
3. Dashboard → **Authentication → URL Configuration**: add your site URL
   (e.g. `http://localhost:5173` and your deployed URL) to *Redirect URLs* — needed for password-reset links.

## 2. Frontend
```bash
cp .env.example .env     # paste your Project URL + anon key
npm install
npm run dev              # http://localhost:5173
npm run build            # production build
```

## What's included
- Auth: sign up, password login, email OTP, forgot/reset password
- Feed, posts (photo/video), likes, nested comments, stories (24h), reels
- Follow system, notifications, direct messages (text/image/voice, reactions, read receipts)
- Voice & video calls (WebRTC over Supabase Realtime)
- **Realtime**: online users (Presence), live messages, live notifications, live new posts and like counts
- **AI motion layer** (`src/ai/`): neural-network background, aurora, typewriter greeting,
  scroll-reveal, like-burst, count-up numbers, shimmer skeletons, animated story rings.
  Fully disabled automatically for users with "reduce motion" turned on.

## Email OTP setup (Supabase)

The app supports a six-digit email code for both signup confirmation and passwordless login.

1. In Supabase Dashboard, open **Authentication → Email Templates**.
2. In **Confirm signup**, use `{{ .Token }}` in the email body (not only `{{ .ConfirmationURL }}`).
3. In **Magic Link**, use `{{ .Token }}` in the email body (not only `{{ .ConfirmationURL }}`).
4. Save both templates. Keep email confirmation enabled if you want new users to verify their email.
5. In A❤️B Vibe, signup sends a code and then displays the OTP field. Email OTP login sends a code and verifies it.

Example body:

```html
<h2>Your A❤️B Vibe verification code</h2>
<p>Enter this code in the app:</p>
<h1>{{ .Token }}</h1>
<p>This code expires shortly. Do not share it.</p>
```

Never put a Supabase `service_role` or secret key in a Vite frontend `.env` file. Use the project URL and publishable/anon key only.
