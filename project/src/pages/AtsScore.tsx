import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Sparkles, ArrowRight, CheckCircle2, XCircle, Lightbulb,
  Gauge, Plus, AlertTriangle, Download, Wand2,
  Briefcase, Star, ThumbsUp, ThumbsDown, Eye, Award,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  PageHeader, FadeIn, Card, Badge, ScoreCircle, Spinner, EmptyState, ProgressBar,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { resumeService, jobService, atsService } from '../services/dataService';
import { calculateAtsScore, rewriteResumeSection } from '../services/aiService';
import { validateJobDescription } from '../services/validation';
import { JOB_TEMPLATES } from '../services/jobTemplates';
import type { Resume, JobDescription, AtsAnalysisResult, RewrittenSection, ValidationResult } from '../types';

const LOADING_STEPS = [
  'Analyzing Resume...',
  'Matching Skills...',
  'Checking Keywords...',
  'Calculating ATS...',
  'Generating Suggestions...',
  'Almost Done...',
];

export function AtsScore() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [selectedResume, setSelectedResume] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<AtsAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCustomJob, setShowCustomJob] = useState(false);
  const [jdValidation, setJdValidation] = useState<ValidationResult | null>(null);
  const [rewriting, setRewriting] = useState<string | null>(null);
  const [rewritten, setRewritten] = useState<RewrittenSection | null>(null);
  const loadingTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      resumeService.getResumes(user.id),
      jobService.getJobDescriptions(user.id),
    ]).then(([r, j]) => {
      setResumes(r);
      setJobs(j);
      if (r.length) setSelectedResume(r[0].id);
      if (j.length) setSelectedJob(j[0].id);
    }).catch(() => toast.error('Failed to load your data'));
  }, [user]);

  useEffect(() => {
    if (analyzing) {
      setLoadingStep(0);
      loadingTimer.current = setInterval(() => {
        setLoadingStep((s) => (s < LOADING_STEPS.length - 1 ? s + 1 : s));
      }, 800);
      return () => { if (loadingTimer.current) clearInterval(loadingTimer.current); };
    }
  }, [analyzing]);

  const selectedJobObj = jobs.find((j) => j.id === selectedJob);

  const handleAnalyze = async () => {
    setError(null);
    setRewritten(null);

    if (!user) { setError('Please sign in to continue.'); return; }
    if (!selectedResume) { setError('Please select a resume. Upload one first if needed.'); return; }
    if (!selectedJob) { setError('Please select a job description or create a custom one.'); return; }

    const job = jobs.find((j) => j.id === selectedJob);
    if (!job) { setError('Selected job not found. Please refresh and try again.'); return; }

    const jdText = job.job_description ?? '';
    if (jdText.trim()) {
      const validation = validateJobDescription(jdText);
      setJdValidation(validation);
      if (!validation.valid) {
        setError(validation.message);
        return;
      }
    }

    setAnalyzing(true);
    setResult(null);
    try {
      const resume = resumes.find((r) => r.id === selectedResume);
      if (!resume) throw new Error('Selected resume not found.');

      const parsed = await resumeService.getParsedResume(resume.id);
      if (!parsed || !parsed.skills || parsed.skills.length === 0) {
        throw new Error('Unable to analyze your resume. Please upload a valid resume with skills, experience, or projects.');
      }

      const resumeSkills = parsed.skills ?? [];
      const jobSkills = job.required_skills ?? [];

      if (jobSkills.length === 0) {
        throw new Error('The selected job has no required skills. Please add skills to the job description.');
      }

      const jobExpMatch = (job.experience_required ?? '').match(/(\d+)/);
      const jobExpYears = jobExpMatch ? parseInt(jobExpMatch[1]) : undefined;
      const resumeExpYears = (parsed.experience ?? []).reduce((acc, e) => {
        const m = (e.duration ?? '').match(/(\d+)/);
        return acc + (m ? parseInt(m[1]) : 0);
      }, 0) || undefined;

      const resumeEducation = (parsed.education ?? []).map((e) => `${e.degree} ${e.institution}`);
      const resumeProjects = (parsed.projects ?? []).map((p) => ({
        name: p.name,
        description: p.description,
        technologies: p.technologies,
      }));

      const res = await calculateAtsScore(
        resumeSkills,
        jobSkills,
        resumeExpYears,
        jobExpYears,
        resumeEducation,
        job.education_required ?? undefined,
        resumeProjects,
        !!(parsed.name || parsed.email),
        !!(parsed.email && parsed.phone),
        (parsed as { summary?: string }).summary,
        parsed.experience ?? [],
      );

      await atsService.saveAtsResult(user.id, {
        resume_id: selectedResume,
        job_id: selectedJob,
        resume_match_score: res.resume_match_score,
        ats_score: res.ats_score,
        matching_skills: res.matching_skills,
        missing_skills: res.missing_skills,
        missing_keywords: res.missing_keywords,
        missing_certifications: res.missing_certifications,
        strengths: res.strengths,
        weaknesses: res.weaknesses,
        hiring_probability: res.hiring_probability,
        recommendations: res.recommendations,
      });
      setResult(res);
      toast.success('ATS analysis complete!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to analyze your resume. Please upload a valid resume and provide a valid job description.';
      setError(msg);
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCreateCustomJob = async (data: Partial<JobDescription>) => {
    if (!user) return;
    try {
      const created = await jobService.createJobDescription(user.id, data);
      setJobs((prev) => [created, ...prev]);
      setSelectedJob(created.id);
      setShowCustomJob(false);
      toast.success('Custom job created!');
    } catch (err) {
      toast.error('Failed to create custom job');
    }
  };

  const handleRewrite = async (section: 'summary' | 'experience' | 'skills' | 'projects') => {
    setRewriting(section);
    setRewritten(null);
    try {
      const job = jobs.find((j) => j.id === selectedJob);
      const parsed = selectedResume ? await resumeService.getParsedResume(selectedResume) : null;
      let original = '';
      if (section === 'summary') original = (parsed as { summary?: string }).summary ?? '';
      else if (section === 'experience') original = (parsed?.experience ?? []).map((e) => `${e.role} at ${e.company}: ${e.description}`).join('\n');
      else if (section === 'skills') original = (parsed?.skills ?? []).join(', ');
      else if (section === 'projects') original = (parsed?.projects ?? []).map((p) => `${p.name}: ${p.description}`).join('\n');

      const res = await rewriteResumeSection(section, original, job?.job_title ?? 'Software Engineer', job?.required_skills);
      setRewritten(res);
      toast.success(`${res.section} rewritten!`);
    } catch {
      toast.error('Failed to rewrite section');
    } finally {
      setRewriting(null);
    }
  };

  const handleExport = () => {
    if (!result) return;
    const job = selectedJobObj;
    const content = `
CAREERPILOT AI — ATS ANALYSIS REPORT
=====================================

Job Title: ${job?.job_title ?? 'N/A'}
Company: ${job?.company_name ?? 'N/A'}
Date: ${new Date().toLocaleDateString()}

OVERALL ATS SCORE: ${result.ats_score}%
Resume Match: ${result.resume_match_score}%
Job Match: ${result.job_match_score}%
Hiring Probability: ${result.hiring_probability}
Interpretation: ${result.interpretation}

SCORE BREAKDOWN:
- Skill Match: ${result.breakdown.skill_match}% (weight: 40%)
- Keyword Match: ${result.breakdown.keyword_match}% (weight: 20%)
- Experience Match: ${result.breakdown.experience_match}% (weight: 15%)
- Education Match: ${result.breakdown.education_match}% (weight: 10%)
- Project Relevance: ${result.breakdown.project_relevance}% (weight: 10%)
- Resume Quality: ${result.breakdown.resume_quality}% (weight: 5%)

MATCHING SKILLS:
${result.matching_skills.map((s) => `  + ${s}`).join('\n') || '  None'}

MISSING SKILLS:
${result.missing_skills.map((s) => `  - ${s}`).join('\n') || '  None'}

MISSING KEYWORDS:
${result.missing_keywords.map((s) => `  - ${s}`).join('\n') || '  None'}

MISSING CERTIFICATIONS:
${result.missing_certifications.map((s) => `  - ${s}`).join('\n') || '  None'}

STRENGTHS:
${result.strengths.map((s) => `  + ${s}`).join('\n')}

WEAKNESSES:
${result.weaknesses.map((s) => `  - ${s}`).join('\n')}

SUGGESTIONS:
${result.suggestions.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}

RECRUITER VIEW:
${result.recruiter_view}

RECOMMENDATIONS:
${result.recommendations.map((r) => `  - ${r.title}\n    Reason: ${r.reason}\n    Action: ${r.action}`).join('\n\n')}

---
Generated by CareerPilot AI
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ATS_Report_${job?.job_title ?? 'job'}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported!');
  };

  const breakdownItems = result
    ? [
        { label: 'Skill Match', value: result.breakdown.skill_match, weight: '40%', color: 'from-primary-500 to-primary-600' },
        { label: 'Keyword Match', value: result.breakdown.keyword_match, weight: '20%', color: 'from-accent-500 to-accent-600' },
        { label: 'Experience Match', value: result.breakdown.experience_match, weight: '15%', color: 'from-success-500 to-success-600' },
        { label: 'Education Match', value: result.breakdown.education_match, weight: '10%', color: 'from-warning-500 to-warning-600' },
        { label: 'Project Relevance', value: result.breakdown.project_relevance, weight: '10%', color: 'from-blue-500 to-blue-600' },
        { label: 'Resume Quality', value: result.breakdown.resume_quality, weight: '5%', color: 'from-purple-500 to-purple-600' },
      ]
    : [];

  return (
    <div>
      <PageHeader
        title="ATS Score & Resume Match"
        subtitle="Compare your resume against a job description for ATS compatibility."
        icon={<BarChart3 />}
      />

      {/* Selectors */}
      <FadeIn>
        <Card className="p-5 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field">Select Resume</label>
              <select value={selectedResume} onChange={(e) => setSelectedResume(e.target.value)} className="input-field">
                <option value="">Choose a resume...</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.file_name}</option>
                ))}
              </select>
              {resumes.length === 0 && (
                <p className="text-xs text-warning-500 mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> No resumes uploaded yet.
                </p>
              )}
            </div>
            <div>
              <label className="label-field">Select Job Description</label>
              <div className="flex gap-2">
                <select value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)} className="input-field flex-1">
                  <option value="">Choose a job...</option>
                  <optgroup label="Templates">
                    {jobs.filter((j) => j.is_template).map((j) => (
                      <option key={j.id} value={j.id}>{j.job_title ?? 'Untitled'} — {j.company_name ?? 'Unknown'}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Custom Jobs">
                    {jobs.filter((j) => !j.is_template).map((j) => (
                      <option key={j.id} value={j.id}>{j.job_title ?? 'Untitled'} — {j.company_name ?? 'Unknown'}</option>
                    ))}
                  </optgroup>
                </select>
                <button
                  onClick={() => setShowCustomJob(true)}
                  className="btn-primary shrink-0 px-3"
                  title="Create Custom Job"
                >
                  <Plus className="w-4 h-4" /> Custom
                </button>
              </div>
              {jobs.length === 0 && (
                <p className="text-xs text-warning-500 mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> No jobs yet. Create one or pick a template.
                </p>
              )}
            </div>
          </div>

          {/* Quick template picker */}
          {jobs.length === 0 && (
            <div className="mt-4">
              <p className="text-xs text-slate-500 mb-2">Quick start — pick a template:</p>
              <div className="flex flex-wrap gap-2">
                {JOB_TEMPLATES.slice(0, 6).map((t) => (
                  <button
                    key={t.job_title}
                    onClick={async () => {
                      if (!user) return;
                      try {
                        const created = await jobService.createJobDescription(user.id, {
                          ...t,
                          is_template: true,
                        });
                        setJobs((prev) => [created, ...prev]);
                        setSelectedJob(created.id);
                        toast.success(`${t.job_title} template added!`);
                      } catch { toast.error('Failed to add template'); }
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-700 transition-all"
                  >
                    {t.job_title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={analyzing || !selectedResume || !selectedJob}
            className="btn-primary w-full justify-center mt-4"
          >
            {analyzing ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
            {analyzing ? 'AI Calculating...' : 'Calculate ATS Score'}
          </button>
        </Card>
      </FadeIn>

      {/* Error message */}
      <AnimatePresence>
        {error && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 p-4 rounded-xl bg-danger-50 dark:bg-danger-500/10 border border-danger-200 dark:border-danger-500/20"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-danger-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-danger-700 dark:text-danger-400">Unable to analyze</p>
                <p className="text-sm text-danger-600 dark:text-danger-500 mt-0.5">{error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* JD validation warning */}
      <AnimatePresence>
        {jdValidation && !jdValidation.valid && !analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 rounded-xl bg-warning-50 dark:bg-warning-500/10 border border-warning-200 dark:border-warning-500/20"
          >
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-warning-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-warning-700 dark:text-warning-500">Invalid Job Description</p>
                <p className="text-sm text-warning-600 dark:text-warning-500 mt-0.5">{jdValidation.message}</p>
                {jdValidation.details && jdValidation.details.length > 0 && (
                  <ul className="text-xs text-warning-600 dark:text-warning-500 mt-1.5 list-disc list-inside">
                    {jdValidation.details.map((d, i) => <li key={i}>{d}</li>)}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="p-8">
              <div className="flex flex-col items-center justify-center gap-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-slate-200 dark:border-slate-800" />
                  <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-primary-600 animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-primary-500" />
                </div>
                <div className="text-center">
                  <motion.p
                    key={loadingStep}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-base font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {LOADING_STEPS[loadingStep]}
                  </motion.p>
                  <div className="flex gap-1.5 justify-center mt-3">
                    {LOADING_STEPS.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i <= loadingStep ? 'w-8 bg-primary-500' : 'w-4 bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!analyzing && !result && !error && (
        <Card className="p-6">
          <EmptyState
            icon={<BarChart3 />}
            title="Ready to analyze"
            description="Select a resume and job description, then click Calculate ATS Score to get a detailed report."
          />
        </Card>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Score overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <FadeIn className="lg:col-span-2">
                <Card className="p-6 h-full">
                  <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
                    <div className="flex flex-col items-center gap-2">
                      <ScoreCircle score={result.ats_score} size={150} label="ATS" />
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Overall ATS Score</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <ScoreCircle score={result.resume_match_score} size={120} label="Match" />
                      <p className="text-xs font-medium text-slate-500">Resume Match</p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <ScoreCircle score={result.job_match_score} size={120} label="Job" />
                      <p className="text-xs font-medium text-slate-500">Job Match</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-3 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <Gauge className="w-5 h-5 text-accent-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{result.interpretation}</span>
                    <span className="text-slate-300 dark:text-slate-600">|</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Hiring Chance: <strong className="text-primary-600 dark:text-primary-400">{result.hiring_probability}</strong>
                    </span>
                  </div>
                </Card>
              </FadeIn>

              {/* Recruiter view */}
              <FadeIn delay={0.1}>
                <Card className="p-6 h-full">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="w-5 h-5 text-primary-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Recruiter View</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{result.recruiter_view}</p>
                </Card>
              </FadeIn>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FadeIn>
                <Card className="p-6 h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <ThumbsUp className="w-5 h-5 text-success-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Strengths</h3>
                  </div>
                  <ul className="space-y-2">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-success-500 shrink-0 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </Card>
              </FadeIn>
              <FadeIn delay={0.1}>
                <Card className="p-6 h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <ThumbsDown className="w-5 h-5 text-danger-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Weaknesses</h3>
                  </div>
                  <ul className="space-y-2">
                    {result.weaknesses.map((s, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-danger-500 shrink-0 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </Card>
              </FadeIn>
            </div>

            {/* Detailed breakdown */}
            <FadeIn delay={0.15}>
              <Card className="p-6">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Detailed Score Breakdown</h3>
                <div className="space-y-4">
                  {breakdownItems.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {item.label} <span className="text-xs text-slate-400 ml-1">(weight: {item.weight})</span>
                        </span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{item.value}%</span>
                      </div>
                      <ProgressBar value={item.value} />
                    </div>
                  ))}
                </div>
              </Card>
            </FadeIn>

            {/* Skills + Keyword analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FadeIn>
                <Card className="p-6 h-full">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Skills Analysis</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-success-500" />
                        <p className="text-sm font-semibold text-success-600 dark:text-success-500">Matched ({result.matching_skills.length})</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.matching_skills.length === 0 ? <span className="text-xs text-slate-400">None</span> :
                          result.matching_skills.map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <XCircle className="w-4 h-4 text-danger-500" />
                        <p className="text-sm font-semibold text-danger-600 dark:text-danger-500">Missing ({result.missing_skills.length})</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.missing_skills.length === 0 ? <span className="text-xs text-slate-400">None</span> :
                          result.missing_skills.map((s) => <Badge key={s} variant="danger">{s}</Badge>)}
                      </div>
                    </div>
                  </div>
                </Card>
              </FadeIn>
              <FadeIn delay={0.1}>
                <Card className="p-6 h-full">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Keyword Analysis</h3>
                  <div className="space-y-3">
                    <KeywordGroup label="Matched" color="success" keywords={result.keyword_analysis.matched} />
                    <KeywordGroup label="Missing" color="danger" keywords={result.keyword_analysis.missing} />
                    <KeywordGroup label="Weak / Partial" color="warning" keywords={result.keyword_analysis.weak} />
                    <KeywordGroup label="Recommended" color="primary" keywords={result.keyword_analysis.recommended} />
                  </div>
                </Card>
              </FadeIn>
            </div>

            {/* Missing certifications */}
            {result.missing_certifications.length > 0 && (
              <FadeIn delay={0.15}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="w-5 h-5 text-accent-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Missing Certifications</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.missing_certifications.map((c) => <Badge key={c} variant="accent">{c}</Badge>)}
                  </div>
                </Card>
              </FadeIn>
            )}

            {/* Section-wise suggestions + rewrite */}
            <FadeIn delay={0.2}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Wand2 className="w-5 h-5 text-primary-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">AI Section-wise Suggestions</h3>
                </div>
                <div className="space-y-4">
                  {result.section_suggestions.map((s, i) => (
                    <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{s.section}</p>
                        <button
                          onClick={() => handleRewrite(s.section.toLowerCase() as 'summary' | 'experience' | 'skills' | 'projects')}
                          disabled={rewriting === s.section.toLowerCase()}
                          className="btn-primary text-xs px-3 py-1.5"
                        >
                          {rewriting === s.section.toLowerCase() ? <Spinner className="w-3 h-3 text-white" /> : <Wand2 className="w-3 h-3" />}
                          Improve {s.section}
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400"><strong>Why:</strong> {s.why}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1"><strong>How:</strong> {s.how}</p>
                      <div className="mt-2 p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20 border-l-2 border-primary-500">
                        <p className="text-xs text-primary-600 dark:text-primary-400"><strong>Example:</strong> {s.example}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Rewritten result */}
                <AnimatePresence>
                  {rewritten && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-xl bg-success-50 dark:bg-success-500/10 border border-success-200 dark:border-success-500/20"
                    >
                      <p className="text-sm font-semibold text-success-700 dark:text-success-500 mb-2">Rewritten {rewritten.section}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-400 mb-1">Original</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">{rewritten.original || '(empty)'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-success-500 mb-1">Rewritten</p>
                          <p className="text-sm text-slate-700 dark:text-slate-200">{rewritten.rewritten}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-2"><strong>Why this works:</strong> {rewritten.explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </FadeIn>

            {/* Suggestions list */}
            <FadeIn delay={0.25}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-warning-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Suggestions</h3>
                </div>
                <ul className="space-y-2">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                      <span className="text-primary-400 mt-0.5">{i + 1}.</span>{s}
                    </li>
                  ))}
                </ul>
              </Card>
            </FadeIn>

            {/* Actions */}
            <FadeIn delay={0.3}>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={handleExport} className="btn-primary flex-1 justify-center">
                  <Download className="w-4 h-4" /> Export Report
                </button>
                <button onClick={() => navigate('/resume-optimizer')} className="btn-primary flex-1 justify-center">
                  <Sparkles className="w-4 h-4" /> Optimize Resume <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </FadeIn>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Job Modal */}
      <AnimatePresence>
        {showCustomJob && (
          <CustomJobModal
            onClose={() => setShowCustomJob(false)}
            onCreate={handleCreateCustomJob}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function KeywordGroup({ label, color, keywords }: { label: string; color: 'success' | 'danger' | 'warning' | 'primary'; keywords: string[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <span className={`w-2 h-2 rounded-full ${color === 'success' ? 'bg-success-500' : color === 'danger' ? 'bg-danger-500' : color === 'warning' ? 'bg-warning-500' : 'bg-primary-500'}`} />
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label} ({keywords.length})</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {keywords.length === 0 ? <span className="text-xs text-slate-400">None</span> :
          keywords.map((k) => <Badge key={k} variant={color}>{k}</Badge>)}
      </div>
    </div>
  );
}

function CustomJobModal({ onClose, onCreate }: { onClose: () => void; onCreate: (data: Partial<JobDescription>) => void }) {
  const [form, setForm] = useState({
    job_title: '',
    company_name: '',
    experience_required: '',
    skills: '',
    responsibilities: '',
    education_required: '',
    preferred_skills: '',
    employment_type: 'Full Time',
    salary: '',
    location: '',
    job_description: '',
  });

  const handleSave = () => {
    if (!form.job_title.trim()) { toast.error('Job title is required'); return; }
    if (!form.skills.trim()) { toast.error('Please enter at least one required skill'); return; }
    onCreate({
      job_title: form.job_title.trim(),
      company_name: form.company_name.trim() || 'Custom',
      experience_required: form.experience_required.trim() || 'Not Specified',
      required_skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      preferred_skills: form.preferred_skills.split(',').map((s) => s.trim()).filter(Boolean),
      responsibilities: form.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
      education_required: form.education_required.trim() || 'Not Mentioned',
      employment_type: form.employment_type,
      salary: form.salary.trim() || 'Not Disclosed',
      location: form.location.trim() || 'Not Specified',
      job_description: form.job_description.trim() || `${form.job_title} at ${form.company_name}. Required skills: ${form.skills}. Responsibilities: ${form.responsibilities}.`,
      is_template: false,
    });
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
      >
        <div className="glass-card p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto pointer-events-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary-500" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Create Custom Job</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Job Title *">
              <input value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} placeholder="e.g. AI Engineer" className="input-field" />
            </Field>
            <Field label="Company">
              <input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} placeholder="e.g. Google" className="input-field" />
            </Field>
            <Field label="Experience">
              <input value={form.experience_required} onChange={(e) => setForm({ ...form, experience_required: e.target.value })} placeholder="e.g. 3-5 Years" className="input-field" />
            </Field>
            <Field label="Education">
              <input value={form.education_required} onChange={(e) => setForm({ ...form, education_required: e.target.value })} placeholder="e.g. Bachelor's Degree" className="input-field" />
            </Field>
            <Field label="Required Skills * (comma separated)">
              <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Python, React, AWS, Docker" className="input-field" />
            </Field>
            <Field label="Preferred Skills (comma separated)">
              <input value={form.preferred_skills} onChange={(e) => setForm({ ...form, preferred_skills: e.target.value })} placeholder="Kubernetes, GraphQL" className="input-field" />
            </Field>
            <Field label="Employment Type">
              <select value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })} className="input-field">
                <option>Full Time</option><option>Part Time</option><option>Contract</option><option>Internship</option><option>Remote</option>
              </select>
            </Field>
            <Field label="Salary">
              <input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. 15-25 LPA" className="input-field" />
            </Field>
            <Field label="Location">
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Bangalore, India" className="input-field" />
            </Field>
            <Field label="Responsibilities (one per line)" full>
              <textarea value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} rows={3} placeholder="Develop scalable applications&#10;Collaborate with teams" className="input-field resize-none" />
            </Field>
            <Field label="Complete Job Description (optional)" full>
              <textarea value={form.job_description} onChange={(e) => setForm({ ...form, job_description: e.target.value })} rows={4} placeholder="Paste the full job description here for validation..." className="input-field resize-none" />
            </Field>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleSave} className="btn-primary flex-1 justify-center">
              <Star className="w-4 h-4" /> Save Job
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="label-field">{label}</label>
      {children}
    </div>
  );
}
