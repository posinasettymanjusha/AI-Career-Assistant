-- Add new columns to job_descriptions for custom jobs and templates
ALTER TABLE job_descriptions
  ADD COLUMN IF NOT EXISTS employment_type text,
  ADD COLUMN IF NOT EXISTS salary text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS industry text,
  ADD COLUMN IF NOT EXISTS is_template boolean DEFAULT false;

-- Add new columns to ats_results for detailed reports
ALTER TABLE ats_results
  ADD COLUMN IF NOT EXISTS missing_keywords jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS missing_certifications jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS strengths jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS weaknesses jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS hiring_probability text;