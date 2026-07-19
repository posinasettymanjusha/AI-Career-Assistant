// ============================================================
// CareerPilot AI — Data Services (Supabase CRUD)
// ============================================================
// Each feature area has its own service object. Components never
// call supabase directly — they go through these services.
// ============================================================

import { supabase } from './supabaseClient';
import type {
  Profile,
  Resume,
  ParsedResume,
  JobDescription,
  AtsResult,
  CoverLetter,
  DreamCompanyAnalysis,
  Application,
} from '../types';

// ----------------------------------------------------------
// Profile Service
// ----------------------------------------------------------
export const profileService = {
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data as Profile | null;
  },

  async createProfile(
    userId: string,
    email: string | null,
    profile: Partial<Profile>,
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .insert({ user_id: userId, email, ...profile })
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  async updateProfile(
    userId: string,
    updates: Partial<Profile>,
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  async upsertProfile(
    userId: string,
    email: string | null,
    profile: Partial<Profile>,
  ): Promise<Profile> {
    const existing = await this.getProfile(userId);
    if (existing) {
      return this.updateProfile(userId, profile);
    }
    return this.createProfile(userId, email, profile);
  },
};

// ----------------------------------------------------------
// Resume Service
// ----------------------------------------------------------
export const resumeService = {
  async getResumes(userId: string): Promise<Resume[]> {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('upload_date', { ascending: false });
    if (error) throw error;
    return data as Resume[];
  },

  async getLatestResume(userId: string): Promise<Resume | null> {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)
      .order('upload_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data as Resume | null;
  },

  async createResume(
    userId: string,
    fileName: string,
    fileSize: number,
  ): Promise<Resume> {
    const { data, error } = await supabase
      .from('resumes')
      .insert({
        user_id: userId,
        file_name: fileName,
        file_size: fileSize,
        status: 'uploaded',
      })
      .select()
      .single();
    if (error) throw error;
    return data as Resume;
  },

  async deleteResume(resumeId: string): Promise<void> {
    const { error } = await supabase.from('resumes').delete().eq('id', resumeId);
    if (error) throw error;
  },

  async getParsedResume(resumeId: string): Promise<ParsedResume | null> {
    const { data, error } = await supabase
      .from('parsed_resumes')
      .select('*')
      .eq('resume_id', resumeId)
      .maybeSingle();
    if (error) throw error;
    return data as ParsedResume | null;
  },

  async saveParsedResume(
    userId: string,
    resumeId: string,
    parsed: Partial<ParsedResume>,
  ): Promise<ParsedResume> {
    const { data, error } = await supabase
      .from('parsed_resumes')
      .insert({ user_id: userId, resume_id: resumeId, ...parsed })
      .select()
      .single();
    if (error) throw error;
    return data as ParsedResume;
  },
};

// ----------------------------------------------------------
// Job Description Service
// ----------------------------------------------------------
export const jobService = {
  async getJobDescriptions(userId: string): Promise<JobDescription[]> {
    const { data, error } = await supabase
      .from('job_descriptions')
      .select('*')
      .eq('user_id', userId)
      .order('analysis_date', { ascending: false });
    if (error) throw error;
    return data as JobDescription[];
  },

  async getLatestJob(userId: string): Promise<JobDescription | null> {
    const { data, error } = await supabase
      .from('job_descriptions')
      .select('*')
      .eq('user_id', userId)
      .order('analysis_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data as JobDescription | null;
  },

  async createJobDescription(
    userId: string,
    job: Partial<JobDescription>,
  ): Promise<JobDescription> {
    const { data, error } = await supabase
      .from('job_descriptions')
      .insert({ user_id: userId, ...job })
      .select()
      .single();
    if (error) throw error;
    return data as JobDescription;
  },

  async deleteJobDescription(jobId: string): Promise<void> {
    const { error } = await supabase
      .from('job_descriptions')
      .delete()
      .eq('id', jobId);
    if (error) throw error;
  },
};

// ----------------------------------------------------------
// ATS Results Service
// ----------------------------------------------------------
export const atsService = {
  async getAtsResults(userId: string): Promise<AtsResult[]> {
    const { data, error } = await supabase
      .from('ats_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as AtsResult[];
  },

  async getLatestAtsResult(userId: string): Promise<AtsResult | null> {
    const { data, error } = await supabase
      .from('ats_results')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data as AtsResult | null;
  },

  async saveAtsResult(
    userId: string,
    result: Partial<AtsResult>,
  ): Promise<AtsResult> {
    const { data, error } = await supabase
      .from('ats_results')
      .insert({ user_id: userId, ...result })
      .select()
      .single();
    if (error) throw error;
    return data as AtsResult;
  },
};

// ----------------------------------------------------------
// Cover Letter Service
// ----------------------------------------------------------
export const coverLetterService = {
  async getCoverLetters(userId: string): Promise<CoverLetter[]> {
    const { data, error } = await supabase
      .from('cover_letters')
      .select('*')
      .eq('user_id', userId)
      .order('generated_date', { ascending: false });
    if (error) throw error;
    return data as CoverLetter[];
  },

  async saveCoverLetter(
    userId: string,
    letter: Partial<CoverLetter>,
  ): Promise<CoverLetter> {
    const { data, error } = await supabase
      .from('cover_letters')
      .insert({ user_id: userId, ...letter })
      .select()
      .single();
    if (error) throw error;
    return data as CoverLetter;
  },

  async deleteCoverLetter(id: string): Promise<void> {
    const { error } = await supabase
      .from('cover_letters')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};

// ----------------------------------------------------------
// Dream Company Service
// ----------------------------------------------------------
export const dreamCompanyService = {
  async getAnalyses(userId: string): Promise<DreamCompanyAnalysis[]> {
    const { data, error } = await supabase
      .from('dream_company_analysis')
      .select('*')
      .eq('user_id', userId)
      .order('analysis_date', { ascending: false });
    if (error) throw error;
    return data as DreamCompanyAnalysis[];
  },

  async getLatestAnalysis(userId: string): Promise<DreamCompanyAnalysis | null> {
    const { data, error } = await supabase
      .from('dream_company_analysis')
      .select('*')
      .eq('user_id', userId)
      .order('analysis_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data as DreamCompanyAnalysis | null;
  },

  async saveAnalysis(
    userId: string,
    analysis: Partial<DreamCompanyAnalysis>,
  ): Promise<DreamCompanyAnalysis> {
    const { data, error } = await supabase
      .from('dream_company_analysis')
      .insert({ user_id: userId, ...analysis })
      .select()
      .single();
    if (error) throw error;
    return data as DreamCompanyAnalysis;
  },
};

// ----------------------------------------------------------
// Application Tracker Service
// ----------------------------------------------------------
export const applicationService = {
  async getApplications(userId: string): Promise<Application[]> {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .order('date_applied', { ascending: false });
    if (error) throw error;
    return data as Application[];
  },

  async createApplication(
    userId: string,
    app: Partial<Application>,
  ): Promise<Application> {
    const { data, error } = await supabase
      .from('applications')
      .insert({ user_id: userId, ...app })
      .select()
      .single();
    if (error) throw error;
    return data as Application;
  },

  async updateApplication(
    id: string,
    updates: Partial<Application>,
  ): Promise<Application> {
    const { data, error } = await supabase
      .from('applications')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Application;
  },

  async deleteApplication(id: string): Promise<void> {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};
