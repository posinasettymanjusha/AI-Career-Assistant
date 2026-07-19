/*
# CareerPilot AI - Core Schema

1. Overview
Creates the full data model for CareerPilot AI, an AI-powered career
assistant. All tables are owner-scoped (per authenticated user) and
protected with Row Level Security policies.

2. New Tables
- `profiles`           : one row per user, stores career profile data
- `resumes`            : uploaded resume metadata
- `parsed_resumes`     : AI-extracted structured resume data (1:1 with resumes)
- `job_descriptions`   : analyzed job descriptions
- `ats_results`        : resume match + ATS scores per resume/job pair
- `cover_letters`      : generated cover letters
- `dream_company_analysis` : gap analysis for target companies
- `applications`       : tracked job applications

3. Security
- RLS enabled on every table.
- Owner-scoped CRUD policies (select/insert/update/delete) for authenticated
  users using auth.uid() = user_id.
- Owner columns default to auth.uid() so inserts that omit user_id succeed.
- Child tables (parsed_resumes, ats_results) scope via parent ownership
  through resumes / job_descriptions.

4. Notes
- JSONB columns are used for flexible AI output (skills, projects, etc.).
- Cascade deletes keep the tree clean when a user or resume is removed.
- Timestamps default to now().
*/

-- profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  phone text,
  location text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  professional_summary text,
  career_interest text,
  resume_headline text,
  skills jsonb DEFAULT '[]'::jsonb,
  education jsonb DEFAULT '[]'::jsonb,
  experience jsonb DEFAULT '[]'::jsonb,
  projects jsonb DEFAULT '[]'::jsonb,
  certifications jsonb DEFAULT '[]'::jsonb,
  languages jsonb DEFAULT '[]'::jsonb,
  profile_completion_percentage int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profiles" ON profiles;
CREATE POLICY "select_own_profiles" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_profiles" ON profiles;
CREATE POLICY "insert_own_profiles" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_profiles" ON profiles;
CREATE POLICY "update_own_profiles" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_profiles" ON profiles;
CREATE POLICY "delete_own_profiles" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- resumes
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text,
  file_size bigint,
  upload_date timestamptz DEFAULT now(),
  status text DEFAULT 'uploaded'
);
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_resumes" ON resumes;
CREATE POLICY "select_own_resumes" ON resumes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_resumes" ON resumes;
CREATE POLICY "insert_own_resumes" ON resumes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_resumes" ON resumes;
CREATE POLICY "update_own_resumes" ON resumes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_resumes" ON resumes;
CREATE POLICY "delete_own_resumes" ON resumes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- parsed_resumes (1:1 with resumes)
CREATE TABLE IF NOT EXISTS parsed_resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id uuid NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  email text,
  phone text,
  skills jsonb DEFAULT '[]'::jsonb,
  education jsonb DEFAULT '[]'::jsonb,
  experience jsonb DEFAULT '[]'::jsonb,
  projects jsonb DEFAULT '[]'::jsonb,
  certifications jsonb DEFAULT '[]'::jsonb,
  languages jsonb DEFAULT '[]'::jsonb,
  achievements jsonb DEFAULT '[]'::jsonb,
  confidence jsonb DEFAULT '{}'::jsonb,
  parser_version text DEFAULT 'mock-v1',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE parsed_resumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_parsed_resumes" ON parsed_resumes;
