import { useEffect, useState } from 'react';
import {
  TrendingUp, Activity, Award, Target, Briefcase, Sparkles, Quote, CheckCircle2,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { PageHeader, FadeIn, Stagger, StaggerItem, Card, ScoreCircle, Badge, ProgressBar } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { atsService, applicationService, dreamCompanyService } from '../services/dataService';
import { calculateCareerHealth } from '../services/aiService';
import type { Application, DreamCompanyAnalysis, AtsResult } from '../types';

const atsTrend = [
  { date: 'W1', score: 62 },
  { date: 'W2', score: 68 },
  { date: 'W3', score: 75 },
  { date: 'W4', score: 82 },
];

const matchTrend = [
  { date: 'W1', score: 70 },
  { date: 'W2', score: 76 },
  { date: 'W3', score: 84 },
  { date: 'W4', score: 87 },
];

const skillRadar = [
  { skill: 'Frontend', value: 85 },
  { skill: 'Backend', value: 78 },
  { skill: 'Database', value: 72 },
  { skill: 'Cloud', value: 45 },
  { skill: 'DevOps', value: 38 },
  { skill: 'Testing', value: 65 },
];

const appStatusData = [
  { name: 'Applied', value: 8, fill: '#3b82f6' },
  { name: 'Review', value: 4, fill: '#f59e0b' },
  { name: 'Interview', value: 2, fill: '#7c3aed' },
  { name: 'Selected', value: 1, fill: '#22c55e' },
];

const quotes = [
  'The only way to do great work is to love what you do. — Steve Jobs',
  'Opportunities don\u2019t happen, you create them. — Chris Grosser',
  'The future depends on what you do today. — Gandhi',
];

export function CareerDashboard() {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const [applications, setApplications] = useState<Application[]>([]);
  const [dreamAnalysis, setDreamAnalysis] = useState<DreamCompanyAnalysis | null>(null);
  const [atsResults, setAtsResults] = useState<AtsResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || profileLoading) return;
    Promise.all([
      applicationService.getApplications(user.id),
      dreamCompanyService.getLatestAnalysis(user.id),
      atsService.getAtsResults(user.id),
    ]).then(([apps, dream, ats]) => {
      setApplications(apps);
      setDreamAnalysis(dream);
      setAtsResults(ats);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user, profileLoading]);

  if (loading || profileLoading || !profile) {
    return (
      <div>
        <PageHeader title="Career Dashboard" icon={<TrendingUp />} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const latestAts = atsResults[0];
  const careerHealth = calculateCareerHealth({
    resumeQuality: latestAts?.resume_match_score ?? 50,
    atsScore: latestAts?.ats_score ?? 50,
    projectCount: profile.projects?.length ?? 0,
    skillCount: profile.skills?.length ?? 0,
    certificationCount: profile.certifications?.length ?? 0,
    profileCompletion: profile.profile_completion_percentage ?? 0,
    learningProgress: dreamAnalysis?.career_readiness_score ?? 0,
    applicationCount: applications.length,
  });

  const grade = careerHealth >= 90 ? 'A+' : careerHealth >= 80 ? 'A' : careerHealth >= 70 ? 'B' : careerHealth >= 60 ? 'C' : 'D';

  const recommendations = [
    profile.skills.length < 5 && 'Add more skills to your profile to improve match scores.',
    profile.projects.length < 2 && 'Add at least 2 projects to strengthen your resume.',
    !dreamAnalysis && 'Run a Dream Company analysis to identify skill gaps.',
    applications.length < 5 && 'Track more job applications to build your pipeline.',
    'Update your professional summary with keywords from target job descriptions.',
  ].filter(Boolean) as string[];

  return (
    <div>
      <PageHeader
        title="Career Health Dashboard"
        subtitle="A complete overview of your career readiness and progress."
        icon={<TrendingUp />}
      />

      {/* Hero card */}
      <FadeIn>
        <Card glass className="p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-accent-500/10 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-3">
              <ScoreCircle score={careerHealth} size={180} label="out of 100" />
              <Badge variant={careerHealth >= 80 ? 'success' : 'primary'}>Grade {grade}</Badge>
            </div>
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-4 w-full">
              <StatBox icon={Activity} label="ATS Score" value={latestAts?.ats_score ?? '--'} color="primary" />
              <StatBox icon={TrendingUp} label="Resume Match" value={`${latestAts?.resume_match_score ?? '--'}%`} color="accent" />
              <StatBox icon={Briefcase} label="Applications" value={applications.length} color="success" />
              <StatBox icon={Award} label="Certifications" value={profile.certifications?.length ?? 0} color="warning" />
              <StatBox icon={Target} label="Dream Co. Readiness" value={`${dreamAnalysis?.career_readiness_score ?? '--'}%`} color="primary" />
              <StatBox icon={Sparkles} label="Skills" value={profile.skills?.length ?? 0} color="accent" />
            </div>
          </div>
        </Card>
      </FadeIn>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <FadeIn>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">ATS Score Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={atsTrend}>
                <defs>
                  <linearGradient id="atsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} fill="url(#atsGrad)" dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>

        <FadeIn delay={0.1}>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Resume Match Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={matchTrend}>
                <defs>
                  <linearGradient id="matchGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Area type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2.5} fill="url(#matchGrad)" dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>

        <FadeIn>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Skill Radar</h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={skillRadar}>
                <PolarGrid stroke="#e2e8f0" strokeOpacity={0.5} />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>

        <FadeIn delay={0.1}>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Application Status</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={appStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                  {appStatusData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </FadeIn>
      </div>

      {/* Recommendations + Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FadeIn className="lg:col-span-2">
          <Card className="p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">AI Career Recommendations</h3>
            </div>
            <Stagger className="space-y-3">
              {recommendations.map((rec, i) => (
                <StaggerItem key={i}>
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                    <CheckCircle2 className="w-5 h-5 text-success-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-700 dark:text-slate-300">{rec}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </Card>
        </FadeIn>

        <FadeIn delay={0.1}>
          <Card className="p-6 h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Quote className="w-5 h-5 text-accent-500" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Weekly Motivation</h3>
            </div>
            <div className="flex-1 flex items-center">
              <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                "{quotes[new Date().getDay() % quotes.length]}"
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/60">
              <p className="text-xs text-slate-400 mb-2">Weekly Goal</p>
              <ProgressBar value={65} />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">Apply to 5 jobs this week (3/5)</p>
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

function StatBox({ icon: Icon, label, value, color }: { icon: typeof Activity; label: string; value: string | number; color: 'primary' | 'accent' | 'success' | 'warning' }) {
  const colors = {
    primary: 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300',
    accent: 'bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-300',
    success: 'bg-success-100 dark:bg-success-500/20 text-success-600 dark:text-success-500',
    warning: 'bg-warning-100 dark:bg-warning-500/20 text-warning-600 dark:text-warning-500',
  };
  return (
    <div className="p-4 rounded-xl bg-white/50 dark:bg-slate-800/30 backdrop-blur-sm">
      <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${colors[color]} mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-2xl font-bold font-heading text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
