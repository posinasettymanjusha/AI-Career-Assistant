import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Check, X, Lightbulb, Type, ListChecks, KeyRound, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Badge, Spinner, EmptyState } from '../components/common';
import { useProfile } from '../hooks/useProfile';
import { optimizeResume, COMMON_ROLES } from '../services/aiService';
import type { ResumeOptimizationResult } from '../types';

export function ResumeOptimizer() {
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'common' | 'custom'>('common');
  const [selectedRole, setSelectedRole] = useState('Software Engineer');
  const [customRole, setCustomRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState<ResumeOptimizationResult | null>(null);
  const [accepted, setAccepted] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (profile?.career_interest) {
      const interest = profile.career_interest;
      const match = COMMON_ROLES.find((r) => r.toLowerCase().includes(interest.toLowerCase()) || interest.toLowerCase().includes(r.toLowerCase()));
      if (match) setSelectedRole(match);
      else { setMode('custom'); setCustomRole(interest); }
    }
  }, [profile]);

  const jobTitle = mode === 'common' ? selectedRole : customRole.trim();

  const handleOptimize = async () => {
    if (!profile) return;
    if (!jobTitle) {
      toast.error('Please select or enter a job title');
      return;
    }
    setOptimizing(true);
    setResult(null);
    setAccepted(new Set());
    try {
      const res = await optimizeResume(
        profile.professional_summary ?? '',
        profile.projects ?? [],
        profile.skills ?? [],
        jobTitle,
        jobDescription.trim() || undefined,
      );
      setResult(res);
      toast.success('Resume optimized!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Optimization failed');
    } finally {
      setOptimizing(false);
    }
  };

  const toggleAccept = (idx: number) => {
    setAccepted((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div>
      <PageHeader
        title="AI Resume Optimizer"
        subtitle="Get AI-powered suggestions to improve your resume for any job role."
        icon={<Sparkles />}
      />

      {/* Job target selector */}
      <FadeIn>
        <Card className="p-5 mb-6">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Target Job Role</h3>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('common')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'common'
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Common Roles
            </button>
            <button
              onClick={() => setMode('custom')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'custom'
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Custom Title
            </button>
          </div>

          {mode === 'common' ? (
            <div className="flex flex-wrap gap-2">
              {COMMON_ROLES.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedRole === role
                      ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 ring-1 ring-primary-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          ) : (
            <input
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. AI Engineer, Prompt Engineer, Cloud Engineer, DevOps Engineer..."
              className="input-field"
            />
          )}

          <div className="mt-4">
            <label className="label-field">Job Description (optional — improves accuracy)</label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={4}
              placeholder="Paste the job description for more targeted suggestions..."
              className="input-field resize-none"
            />
          </div>

          <button
            onClick={handleOptimize}
            disabled={optimizing || !jobTitle}
            className="btn-primary w-full justify-center mt-4"
          >
            {optimizing ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
            {optimizing ? 'Optimizing...' : `Optimize for ${jobTitle || 'Role'}`}
          </button>
        </Card>
      </FadeIn>

      {optimizing && (
        <Card className="p-6">
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary-600 animate-spin" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">AI is improving your resume...</p>
          </div>
        </Card>
      )}

      {!optimizing && !result && (
        <Card className="p-6">
          <EmptyState
            icon={<Sparkles />}
            title="No optimizations yet"
            description="Select a job role and click Optimize to see AI-powered resume improvements."
          />
        </Card>
      )}

      <AnimatePresence>
        {result && !optimizing && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Summary + Headline */}
            <FadeIn>
              <Card className="p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                  <Type className="w-5 h-5 text-primary-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Summary & Headline</h3>
                </div>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-accent-50 dark:bg-accent-900/20 border-l-2 border-accent-500">
                    <p className="text-xs text-accent-500 mb-1">Resume Headline (AI)</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{result.headline}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border-l-2 border-slate-300 dark:border-slate-700">
                    <p className="text-xs text-slate-400 mb-1">Before</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {profile?.professional_summary || '(empty)'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20 border-l-2 border-primary-500">
                    <p className="text-xs text-primary-500 mb-1">After (AI)</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{result.summary}</p>
                  </div>
                </div>
              </Card>
            </FadeIn>

            {/* Skills suggestions */}
            <FadeIn delay={0.1}>
              <Card className="p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                  <ListChecks className="w-5 h-5 text-accent-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Skill Suggestions</h3>
                </div>
                <div className="space-y-3">
                  {result.skills.length === 0 ? (
                    <p className="text-sm text-slate-400">Your skills already align well for this role.</p>
                  ) : (
                    result.skills.map((s, i) => (
                      <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.skill}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.suggestion}</p>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </FadeIn>

            {/* Keywords */}
            <FadeIn delay={0.15}>
              <Card className="p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                  <KeyRound className="w-5 h-5 text-warning-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Keywords to Include</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords.length === 0 ? (
                    <p className="text-sm text-slate-400">All key keywords are already present.</p>
                  ) : (
                    result.keywords.map((k) => (
                      <Badge key={k} variant="warning">{k}</Badge>
                    ))
                  )}
                </div>
              </Card>
            </FadeIn>

            {/* Certifications */}
            <FadeIn delay={0.2}>
              <Card className="p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-5 h-5 text-success-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Recommended Certifications</h3>
                </div>
                <ul className="space-y-2">
                  {result.certifications.map((c, i) => (
                    <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                      <span className="text-success-400 mt-1">•</span>{c}
                    </li>
                  ))}
                </ul>
              </Card>
            </FadeIn>

            {/* Projects before/after */}
            <FadeIn delay={0.25} className="lg:col-span-2">
              <Card className="p-6">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Project Improvements</h3>
                <div className="space-y-4">
                  {result.projects.length === 0 ? (
                    <p className="text-sm text-slate-400">Add projects to your profile to get improvement suggestions.</p>
                  ) : (
                    result.projects.map((p, i) => (
                      <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">{p.name}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border-l-2 border-slate-300 dark:border-slate-700">
                            <p className="text-xs text-slate-400 mb-1">Before</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">{p.before}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-success-50 dark:bg-success-500/10 border-l-2 border-success-500">
                            <p className="text-xs text-success-600 dark:text-success-500 mb-1">After (AI)</p>
                            <p className="text-sm text-slate-700 dark:text-slate-200">{p.after}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            onClick={() => toggleAccept(i)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              accepted.has(i)
                                ? 'bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-500'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {accepted.has(i) ? 'Accepted' : 'Accept'}
                          </button>
                          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </FadeIn>

            {/* Tips */}
            <FadeIn delay={0.3} className="lg:col-span-2">
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-warning-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Formatting & Action Verb Tips</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Formatting Tips</p>
                    <ul className="space-y-1.5">
                      {result.formatting_tips.map((t, i) => (
                        <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                          <span className="text-primary-400 mt-1">•</span>{t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Recommended Action Verbs</p>
                    <div className="flex flex-wrap gap-2">
                      {result.action_verbs.map((v) => (
                        <Badge key={v} variant="primary">{v}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={() => navigate('/cover-letter')} className="btn-primary w-full justify-center mt-6">
                  Generate Cover Letter <ArrowRight className="w-4 h-4" />
                </button>
              </Card>
            </FadeIn>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
