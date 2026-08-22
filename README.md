# MediTrack

> This project prompt was shared by **Prathamesh Sir**.

**MediTrack** is a personal medicine & prescription manager. It helps you track
your medications, log doses, get automatic refill alerts, and ask an AI
assistant questions about your own medicine cabinet.

## Project overview

- **Auth**: Supabase Authentication (email/password) with protected routes.
- **CRUD**: Full create/read/update/delete on medications, plus dose logging
  (auto-generated daily schedule + manual override).
- **Groq Vision**: Photograph a prescription slip or medicine strip; the AI
  reads the medicine name and dosage and pre-fills the "Add medication" form.
- **Groq AI (text)**: A chat assistant that answers questions like *"what's
  low on stock?"* or *"what's my schedule today?"* using your real data.
- **Resend**: Automatic low-stock refill alert emails, plus an on-demand
  "email me a summary" button.
- **Analytics Dashboard**: Built with Recharts — adherence (taken vs missed),
  a 7-day trend line, and stock levels vs refill threshold.
- **Landing page**: Marketing page with light/dark mode toggle (in-app navbar).

## Tech stack

| Layer      | Choice                                              |
|------------|------------------------------------------------------|
| Frontend   | React + Vite + TypeScript + Tailwind CSS + React Router |
| Backend    | Supabase (Postgres, Auth, Row Level Security, Edge Functions) |
| AI         | Groq AI (text) + Groq Vision (image), called from Edge Functions |
| Email      | Resend, called from Edge Functions |
| Charts     | Recharts |
| Deployment | Vercel |

## Screenshots

> Add screenshots here after running the app locally:
> `/` Landing page, `/dashboard` Today view, `/medications` CRUD list + Add
> Medication modal (with the Scan feature), `/analytics` charts.

```
docs/screenshots/landing.png
docs/screenshots/dashboard.png
docs/screenshots/medications.png
docs/screenshots/analytics.png
```

---

## Setup

### 1. Create a new Supabase project

⚠️ Create a **new** Supabase project for this Major Project — do not reuse a
Micro/Minor project.

In your new project:

1. Go to **SQL Editor** and run the contents of `supabase/migrations/001_init.sql`.
   This creates the `medications`, `dose_logs`, and `refill_alerts_log` tables
   with Row Level Security policies already attached.
2. Go to **Authentication → Providers** and, for easier local development,
   **disable "Confirm email"**.
3. Go to **Project Settings → API** and copy your **Project URL** and
   **anon public key**.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Deploy the Edge Functions

Install the Supabase CLI if you don't have it, then from the project root:

```bash
supabase login
supabase link --project-ref your-project-ref

# Set secrets used by the edge functions
supabase secrets set GROQ_API_KEY=your-groq-api-key
supabase secrets set RESEND_API_KEY=your-resend-api-key
supabase secrets set RESEND_FROM_EMAIL="MediTrack <onboarding@resend.dev>"

# Deploy each function
supabase functions deploy scan-prescription
supabase functions deploy chat-assistant
supabase functions deploy send-refill-alert
supabase functions deploy send-summary-email
supabase functions deploy generate-scheduled-doses
```

Get a free Groq API key at https://console.groq.com/keys and a free Resend
API key at https://resend.com/api-keys. Resend's sandbox `onboarding@resend.dev`
sender works without domain verification for testing.

### 4. Install dependencies and run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`. Sign up, add a medication, and try:
- Scanning a photo of a medicine strip/prescription (Groq Vision)
- The chat bubble in the bottom-right (Groq AI)
- Marking a dose "taken" enough times to drop below the refill threshold
  (triggers a Resend email)
- The "Email me a summary" button on the dashboard

### 5. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add the same two environment variables (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`) in the Vercel project settings, then redeploy:

```bash
vercel --prod
```

### 6. Push to GitHub

```bash
git init
git add .
git commit -m "MediTrack: personal medicine & prescription manager"
git branch -M main
git remote add origin https://github.com/<your-username>/meditrack.git
git push -u origin main
```

---

## Project structure

```
src/
  lib/supabaseClient.ts       Supabase client
  contexts/AuthContext.tsx    Auth state provider
  components/                 ProtectedRoute, Navbar, MedicationCard,
                               MedicationForm (with Groq Vision scan), ChatWidget
  hooks/                       useMedications, useDoseLogs (CRUD + schedule logic)
  pages/                       Landing, Login, Signup, Dashboard, Medications, Analytics
supabase/
  migrations/001_init.sql      Tables + RLS policies
  functions/
    scan-prescription/         Groq Vision → extracts name + dosage from a photo
    chat-assistant/             Groq AI → answers questions using the user's data
    send-refill-alert/          Resend → low-stock email (de-duplicated per 24h)
    send-summary-email/         Resend → on-demand schedule + stock summary email
    generate-scheduled-doses/   Optional cron job to pre-generate daily schedules
```

## Notes

- Row Level Security ensures every user only ever sees their own medications
  and dose logs — this is enforced at the database level, not just in the UI.
- The daily dose schedule is generated client-side on load
  (`ensureTodayScheduled`) as well as available as a cron-able Edge Function
  (`generate-scheduled-doses`) if you want it to run server-side on a timer.
- Live URL: _add your deployed Vercel URL here after deploying_.
