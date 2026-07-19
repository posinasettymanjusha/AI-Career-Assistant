import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Sparkles, ArrowRight, CheckCircle2, XCircle, BookOpen, FolderGit2, Award, Map, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Badge, ScoreCircle, Spinner, EmptyState } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { dreamCompanyService } from '../services/dataService';
import { analyzeDreamCompany, SUPPORTED_COMPANIES } from '../services/aiService';
import type { DreamCompanyResult } from '../types';

export function DreamCompany() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DreamCompanyResult | null>(null);

  const handleAnalyze = async () => {
    if (!user || !profile) return;
    if (!selectedCompany) {
      toast.error('Please select a company');
      return;
    }
    setAnalyzing(true);
    setResult(null);
    try {
      const res = await analyzeDreamCompany(selectedCompany, profile.skills ?? []);
      await dreamCompanyService.saveAnalysis(user.id, {
        company_name: res.company_name,
        current_skills: res.current_skills,
        missing_skills: res.missing_skills,
        recommended_courses: res.recommended_courses,
        recommended_projects: res.recommended_projects,
        recommended_certifications: res.recommended_certifications,
        career_roadmap: res.career_roadmap,
        career_readiness_score: res.career_readiness_score,
        estimated_timeline: res.estimated_timeline,
      });
      setResult(res);
      toast.success('Gap analysis complete!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Dream Company Gap Analysis"
        subtitle="See how your skills stack up against your dream company and get a learning roadmap."
        icon={<Target />}
      />

      {/* Company selector */}
      <FadeIn>
        <Card className="p-6 mb-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Select Your Dream Company</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {SUPPORTED_COMPANIES.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCompany(c)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedCompany === c
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            onClick={handleAnalyze}
            disabled={analyzing || !selectedCompany}
            className="btn-primary"
          >
            {analyzing ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
            {analyzing ? 'AI Analyzing...' : 'Analyze Gap'}
          </button>
        </Card>
      </FadeIn>

      {analyzing && (
        <Card className="p-6">
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-accent-600 animate-spin" />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Comparing your skills with {selectedCompany}...</p>
          </div>
        </Card>
      )}

      {!analyzing && !result && (
        <Card className="p-6">
          <EmptyState
            icon={<Target />}
            title="No analysis yet"
            description="Select a company above and click Analyze Gap to see your readiness score and learning roadmap."
          />
        </Card>
      )}

      <AnimatePresence>
        {result && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Readiness score */}
            <FadeIn>
              <Card className="p-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <ScoreCircle score={result.career_readiness_score} size={160} label="readiness" />
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                      {result.company_name} Readiness
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {result.career_readiness_score >= 75
                        ? "You're close! Focus on the remaining gaps below."
                        : result.career_readiness_score >= 50
                          ? "Good progress — a focused learning plan will get you there."
                          : "Significant gaps detected. Follow the roadmap to close them."}
                    </p>
                    <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
                      <Clock className="w-4 h-4 text-warning-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        Estimated timeline: <strong>{result.estimated_timeline}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </FadeIn>

            {/* Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FadeIn>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-success-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Skills You Have</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.current_skills.length === 0 ? (
                      <p className="text-sm text-slate-400">No matching skills yet — add skills to your profile.</p>
                    ) : (
                      result.current_skills.map((s) => <Badge key={s} variant="success">{s}</Badge>)
                    )}
                  </div>
                </Card>
              </FadeIn>

              <FadeIn delay={0.1}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <XCircle className="w-5 h-5 text-danger-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Missing Skills</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.missing_skills.length === 0 ? (
                      <p className="text-sm text-slate-400">No gaps — you're ready!</p>
                    ) : (
                      result.missing_skills.map((s) => <Badge key={s} variant="danger">{s}</Badge>)
                    )}
                  </div>
                </Card>
              </FadeIn>
            </div>

            {/* Roadmap */}
            <FadeIn delay={0.15}>
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Map className="w-5 h-5 text-primary-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Learning Roadmap</h3>
                </div>
                <div className="space-y-3">
                  {result.career_roadmap.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300 text-sm font-semibold shrink-0">
                          {step.step}
                        </div>
                        {i < result.career_roadmap.length - 1 && (
                          <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-800 mt-1" />
                        )}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{step.topic}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </FadeIn>

            {/* Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FadeIn delay={0.2}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-5 h-5 text-accent-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Courses</h3>
                  </div>
                  <div className="space-y-2">
                    {result.recommended_courses.map((c, i) => (
                      <a key={i} href={c.url} target="_blank" rel="noreferrer" className="block p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.platform}</p>
                      </a>
                    ))}
                  </div>
                </Card>
              </FadeIn>

              <FadeIn delay={0.25}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FolderGit2 className="w-5 h-5 text-success-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Projects</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {result.recommended_projects.map((p, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <span className="text-success-400 mt-1">•</span>{p}
                      </li>
                    ))}
                  </ul>
                </Card>
              </FadeIn>

              <FadeIn delay={0.3}>
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Award className="w-5 h-5 text-warning-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Certifications</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {result.recommended_certifications.map((c, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <span className="text-warning-400 mt-1">•</span>{c}
                      </li>
                    ))}
                  </ul>
                </Card>
              </FadeIn>
            </div>

            <FadeIn delay={0.35}>
              <div className="flex justify-center">
                <button onClick={() => navigate('/career-dashboard')} className="btn-primary">
                  View Career Dashboard <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </FadeIn>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
