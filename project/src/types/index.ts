// ============================================================
// CareerPilot AI — Domain Types
// ============================================================

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  professional_summary: string | null;
  career_interest: string | null;
  resume_headline: string | null;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: string[];
  profile_completion_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  details?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  year: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string | null;
  file_size: number | null;
  upload_date: string;
  status: string;
}

export interface ParsedResume {
  id: string;
  resume_id: string;
  user_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: string[];
  achievements: string[];
  confidence: Record<string, number>;
  parser_version: string;
  created_at: string;
}

export interface JobDescription {
  id: string;
  user_id: string;
  company_name: string | null;
  job_title: string | null;
  job_description: string | null;
  required_skills: string[];
  preferred_skills: string[];
  responsibilities: string[];
  experience_required: string | null;
  education_required: string | null;
  technologies: string[];
  keywords: string[];
  soft_skills: string[];
  job_summary: string | null;
  difficulty_level: string | null;
  employment_type: string | null;
  salary: string | null;
  location: string | null;
  industry: string | null;
  is_template: boolean | null;
  analysis_date: string;
}

export interface AtsResult {
  id: string;
  user_id: string;
  resume_id: string | null;
  job_id: string | null;
  resume_match_score: number | null;
  ats_score: number | null;
  matching_skills: string[];
  missing_skills: string[];
  missing_keywords: string[] | null;
  missing_certifications: string[] | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  hiring_probability: string | null;
  recommendations: Recommendation[];
  created_at: string;
}

export interface Recommendation {
  title: string;
  reason: string;
  action: string;
}

export interface CoverLetter {
  id: string;
  user_id: string;
  job_id: string | null;
  company_name: string | null;
  job_role: string | null;
  cover_letter: string | null;
  generated_date: string;
}

export interface DreamCompanyAnalysis {
  id: string;
  user_id: string;
  company_name: string | null;
  current_skills: string[];
  missing_skills: string[];
  recommended_courses: CourseRecommendation[];
  recommended_projects: string[];
  recommended_certifications: string[];
  career_roadmap: RoadmapStep[];
  career_readiness_score: number | null;
  estimated_timeline: string | null;
  analysis_date: string;
}

export interface CourseRecommendation {
  name: string;
  platform: string;
  url: string;
}

export interface RoadmapStep {
  step: string;
  topic: string;
  description: string;
}

export interface Application {
  id: string;
  user_id: string;
  company_name: string | null;
  job_role: string | null;
  application_status: string;
  date_applied: string;
  notes: string | null;
}

export interface AuthUser {
  id: string;
  email: string | null;
}

// AI service response types
export interface ParsedResumeResult {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: string[];
  achievements: string[];
  confidence: Record<string, number>;
}

export interface JobAnalysisResult {
  job_title: string;
  company_name: string;
  required_skills: string[];
  preferred_skills: string[];
  responsibilities: string[];
  experience_required: string;
  education_required: string;
  technologies: string[];
  keywords: string[];
  soft_skills: string[];
  job_summary: string;
  difficulty_level: string;
  employment_type: string;
  salary: string;
}

export interface AtsScoreBreakdown {
  skill_match: number;
  keyword_match: number;
  experience_match: number;
  education_match: number;
  project_relevance: number;
  resume_quality: number;
}

export interface KeywordAnalysis {
  matched: string[];
  missing: string[];
  weak: string[];
  repeated: string[];
  recommended: string[];
}

export interface SectionSuggestion {
  section: string;
  why: string;
  how: string;
  example: string;
}

export interface AtsAnalysisResult {
  resume_match_score: number;
  ats_score: number;
  job_match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  missing_keywords: string[];
  missing_certifications: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  hiring_probability: string;
  recruiter_view: string;
  recommendations: Recommendation[];
  breakdown: AtsScoreBreakdown;
  interpretation: string;
  keyword_analysis: KeywordAnalysis;
  section_suggestions: SectionSuggestion[];
}

export interface ResumeOptimizationResult {
  summary: string;
  headline: string;
  projects: { name: string; before: string; after: string }[];
  skills: { skill: string; suggestion: string }[];
  keywords: string[];
  certifications: string[];
  action_verbs: string[];
  formatting_tips: string[];
}

export interface RewrittenSection {
  section: string;
  original: string;
  rewritten: string;
  explanation: string;
}

export interface ValidationResult {
  valid: boolean;
  message: string;
  details?: string[];
}

export interface JobTemplate {
  job_title: string;
  company_name: string;
  required_skills: string[];
  preferred_skills: string[];
  responsibilities: string[];
  experience_required: string;
  education_required: string;
  employment_type: string;
  salary: string;
  location: string;
  industry: string;
  job_description: string;
}

export interface CoverLetterResult {
  cover_letter: string;
  quality: CoverLetterQuality;
  suggestions: string[];
}

export interface CoverLetterQuality {
  professional_score: number;
  ats_score: number;
  grammar_score: number;
  personalization_score: number;
  keyword_match: number;
  tone_analysis: string;
  length_analysis: string;
  word_count: number;
  missing_information: string[];
}

export interface DreamCompanyResult {
  company_name: string;
  current_skills: string[];
  missing_skills: string[];
  recommended_courses: CourseRecommendation[];
  recommended_projects: string[];
  recommended_certifications: string[];
  career_roadmap: RoadmapStep[];
  career_readiness_score: number;
  estimated_timeline: string;
}

export interface DashboardData {
  career_health: number;
  ats_score: number;
  resume_match: number;
  dream_company: string | null;
  applications: number;
  profile_completion: number;
  skill_distribution: { name: string; value: number }[];
  ats_trend: { date: string; score: number }[];
  resume_match_trend: { date: string; score: number }[];
  recent_activity: { label: string; time: string }[];
  recommendations: string[];
}
