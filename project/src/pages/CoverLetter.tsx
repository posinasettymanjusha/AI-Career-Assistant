import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PenLine, Sparkles, Copy, Download, RefreshCw, ArrowRight,
  FileText, Printer, AlertTriangle, XCircle, Wand2,
  TrendingUp, Gauge, Type, Target, Smile, Ruler, Info, Lightbulb,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Spinner, EmptyState, ScoreCircle } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { resumeService, jobService, coverLetterService } from '../services/dataService';
import { generateCoverLetter } from '../services/aiService';
import {
  validateCompanyName, validateJobTitle, validateApplicantName,
  validateJobDescription, validateResumeText,
} from '../services/validation';
import type { Resume, JobDescription, CoverLetterResult, ValidationResult } from '../types';

const LOADING_STEPS = [
  'Reading Resume...',
  'Analyzing Job Description...',
  'Matching Skills...',
  'Writing Cover Letter...',
  'Optimizing ATS Keywords...',
  'Finalizing...',
];

type FieldErrors = {
  applicantName?: string;
  jobRole?: string;
  companyName?: string;
  resume?: string;
  jobDescription?: string;
};

export function CoverLetter() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [selectedResume, setSelectedResume] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<CoverLetterResult | null>(null);
  const [letter, setLetter] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const loadingTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      jobService.getJobDescriptions(user.id),
      resumeService.getResumes(user.id),
    ]).then(([j, r]) => {
      setJobs(j);
      setResumes(r);
      if (j.length) {
        setSelectedJob(j[0].id);
        setCompanyName(j[0].company_name ?? '');
        setJobRole(j[0].job_title ?? '');
        setJobDescription(j[0].job_description ?? '');
      }
      if (r.length) setSelectedResume(r[0].id);
    }).catch(() => toast.error('Failed to load your data'));
  }, [user]);

  useEffect(() => {
    if (profile?.full_name) setApplicantName(profile.full_name);
  }, [profile?.full_name]);

  useEffect(() => {
    if (generating) {
      setLoadingStep(0);
      loadingTimer.current = setInterval(() => {
        setLoadingStep((s) => (s < LOADING_STEPS.length - 1 ? s + 1 : s));
      }, 900);
      return () => { if (loadingTimer.current) clearInterval(loadingTimer.current); };
    }
  }, [generating]);

  const handleSelectJob = (id: string) => {
    setSelectedJob(id);
    const job = jobs.find((j) => j.id === id);
    if (job) {
      setCompanyName(job.company_name ?? '');
      setJobRole(job.job_title ?? '');
      setJobDescription(job.job_description ?? '');
    }
  };

  const validateField = (field: string, value: string): string | undefined => {
    let res: ValidationResult;
    switch (field) {
      case 'applicantName': res = validateApplicantName(value); break;
      case 'jobRole': res = validateJobTitle(value); break;
      case 'companyName': res = validateCompanyName(value); break;
      case 'jobDescription': res = validateJobDescription(value); break;
      default: return undefined;
    }
    return res.valid ? undefined : res.message;
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    let value = '';
    if (field === 'applicantName') value = applicantName;
    else if (field === 'jobRole') value = jobRole;
    else if (field === 'companyName') value = companyName;
    else if (field === 'jobDescription') value = jobDescription;
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAll = (): boolean => {
    const newErrors: FieldErrors = {};
    const nameErr = validateApplicantName(applicantName);
    if (!nameErr.valid) newErrors.applicantName = nameErr.message;
    const roleErr = validateJobTitle(jobRole);
    if (!roleErr.valid) newErrors.jobRole = roleErr.message;
    const companyErr = validateCompanyName(companyName);
    if (!companyErr.valid) newErrors.companyName = companyErr.message;
    const jdErr = validateJobDescription(jobDescription);
    if (!jdErr.valid) newErrors.jobDescription = jdErr.message;
    if (!selectedResume) newErrors.resume = 'Please select a resume. Upload one first if needed.';
    setErrors(newErrors);
    setTouched({ applicantName: true, jobRole: true, companyName: true, jobDescription: true, resume: true });
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerate = async () => {
    if (!user) { toast.error('Please sign in to continue.'); return; }
    if (!validateAll()) {
      toast.error('Please fix the errors before generating.');
      return;
    }
    setGenerating(true);
    setResult(null);
    setLetter('');
    try {
      const resume = resumes.find((r) => r.id === selectedResume);
      if (!resume) throw new Error('Selected resume not found. Please upload a resume first.');

      const parsed = await resumeService.getParsedResume(resume.id);
      if (!parsed || !parsed.skills || parsed.skills.length === 0) {
        throw new Error('Invalid Resume. Please upload a proper resume containing education, experience, projects, or skills.');
      }

      const resumeText = [
        parsed.name, parsed.email, (parsed.skills ?? []).join(' '),
        (parsed.experience ?? []).map((e) => `${e.role} ${e.description}`).join(' '),
        (parsed.projects ?? []).map((p) => `${p.name} ${p.description}`).join(' '),
      ].join(' ');
      const resumeVal = validateResumeText(resumeText);
      if (!resumeVal.valid) {
        throw new Error('Invalid Resume. Please upload a proper resume containing education, experience, projects, or skills.');
      }

      const res = await generateCoverLetter(
        companyName,
        jobRole,
        applicantName,
        parsed.skills ?? [],
        jobDescription,
        parsed.experience ?? [],
        parsed.projects ?? [],
        parsed.education ?? [],
      );

      await coverLetterService.saveCoverLetter(user.id, {
        job_id: selectedJob || null,
        company_name: companyName,
        job_role: jobRole,
        cover_letter: res.cover_letter,
      });
      setResult(res);
      setLetter(res.cover_letter);
      toast.success('Cover letter generated!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate cover letter. Please try again.';
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    toast.success('Copied to clipboard');
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([letter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cover-letter-${companyName.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded as TXT');
  };

  const handleDownloadPdf = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) { toast.error('Please allow popups to download PDF'); return; }
    printWin.document.write(`
      <html><head><title>Cover Letter — ${companyName}</title>
      <style>
        body { font-family: Georgia, serif; line-height: 1.6; max-width: 700px; margin: 40px auto; padding: 20px; color: #1a1a1a; }
        h1 { font-size: 18px; }
      </style></head>
      <body><pre style="white-space: pre-wrap; font-family: Georgia, serif;">${letter}</pre></body></html>
    `);
    printWin.document.close();
    printWin.print();
    toast.success('PDF download initiated');
  };

  const handleDownloadDocx = () => {
    const header = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<?mso-application progid="Word.Document"?>`;
    const docxContent = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Cover Letter</title></head><body style="font-family: Calibri, sans-serif; line-height: 1.6;"><pre style="white-space: pre-wrap;">${letter.replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob([header + docxContent], { type: 'application/vnd.ms-word' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cover-letter-${companyName.toLowerCase().replace(/\s+/g, '-')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded as DOCX');
  };

  const handlePrint = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) { toast.error('Please allow popups to print'); return; }
    printWin.document.write(`
      <html><head><title>Cover Letter — ${companyName}</title></head>
      <body style="font-family: Georgia, serif; line-height: 1.6; max-width: 700px; margin: 40px auto;"><pre style="white-space: pre-wrap;">${letter}</pre></body></html>
    `);
    printWin.document.close();
    printWin.print();
  };

  const qualityMetrics = result?.quality
    ? [
        { label: 'Professional Score', value: result.quality.professional_score, icon: Gauge, color: 'text-primary-500' },
        { label: 'ATS Compatibility', value: result.quality.ats_score, icon: TrendingUp, color: 'text-accent-500' },
        { label: 'Grammar Score', value: result.quality.grammar_score, icon: Type, color: 'text-success-500' },
        { label: 'Personalization', value: result.quality.personalization_score, icon: Target, color: 'text-blue-500' },
      ]
    : [];

  return (
    <div>
      <PageHeader
        title="AI Cover Letter Generator"
        subtitle="Generate a personalized, ATS-friendly cover letter in seconds."
        icon={<PenLine />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Inputs */}
        <FadeIn className="lg:col-span-2">
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Cover Letter Details</h3>
            <div className="space-y-4">
              <div>
                <label className="label-field">Applicant Name *</label>
                <input
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  onBlur={() => handleBlur('applicantName')}
                  placeholder="e.g. Alex Johnson"
                  className={`input-field ${touched.applicantName && errors.applicantName ? 'border-danger-500' : ''}`}
                />
                {touched.applicantName && errors.applicantName && (
                  <FieldError message={errors.applicantName} />
                )}
              </div>

              <div>
                <label className="label-field">Select Resume *</label>
                <select
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className={`input-field ${touched.resume && errors.resume ? 'border-danger-500' : ''}`}
                >
                  <option value="">Choose a resume...</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>{r.file_name}</option>
                  ))}
                </select>
                {touched.resume && errors.resume && <FieldError message={errors.resume} />}
                {resumes.length === 0 && (
                  <p className="text-xs text-warning-500 mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> No resumes uploaded yet.
                  </p>
                )}
              </div>

              <div>
                <label className="label-field">From Job Analysis (optional)</label>
                <select value={selectedJob} onChange={(e) => handleSelectJob(e.target.value)} className="input-field">
                  <option value="">Select a saved job...</option>
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>{j.job_title ?? 'Untitled'} — {j.company_name ?? 'Unknown'}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">Company Name *</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  onBlur={() => handleBlur('companyName')}
                  placeholder="e.g. Google"
                  className={`input-field ${touched.companyName && errors.companyName ? 'border-danger-500' : ''}`}
                />
                {touched.companyName && errors.companyName && <FieldError message={errors.companyName} />}
              </div>

              <div>
                <label className="label-field">Job Title *</label>
                <input
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  onBlur={() => handleBlur('jobRole')}
                  placeholder="e.g. Software Engineer"
                  className={`input-field ${touched.jobRole && errors.jobRole ? 'border-danger-500' : ''}`}
                />
                {touched.jobRole && errors.jobRole && <FieldError message={errors.jobRole} />}
              </div>

              <div>
                <label className="label-field">Job Description *</label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  onBlur={() => handleBlur('jobDescription')}
                  rows={4}
                  placeholder="Paste the full job description here..."
                  className={`input-field resize-none ${touched.jobDescription && errors.jobDescription ? 'border-danger-500' : ''}`}
                />
                {touched.jobDescription && errors.jobDescription && <FieldError message={errors.jobDescription} />}
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="btn-primary w-full justify-center"
              >
                {generating ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
                {generating ? 'AI Writing...' : 'Generate Cover Letter'}
              </button>
            </div>
          </Card>
        </FadeIn>

        {/* Output */}
        <FadeIn delay={0.1} className="lg:col-span-3">
          <Card className="p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-semibold text-slate-900 dark:text-white">Generated Cover Letter</h3>
              {letter && !generating && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button onClick={handleCopy} className="btn-ghost text-xs px-2.5 py-1.5"><Copy className="w-3.5 h-3.5" /> Copy</button>
                  <button onClick={handleDownloadTxt} className="btn-ghost text-xs px-2.5 py-1.5"><FileText className="w-3.5 h-3.5" /> TXT</button>
                  <button onClick={handleDownloadDocx} className="btn-ghost text-xs px-2.5 py-1.5"><Download className="w-3.5 h-3.5" /> DOCX</button>
                  <button onClick={handleDownloadPdf} className="btn-ghost text-xs px-2.5 py-1.5"><Download className="w-3.5 h-3.5" /> PDF</button>
                  <button onClick={handlePrint} className="btn-ghost text-xs px-2.5 py-1.5"><Printer className="w-3.5 h-3.5" /> Print</button>
                  <button onClick={handleGenerate} className="btn-ghost text-xs px-2.5 py-1.5"><RefreshCw className="w-3.5 h-3.5" /> Regenerate</button>
                </div>
              )}
            </div>

            {/* Loading */}
            {generating && (
              <div className="flex-1 flex flex-col items-center justify-center py-16 gap-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-slate-200 dark:border-slate-800" />
                  <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-accent-600 animate-spin" />
                  <PenLine className="absolute inset-0 m-auto w-8 h-8 text-accent-500" />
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
                          i <= loadingStep ? 'w-8 bg-accent-500' : 'w-4 bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Empty */}
            {!generating && !letter && (
              <EmptyState
                icon={<PenLine />}
                title="No cover letter yet"
                description="Fill in the details and click Generate to create a professional cover letter."
              />
            )}

            {/* Result */}
            <AnimatePresence>
              {letter && !generating && result && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex-1 space-y-4"
                >
                  {/* Quality check */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 mb-3">
                      <Gauge className="w-4 h-4 text-primary-500" />
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Quality Check</h4>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                      {qualityMetrics.map((m) => (
                        <div key={m.label} className="text-center">
                          <ScoreCircle score={m.value} size={70} label="" />
                          <p className="text-xs text-slate-500 mt-1">{m.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <QualityRow icon={Target} label="Keyword Match" value={`${result.quality.keyword_match}%`} />
                      <QualityRow icon={Smile} label="Tone" value={result.quality.tone_analysis} />
                      <QualityRow icon={Ruler} label="Length" value={result.quality.length_analysis} />
                      <QualityRow icon={Type} label="Word Count" value={`${result.quality.word_count} words`} />
                    </div>
                    {result.quality.missing_information.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-semibold text-warning-600 dark:text-warning-500 mb-1.5 flex items-center gap-1">
                          <Info className="w-3 h-3" /> Missing Information
                        </p>
                        <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                          {result.quality.missing_information.map((m, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <XCircle className="w-3 h-3 text-warning-500 shrink-0 mt-0.5" /> {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Suggestions */}
                  <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/10 border border-primary-200 dark:border-primary-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-primary-500" />
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">AI Improvement Suggestions</h4>
                    </div>
                    <ul className="space-y-1.5">
                      {result.suggestions.map((s, i) => (
                        <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                          <Wand2 className="w-3 h-3 text-primary-400 shrink-0 mt-0.5" /> {s}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Letter */}
                  <textarea
                    value={letter}
                    onChange={(e) => setLetter(e.target.value)}
                    rows={16}
                    className="input-field resize-none font-serif text-sm leading-relaxed"
                  />
                  <button onClick={() => navigate('/dream-company')} className="btn-primary w-full justify-center">
                    Analyze Dream Company <ArrowRight className="w-4 h-4" />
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

function FieldError({ message }: { message: string }) {
  return (
    <p className="text-xs text-danger-500 mt-1.5 flex items-center gap-1">
      <XCircle className="w-3 h-3" /> {message}
    </p>
  );
}

function QualityRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-slate-900/40">
      <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <span className="text-slate-500 dark:text-slate-400">{label}:</span>
      <span className="font-medium text-slate-700 dark:text-slate-200 ml-auto text-right">{value}</span>
    </div>
  );
}
