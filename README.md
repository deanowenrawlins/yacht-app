# Yacht Maintenance

A simple mobile app for yacht engineers to track maintenance, one boat at a time.
Built with Expo (React Native) and Supabase.

## Stack

- **Expo (React Native + TypeScript)** — one codebase for iPhone and Android
- **Supabase** — Postgres database, auth, and file storage for photos
- **React Navigation** — bottom tabs (Home / Machinery / Tasks / Logbook) inside
  a root stack that gates on auth and on the currently selected boat

## Project structure

```
App.tsx                     app entry: providers + navigation container
src/
  navigation/                RootNavigator (auth + boat gate) and MainTabs
  screens/                   one file per screen
  components/                BigButton, PriorityPill, PhotoPicker, cards, etc.
  hooks/                     useAuth (Supabase session), useCurrentBoat (active boat)
  lib/
    supabase.ts              Supabase client
    photos.ts                uploads a picked photo to Supabase Storage
    api/                     typed query functions per table (boats, machinery, tasks, logbook)
  theme/                     colors (priority color coding), spacing, font sizes
  types/database.ts          TypeScript types matching the Supabase schema
supabase/migrations/0001_init.sql   database schema, RLS policies, storage bucket
```

## Data model

- **boats** — one row per boat, owned by a user
- **machinery** — engines, pumps, generators, etc. belonging to a boat (icon + photo)
- **tasks** — maintenance tasks with a `priority`: `critical` (red), `soon` (yellow),
  `can_wait` (blue), `done` (green)
- **logbook_entries** — populated automatically by a database trigger whenever a
  task's priority flips to `done` (and removed again if it's reopened)

Row Level Security restricts every table to boats owned by the signed-in user.

## Setup

1. **Create a Supabase project** at https://supabase.com.
2. **Run the migration**: paste `supabase/migrations/0001_init.sql` into the
   Supabase SQL editor and run it (or apply it with the Supabase CLI). This
   creates the tables, the auto-logbook trigger, RLS policies, and a public
   `photos` storage bucket.
3. **Copy your API keys**: Project Settings → API → Project URL and anon key.
4. **Configure the app**:
   ```
   cp .env.example .env
   # then fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
   ```
5. **Install and run**:
   ```
   npm install
   npm run start   # then press i / a for iOS / Android, or scan the QR code with Expo Go
   ```

## What's implemented

- Email/password auth
- Add a boat, switch between boats
- Add machinery (name, category/icon, photo, notes)
- Add tasks (title, priority, linked machinery, photo, notes), filter by priority
- Mark a task done → auto-appears in the Logbook
- Home screen surfacing only what needs attention (critical + soon)

## Design notes

Priority color coding is centralized in `src/theme/theme.ts`
(`priorityColor`, `priorityLabel`) — red/yellow/blue/green map to
critical/soon/can_wait/done everywhere (pills, list accents, filters).
Buttons and touch targets are large (`BigButton`, `touchTarget.minHeight`),
and every list item leads with a photo or icon before text.
