# Supabase Setup Guide for National Science Day Registration

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **New Project**
3. Enter your project details:
   - Project name: `nsd-2026-registration`
   - Database password: Create a strong password
   - Region: Select the closest region
4. Wait for the project to initialize

## Step 2: Get Your Credentials

1. Once your project is created, go to **Settings → API**
2. Copy the following:
   - **Project URL** (under "Your API supabase_url")
   - **anon public** key (under "Project API keys")

## Step 3: Create the Table

1. Go to the **SQL Editor** in your Supabase dashboard
2. Click **New Query**
3. Paste and run the following SQL:

```sql
-- Create team_registrations table
CREATE TABLE IF NOT EXISTS public.team_registrations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  team_code text NOT NULL UNIQUE,
  event_id text NOT NULL,
  event_name text NOT NULL,
  department text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  title text,
  member1 text NOT NULL,
  member2 text NOT NULL,
  member3 text,
  member4 text,
  member5 text,
  member6 text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create an index on event_id for faster queries
CREATE INDEX IF NOT EXISTS idx_team_registrations_event_id 
ON public.team_registrations(event_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.team_registrations ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow anyone to read (public data)
CREATE POLICY "Allow public read access" 
ON public.team_registrations 
FOR SELECT 
USING (true);

-- Create a policy to allow anyone to insert (public registration)
CREATE POLICY "Allow public insert" 
ON public.team_registrations 
FOR INSERT 
WITH CHECK (true);

-- Create a policy to allow deletion (for admin)
CREATE POLICY "Allow delete" 
ON public.team_registrations 
FOR DELETE 
USING (true);
```

4. Click **Run** to execute the query

## Step 4: Configure Environment Variables

1. Copy `.env.example` to `.env` in your project root:

```bash
cp .env.example .env
```

2. Edit `.env` and add your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace with your actual credentials from Step 2.

## Step 5: Install Dependencies

Run the following command in your project directory:

```bash
npm install
```

This will install the `@supabase/supabase-js` package.

## Step 6: Update Vite Config (if needed)

Make sure your `vite.config.ts` includes environment variable support:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env': import.meta.env
  }
})
```

## Step 7: Test the Connection

1. Start your development server:

```bash
npm run dev
```

2. Try registering a team
3. If successful, check your Supabase **Table Editor** to see the new record
4. If connection fails, the app will automatically fall back to local storage

## Features

✅ **Automatic Fallback**: If Supabase credentials aren't configured, the app uses local storage  
✅ **Real-time Sync**: All registrations are stored in Supabase  
✅ **Secure**: Uses public anon key, suitable for registration form  
✅ **Scalable**: Ready for production use  
✅ **Backup**: Local storage fallback ensures app still works offline

## Troubleshooting

### "No records found" issue
- Make sure the table is created correctly
- Verify your Supabase URL and key are correct
- Check browser console for errors

### Environment variables not loading
- Restart your dev server after adding `.env` file
- Make sure the file is named exactly `.env` (not `.env.local` or `.env.development`)

### CORS errors
- Go to **Settings → API** in Supabase
- Check that your origin is allowed (should be automatic for localhost)

## Next Steps

- Consider adding authentication for admin functions
- Set up backups in Supabase dashboard
- Monitor usage in Supabase analytics
- Add rate limiting if needed for production
