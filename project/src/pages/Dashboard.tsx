import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Sparkles,
  PenLine,
  Target,
  TrendingUp,
  ArrowRight,
  Activity,
  Award,
  CheckCircle2,
  Rocket,
  ScanLine,
  Wand2,
  Mail,
  GraduationCap,
  LineChart,
  UserRound,
  BarChart3,
} from 'lucide-react';
import { PageHeader, FadeIn, Stagger, StaggerItem, Card, ScoreCircle, Badge, EmptyState } from '../components/common';
import { useProfile } from '../hooks/useProfile';
import { resumeService, jobService, atsService, applicationService, dreamCompanyService } from '../services/dataService';
import { calculateCareerHealth } from '../services/aiService';
import type { Resume, JobDescription, AtsResult, Application, DreamCompanyAnalysis } from '../types';

const skillRadarData = [
  { skill: 'Frontend', value: 85 },
  { skill: 'Backend', value: 78 },
  { skill: 'Database', value: 72 },
  { skill: 'Cloud', value: 45 },
  { skill: 'DevOps', value: 38 },
  { skill: 'Testing', value: 65 },
];

const trendData = [
  { date: 'Week 1', score: 62 },
  { date: 'Week 2', score: 68 },
  { date: 'Week 3', score: 75 },
  { date: 'Week 4', score: 82 },
];

const LEARNING_RECOMMENDATIONS = [
  { skill: 'AWS', course: 'AWS Certified Solutions Architect', platform: 'Udemy', level: 'Intermediate' },
  { skill: 'Docker', course: 'Docker & Kubernetes Complete Guide', platform: 'Coursera', level: 'Beginner' },
  { skill: 'System Design', course: 'System Design Interview Prep', platform: 'Educative', level: 'Advanced' },
  { skill: 'GraphQL', course: 'GraphQL with React', platform: 'YouTube', level: 'Intermediate' },
];

