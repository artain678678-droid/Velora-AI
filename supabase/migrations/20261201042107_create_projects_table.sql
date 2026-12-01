/*
# Create projects table (single-tenant, no auth)

1. New Tables
- `projects`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) — display name of the creation
  - `type` (text, not null) — kind of creation: 'music' | 'story' | 'video'
  - `description` (text) — short summary (lyrics snippet, story idea, etc.)
  - `data` (jsonb, not null, default '{}') — generation payload (genre, scenes, timeline items, preview urls)
  - `created_at` (timestamp, default now())
  - `updated_at` (timestamp, default now())

2. Security
- Enable RLS on `projects`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the Data API can reach the table.
- Allow anon + authenticated CRUD because this app has no sign-in; all saved creations are intentionally shared within this single-tenant studio.
*/

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL,
  description text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON projects TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_projects" ON projects;
CREATE POLICY "anon_select_projects" ON projects FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_projects" ON projects;
CREATE POLICY "anon_insert_projects" ON projects FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_projects" ON projects;
CREATE POLICY "anon_update_projects" ON projects FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_projects" ON projects;
CREATE POLICY "anon_delete_projects" ON projects FOR DELETE
TO anon, authenticated USING (true);