CREATE POLICY "select_own_parsed_resumes" ON parsed_resumes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_parsed_resumes" ON parsed_resumes;
CREATE POLICY "insert_own_parsed_resumes" ON parsed_resumes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_parsed_resumes" ON parsed_resumes;
CREATE POLICY "update_own_parsed_resumes" ON parsed_resumes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_parsed_resumes" ON parsed_resumes;
CREATE POLICY "delete_own_parsed_resumes" ON parsed_resumes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- job_descriptions
CREATE TABLE IF NOT EXISTS job_descriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text,
  job_title text,
  job_description text,
  required_skills jsonb DEFAULT '[]'::jsonb,
  preferred_skills jsonb DEFAULT '[]'::jsonb,
  responsibilities jsonb DEFAULT '[]'::jsonb,
  experience_required text,
  education_required text,
  technologies jsonb DEFAULT '[]'::jsonb,
  keywords jsonb DEFAULT '[]'::jsonb,
  soft_skills jsonb DEFAULT '[]'::jsonb,
  job_summary text,
  difficulty_level text,
  analysis_date timestamptz DEFAULT now()
);
ALTER TABLE job_descriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_job_descriptions" ON job_descriptions;
CREATE POLICY "select_own_job_descriptions" ON job_descriptions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_job_descriptions" ON job_descriptions;
CREATE POLICY "insert_own_job_descriptions" ON job_descriptions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_job_descriptions" ON job_descriptions;
CREATE POLICY "update_own_job_descriptions" ON job_descriptions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_job_descriptions" ON job_descriptions;
CREATE POLICY "delete_own_job_descriptions" ON job_descriptions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ats_results
CREATE TABLE IF NOT EXISTS ats_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES resumes(id) ON DELETE CASCADE,
  job_id uuid REFERENCES job_descriptions(id) ON DELETE CASCADE,
  resume_match_score int,
  ats_score int,
  matching_skills jsonb DEFAULT '[]'::jsonb,
  missing_skills jsonb DEFAULT '[]'::jsonb,
  recommendations jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE ats_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_ats_results" ON ats_results;
CREATE POLICY "select_own_ats_results" ON ats_results FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_ats_results" ON ats_results;
CREATE POLICY "insert_own_ats_results" ON ats_results FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_ats_results" ON ats_results;
CREATE POLICY "update_own_ats_results" ON ats_results FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_ats_results" ON ats_results;
CREATE POLICY "delete_own_ats_results" ON ats_results FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- cover_letters
CREATE TABLE IF NOT EXISTS cover_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id uuid REFERENCES job_descriptions(id) ON DELETE SET NULL,
  company_name text,
  job_role text,
  cover_letter text,
  generated_date timestamptz DEFAULT now()
);
ALTER TABLE cover_letters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_cover_letters" ON cover_letters;
CREATE POLICY "select_own_cover_letters" ON cover_letters FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_cover_letters" ON cover_letters;
CREATE POLICY "insert_own_cover_letters" ON cover_letters FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_cover_letters" ON cover_letters;
CREATE POLICY "update_own_cover_letters" ON cover_letters FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_cover_letters" ON cover_letters;
CREATE POLICY "delete_own_cover_letters" ON cover_letters FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- dream_company_analysis
CREATE TABLE IF NOT EXISTS dream_company_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text,
  current_skills jsonb DEFAULT '[]'::jsonb,
  missing_skills jsonb DEFAULT '[]'::jsonb,
  recommended_courses jsonb DEFAULT '[]'::jsonb,
  recommended_projects jsonb DEFAULT '[]'::jsonb,
  recommended_certifications jsonb DEFAULT '[]'::jsonb,
  career_roadmap jsonb DEFAULT '[]'::jsonb,
  career_readiness_score int,
  estimated_timeline text,
  analysis_date timestamptz DEFAULT now()
);
ALTER TABLE dream_company_analysis ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_dream_company_analysis" ON dream_company_analysis;
CREATE POLICY "select_own_dream_company_analysis" ON dream_company_analysis FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_dream_company_analysis" ON dream_company_analysis;
CREATE POLICY "insert_own_dream_company_analysis" ON dream_company_analysis FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_dream_company_analysis" ON dream_company_analysis;
CREATE POLICY "update_own_dream_company_analysis" ON dream_company_analysis FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_dream_company_analysis" ON dream_company_analysis;
CREATE POLICY "delete_own_dream_company_analysis" ON dream_company_analysis FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- applications
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text,
  job_role text,
  application_status text DEFAULT 'Applied',
  date_applied timestamptz DEFAULT now(),
  notes text
);
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_applications" ON applications;
CREATE POLICY "select_own_applications" ON applications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_applications" ON applications;
CREATE POLICY "insert_own_applications" ON applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_applications" ON applications;
CREATE POLICY "update_own_applications" ON applications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_applications" ON applications;
CREATE POLICY "delete_own_applications" ON applications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_parsed_resumes_resume_id ON parsed_resumes(resume_id);
CREATE INDEX IF NOT EXISTS idx_job_descriptions_user_id ON job_descriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_ats_results_user_id ON ats_results(user_id);
CREATE INDEX IF NOT EXISTS idx_cover_letters_user_id ON cover_letters(user_id);
CREATE INDEX IF NOT EXISTS idx_dream_company_analysis_user_id ON dream_company_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);