export function Dashboard() {
  const { profile, loading: profileLoading } = useProfile();
  const [resume, setResume] = useState<Resume | null>(null);
  const [latestJob, setLatestJob] = useState<JobDescription | null>(null);
  const [latestAts, setLatestAts] = useState<AtsResult | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [dreamAnalysis, setDreamAnalysis] = useState<DreamCompanyAnalysis | null>(null);
  const [allAtsResults, setAllAtsResults] = useState<AtsResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const userId = profile?.user_id;
        if (!userId) return;
        const [r, j, a, apps, d, allA] = await Promise.all([
          resumeService.getLatestResume(userId),
          jobService.getLatestJob(userId),
          atsService.getLatestAtsResult(userId),
          applicationService.getApplications(userId),
          dreamCompanyService.getLatestAnalysis(userId),
          atsService.getAtsResults(userId),
        ]);
        setResume(r);
        setLatestJob(j);
        setLatestAts(a);
        setApplications(apps);
        setDreamAnalysis(d);
        setAllAtsResults(allA);
      } catch (err) {
        console.error('Dashboard load failed:', err);
      } finally {
        setLoading(false);
      }
    }
    if (!profileLoading) load();
  }, [profileLoading, profile?.user_id]);

  const careerHealth = profile
    ? calculateCareerHealth({
        resumeQuality: latestAts?.resume_match_score ?? 50,
        atsScore: latestAts?.ats_score ?? 50,
        projectCount: profile.projects?.length ?? 0,
        skillCount: profile.skills?.length ?? 0,
        certificationCount: profile.certifications?.length ?? 0,
        profileCompletion: profile.profile_completion_percentage ?? 0,
        learningProgress: dreamAnalysis?.career_readiness_score ?? 0,
        applicationCount: applications.length,
      })
    : 0;

  const quickActions = [
    { to: '/resume', label: 'Upload Resume', icon: FileText, color: 'from-primary-500 to-primary-600' },
    { to: '/job-analysis', label: 'Analyze Job', icon: Briefcase, color: 'from-accent-500 to-accent-600' },
    { to: '/cover-letter', label: 'Cover Letter', icon: PenLine, color: 'from-success-500 to-success-600' },
    { to: '/dream-company', label: 'Dream Company', icon: Target, color: 'from-warning-500 to-warning-600' },
  ];

  if (loading || profileLoading) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Your career at a glance" icon={<LayoutDashboard />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${profile?.full_name || 'there'}! Here's your career overview.`}
        icon={<LayoutDashboard />}
      />

      {/* Welcome Hero Banner */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl mb-6 bg-gradient-to-br from-primary-700 via-primary-600 to-accent-600 dark:from-primary-800 dark:via-primary-700 dark:to-accent-800 shadow-xl">
          {/* Decorative blobs */}
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 w-72 h-72 rounded-full bg-accent-400/20 blur-3xl" />
          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            {/* Left: text + checklist */}
            <div className="flex-1 max-w-2xl">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/20">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-white/80 tracking-wide uppercase">
                  CareerPilot AI
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white leading-tight">
                Your Personal AI Career Copilot
              </h2>
              <p className="text-sm sm:text-base text-white/80 mt-2">
                One platform that helps you land your dream job faster.
              </p>

              {/* Feature checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mt-5">
                {[
                  { icon: ScanLine, label: 'Build ATS-friendly resumes' },
                  { icon: Briefcase, label: 'Analyze Job Descriptions' },
                  { icon: Wand2, label: 'Optimize your Resume' },
                  { icon: Mail, label: 'Generate Cover Letters' },
                  { icon: GraduationCap, label: 'Identify Skill Gaps' },
                  { icon: LineChart, label: 'Track Career Growth' },
                ].map((f) => (
                  <div key={f.label} className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-6 h-6 rounded-md bg-white/15 ring-1 ring-white/20 shrink-0">
                      <f.icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-sm text-white/90 font-medium">{f.label}</span>
                  </div>
                ))}
              </div>

              {/* CTA buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-primary-700 font-semibold text-sm shadow-lg hover:bg-white/90 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <UserRound className="w-4 h-4" />
                  Complete Profile
                </Link>
                <Link
                  to="/resume"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25 text-white font-semibold text-sm hover:bg-white/25 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <FileText className="w-4 h-4" />
                  Upload Resume
                </Link>
              </div>
            </div>

            {/* Right: career health ring */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44">
                <svg className="-rotate-90" viewBox="0 0 120 120" width="100%" height="100%">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
                  <circle
                    cx="60" cy="60" r="52" fill="none" stroke="white" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={2 * Math.PI * 52 - (careerHealth / 100) * 2 * Math.PI * 52}
                    style={{ transition: 'stroke-dashoffset 1.2s ease-out' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold font-heading text-white">{careerHealth}</span>
                  <span className="text-xs text-white/70 mt-0.5">Career Health</span>
                </div>
              </div>
              <Badge variant="primary" className="bg-white/15 text-white ring-1 ring-white/20">
                {careerHealth >= 80 ? 'Excellent' : careerHealth >= 60 ? 'Good' : 'Needs Work'}
              </Badge>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Stat cards */}
      <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StaggerItem>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300">
                <Activity className="w-5 h-5" />
              </div>
              <Badge variant={careerHealth >= 80 ? 'success' : careerHealth >= 60 ? 'primary' : 'warning'}>
                {careerHealth >= 80 ? 'Excellent' : careerHealth >= 60 ? 'Good' : 'Needs Work'}
              </Badge>
            </div>
            <p className="text-3xl font-bold font-heading text-slate-900 dark:text-white">
              {careerHealth}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Career Health Score</p>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-300">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold font-heading text-slate-900 dark:text-white">
              {latestAts?.ats_score ?? '--'}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Latest ATS Score</p>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-success-100 dark:bg-success-500/20 text-success-600 dark:text-success-500">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold font-heading text-slate-900 dark:text-white">
              {latestAts?.resume_match_score ?? '--'}%
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Resume Match</p>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-warning-100 dark:bg-warning-500/20 text-warning-600 dark:text-warning-500">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold font-heading text-slate-900 dark:text-white">
              {profile?.profile_completion_percentage ?? 0}%
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Profile Completion</p>
          </Card>
        </StaggerItem>
      </Stagger>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <FadeIn delay={0.1} className="lg:col-span-2">
          <Card className="p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">Career Progress</h3>
              <Badge variant="primary">Last 4 weeks</Badge>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '13px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#scoreGrad)"
                  dot={{ r: 4, fill: '#3b82f6' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>

        <FadeIn delay={0.2}>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Skill Distribution</h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={skillRadarData}>
                <PolarGrid stroke="#e2e8f0" strokeOpacity={0.5} />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>
      </div>

      {/* Top Missing Skills + Learning Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <FadeIn delay={0.1}>
          <Card className="p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="w-5 h-5 text-warning-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Top Missing Skills</h3>
            </div>
            {latestAts?.missing_skills && latestAts.missing_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {latestAts.missing_skills.slice(0, 8).map((s) => (
                  <Badge key={s} variant="danger">{s}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No missing skills detected. Run an ATS analysis to see gaps.</p>
            )}
          </Card>
        </FadeIn>

        <FadeIn delay={0.15}>
          <Card className="p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
              <Wand2 className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Learning Recommendations</h3>
            </div>
            <div className="space-y-2">
              {LEARNING_RECOMMENDATIONS.map((rec) => (
                <div key={rec.skill} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{rec.course}</p>
                    <p className="text-xs text-slate-400">{rec.platform} • {rec.level}</p>
                  </div>
                  <Badge variant="primary">{rec.skill}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </FadeIn>
      </div>

      {/* Recent ATS Reports */}
      {allAtsResults.length > 0 && (
        <FadeIn delay={0.2} className="mb-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-accent-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Recent ATS Reports</h3>
              </div>
              <Link to="/ats-score" className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {allAtsResults.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                      (r.ats_score ?? 0) >= 70 ? 'bg-success-100 dark:bg-success-500/20 text-success-600' :
                      (r.ats_score ?? 0) >= 50 ? 'bg-warning-100 dark:bg-warning-500/20 text-warning-600' :
                      'bg-danger-100 dark:bg-danger-500/20 text-danger-600'
                    }`}>
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">ATS Score: {r.ats_score ?? '--'}%</p>
                      <p className="text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={(r.ats_score ?? 0) >= 70 ? 'success' : (r.ats_score ?? 0) >= 50 ? 'warning' : 'danger'}>
                      {(r.ats_score ?? 0) >= 70 ? 'Strong' : (r.ats_score ?? 0) >= 50 ? 'Good' : 'Needs Work'}
                    </Badge>
                    {r.hiring_probability && (
                      <Badge variant="primary">{r.hiring_probability}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </FadeIn>
      )}

      {/* Quick actions + health circle */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FadeIn delay={0.15} className="lg:col-span-2">
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickActions.map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all"
                >
                  <div className={`flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br ${a.color} text-white shadow-md`}>
                    <a.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 text-center">
                    {a.label}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Recent Activity
              </h4>
              <div className="space-y-2">
                {resume && (
                  <ActivityItem icon={FileText} label={`Resume "${resume.file_name}" uploaded`} time={new Date(resume.upload_date).toLocaleDateString()} />
                )}
                {latestJob && (
                  <ActivityItem icon={Briefcase} label={`Job analyzed: ${latestJob.job_title ?? 'N/A'}`} time={new Date(latestJob.analysis_date).toLocaleDateString()} />
                )}
                {latestAts && (
                  <ActivityItem icon={TrendingUp} label={`ATS score: ${latestAts.ats_score}%`} time={new Date(latestAts.created_at).toLocaleDateString()} />
                )}
                {!resume && !latestJob && !latestAts && (
                  <EmptyState
                    icon={<Sparkles />}
                    title="No activity yet"
                    description="Start by uploading your resume and analyzing a job description."
                    action={
                      <Link to="/resume" className="btn-primary text-sm">
                        Upload Resume <ArrowRight className="w-4 h-4" />
                      </Link>
                    }
                  />
                )}
              </div>
            </div>
          </Card>
        </FadeIn>

        <FadeIn delay={0.25}>
          <Card className="p-6 h-full flex flex-col items-center justify-center">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 text-center">
              Career Health
            </h3>
            <ScoreCircle score={careerHealth} size={160} label="out of 100" />
            <div className="mt-6 w-full space-y-2">
              <HealthRow label="Resume" value={latestAts?.resume_match_score ?? 0} />
              <HealthRow label="ATS" value={latestAts?.ats_score ?? 0} />
              <HealthRow label="Profile" value={profile?.profile_completion_percentage ?? 0} />
              <HealthRow label="Dream Co." value={dreamAnalysis?.career_readiness_score ?? 0} />
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

function ActivityItem({ icon: Icon, label, time }: { icon: typeof FileText; label: string; time: string }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
        <Icon className="w-4 h-4" />
      </div>
      <span className="text-sm text-slate-700 dark:text-slate-300 flex-1">{label}</span>
      <span className="text-xs text-slate-400">{time}</span>
    </div>
  );
}

function HealthRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <div className="flex items-center gap-2 flex-1 max-w-[60%] ml-3">
        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
            style={{ width: `${value}%` }}
          />
        </div>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 w-8 text-right">
          {value}
        </span>
      </div>
    </div>
  );
}
