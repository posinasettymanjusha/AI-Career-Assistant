import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Sparkles, ArrowRight, Building2, Clock, GraduationCap, Layers, Star, Briefcase as BriefcaseIcon, DollarSign, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Badge, Spinner, EmptyState } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { jobService } from '../services/dataService';
import { analyzeJobDescription } from '../services/aiService';
import { validateJobDescription } from '../services/validation';
import type { JobAnalysisResult, ValidationResult } from '../types';

export function JobAnalyzer() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jdText, setJdText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<JobAnalysisResult | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const handleAnalyze = async () => {
    if (!jdText.trim() || !user) {
      toast.error('Please paste a job description');
      return;
    }
    const val = validateJobDescription(jdText);
    setValidation(val);
    if (!val.valid) {
      toast.error('Invalid job description');
      return;
    }
    setAnalyzing(true);
    setResult(null);
    try {
      const res = await analyzeJobDescription(jdText);
      await jobService.createJobDescription(user.id, {
        company_name: res.company_name,
        job_title: res.job_title,
        job_description: jdText,
        required_skills: res.required_skills,
        preferred_skills: res.preferred_skills,
        responsibilities: res.responsibilities,
        experience_required: res.experience_required,
        education_required: res.education_required,
        technologies: res.technologies,
        keywords: res.keywords,
        soft_skills: res.soft_skills,
        job_summary: res.job_summary,
        difficulty_level: res.difficulty_level,
        employment_type: res.employment_type,
        salary: res.salary,
        is_template: false,
      });
      setResult(res);
      toast.success('Job description analyzed!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="AI Job Description Analyzer"
        subtitle="Paste a job description and let AI extract requirements, skills, and keywords."
        icon={<Briefcase />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FadeIn>
          <Card className="p-6 h-full flex flex-col">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Paste Job Description</h3>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={14}
              placeholder="Paste the full job description here..."
              className="input-field resize-none flex-1"
            />
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !jdText.trim()}
              className="btn-primary w-full justify-center mt-4"
            >
              {analyzing ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
              {analyzing ? 'AI Analyzing...' : 'Analyze with AI'}
            </button>

            {validation && !validation.valid && (
              <div className="mt-3 p-3 rounded-xl bg-danger-50 dark:bg-danger-500/10 border border-danger-200 dark:border-danger-500/20">
                <div className="flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-danger-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-danger-700 dark:text-danger-400">Invalid Job Description</p>
                    <p className="text-xs text-danger-600 dark:text-danger-500 mt-0.5">{validation.message}</p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.1}>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">AI Analysis Results</h3>

            {analyzing && (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800" />
                  <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-accent-600 animate-spin" />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Understanding employer requirements...</p>
              </div>
            )}

            {!analyzing && !result && (
              <EmptyState
                icon={<Briefcase />}
                title="No analysis yet"
                description="Paste a job description and click Analyze to see extracted skills, requirements, and keywords."
              />
            )}

            <AnimatePresence>
              {result && !analyzing && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <InfoCard icon={Building2} label="Company" value={result.company_name} />
                    <InfoCard icon={Briefcase} label="Role" value={result.job_title} />
                    <InfoCard icon={Clock} label="Experience" value={result.experience_required} />
                    <InfoCard icon={GraduationCap} label="Education" value={result.education_required} />
                    <InfoCard icon={BriefcaseIcon} label="Employment" value={result.employment_type} />
                    <InfoCard icon={DollarSign} label="Salary" value={result.salary} />
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-warning-500" />
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Summary</p>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                      {result.job_summary}
                    </p>
                  </div>

                  <SkillGroup label="Required Skills" skills={result.required_skills} variant="primary" />
                  <SkillGroup label="Preferred Skills" skills={result.preferred_skills} variant="accent" />
                  <SkillGroup label="Technologies" skills={result.technologies} variant="default" />
                  <SkillGroup label="Soft Skills" skills={result.soft_skills} variant="success" />
                  <SkillGroup label="Keywords" skills={result.keywords} variant="warning" />

                  {result.responsibilities.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4 text-primary-500" />
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Responsibilities</p>
                      </div>
                      <ul className="space-y-1.5">
                        {result.responsibilities.map((r, i) => (
                          <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                            <span className="text-primary-400 mt-1">•</span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Badge variant="primary">Difficulty: {result.difficulty_level}</Badge>
                  </div>

                  <button onClick={() => navigate('/ats-score')} className="btn-primary w-full justify-center">
                    Check ATS Score <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: string }) {
  return (
    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{value}</p>
    </div>
  );
}

function SkillGroup({ label, skills, variant }: { label: string; skills: string[]; variant: 'primary' | 'accent' | 'default' | 'success' | 'warning' }) {
  if (!skills.length) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <Badge key={s} variant={variant}>{s}</Badge>
        ))}
      </div>
    </div>
  );
}
