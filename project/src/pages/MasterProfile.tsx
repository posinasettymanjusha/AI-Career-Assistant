import { useState } from 'react';
import { User, Plus, X, Trash2, Save, GraduationCap, Briefcase, FolderGit2, Award as AwardIcon, Languages } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Badge, ProgressBar, Spinner } from '../components/common';
import { useProfile } from '../hooks/useProfile';
import { profileService } from '../services/dataService';
import type { EducationItem, ExperienceItem, ProjectItem, CertificationItem } from '../types';

type Tab = 'personal' | 'summary' | 'skills' | 'education' | 'experience' | 'projects' | 'certifications' | 'links';

const tabs: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Summary', icon: User },
  { id: 'skills', label: 'Skills', icon: AwardIcon },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certifications', label: 'Certs', icon: AwardIcon },
  { id: 'links', label: 'Links', icon: Languages },
];

export function MasterProfile() {
  const { profile, setProfile, loading } = useProfile();
  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  if (loading || !profile) {
    return (
      <div>
        <PageHeader title="Master Profile" icon={<User />} />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    );
  }

  const update = (field: string, value: unknown) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const completion = calcCompletion(profile);
      const updated = await profileService.updateProfile(profile.user_id, {
        ...profile,
        profile_completion_percentage: completion,
      });
      setProfile(updated);
      toast.success('Profile saved successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    update('skills', [...profile.skills, newSkill.trim()]);
    setNewSkill('');
  };

  const removeSkill = (idx: number) => {
    update('skills', profile.skills.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <PageHeader
        title="Master Career Profile"
        subtitle="One profile, reused across all your job applications."
        icon={<User />}
        action={
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? <Spinner className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
            Save Profile
          </button>
        }
      />

      {/* Completion bar */}
      <FadeIn>
        <Card className="p-5 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Profile Completion
            </span>
            <Badge variant={calcCompletion(profile) >= 80 ? 'success' : 'warning'}>
              {calcCompletion(profile)}%
            </Badge>
          </div>
          <ProgressBar value={calcCompletion(profile)} />
        </Card>
      </FadeIn>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === t.id
                ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <FadeIn key={activeTab}>
        <Card className="p-6">
          {activeTab === 'personal' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full Name" value={profile.full_name ?? ''} onChange={(v) => update('full_name', v)} />
              <Field label="Email" value={profile.email ?? ''} onChange={(v) => update('email', v)} disabled />
              <Field label="Phone" value={profile.phone ?? ''} onChange={(v) => update('phone', v)} />
              <Field label="Location" value={profile.location ?? ''} onChange={(v) => update('location', v)} />
              <Field label="Career Interest" value={profile.career_interest ?? ''} onChange={(v) => update('career_interest', v)} />
              <Field label="Resume Headline" value={profile.resume_headline ?? ''} onChange={(v) => update('resume_headline', v)} />
            </div>
          )}

          {activeTab === 'summary' && (
            <div>
              <label className="label-field">Professional Summary</label>
              <textarea
                value={profile.professional_summary ?? ''}
                onChange={(e) => update('professional_summary', e.target.value)}
                rows={6}
                placeholder="Write a compelling professional summary..."
                className="input-field resize-none"
              />
            </div>
          )}

          {activeTab === 'skills' && (
            <div>
              <div className="flex gap-2 mb-4">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Add a skill (e.g. React, Java, Docker)"
                  className="input-field"
                />
                <button onClick={addSkill} className="btn-primary shrink-0">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.skills.length === 0 && (
                  <p className="text-sm text-slate-400">No skills added yet.</p>
                )}
                {profile.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium"
                  >
                    {skill}
                    <button onClick={() => removeSkill(idx)} className="hover:text-primary-900">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'education' && (
            <ListEditor
              items={profile.education}
              onChange={(items) => update('education', items)}
              renderItem={(item: EducationItem, set) => (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="Degree" value={item.degree} onChange={(v) => set({ ...item, degree: v })} />
                  <Field label="Institution" value={item.institution} onChange={(v) => set({ ...item, institution: v })} />
                  <Field label="Year" value={item.year} onChange={(v) => set({ ...item, year: v })} />
                </div>
              )}
              createNew={() => ({ degree: '', institution: '', year: '' })}
              label="Education"
            />
          )}

          {activeTab === 'experience' && (
            <ListEditor
              items={profile.experience}
              onChange={(items) => update('experience', items)}
              renderItem={(item: ExperienceItem, set) => (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Role" value={item.role} onChange={(v) => set({ ...item, role: v })} />
                  <Field label="Company" value={item.company} onChange={(v) => set({ ...item, company: v })} />
                  <Field label="Duration" value={item.duration} onChange={(v) => set({ ...item, duration: v })} />
                  <div className="sm:col-span-2">
                    <label className="label-field">Description</label>
                    <textarea value={item.description} onChange={(e) => set({ ...item, description: e.target.value })} rows={3} className="input-field resize-none" />
                  </div>
                </div>
              )}
              createNew={() => ({ role: '', company: '', duration: '', description: '' })}
              label="Experience"
            />
          )}

          {activeTab === 'projects' && (
            <ListEditor
              items={profile.projects}
              onChange={(items) => update('projects', items)}
              renderItem={(item: ProjectItem, set) => (
                <div className="grid grid-cols-1 gap-3">
                  <Field label="Project Name" value={item.name} onChange={(v) => set({ ...item, name: v })} />
                  <div>
                    <label className="label-field">Description</label>
                    <textarea value={item.description} onChange={(e) => set({ ...item, description: e.target.value })} rows={2} className="input-field resize-none" />
                  </div>
                  <Field label="Technologies (comma-separated)" value={item.technologies.join(', ')} onChange={(v) => set({ ...item, technologies: v.split(',').map((s) => s.trim()).filter(Boolean) })} />
                </div>
              )}
              createNew={() => ({ name: '', description: '', technologies: [] })}
              label="Project"
            />
          )}

          {activeTab === 'certifications' && (
            <ListEditor
              items={profile.certifications}
              onChange={(items) => update('certifications', items)}
              renderItem={(item: CertificationItem, set) => (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="Name" value={item.name} onChange={(v) => set({ ...item, name: v })} />
                  <Field label="Issuer" value={item.issuer} onChange={(v) => set({ ...item, issuer: v })} />
                  <Field label="Year" value={item.year} onChange={(v) => set({ ...item, year: v })} />
                </div>
              )}
              createNew={() => ({ name: '', issuer: '', year: '' })}
              label="Certification"
            />
          )}

          {activeTab === 'links' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="LinkedIn URL" value={profile.linkedin_url ?? ''} onChange={(v) => update('linkedin_url', v)} />
              <Field label="GitHub URL" value={profile.github_url ?? ''} onChange={(v) => update('github_url', v)} />
              <Field label="Portfolio URL" value={profile.portfolio_url ?? ''} onChange={(v) => update('portfolio_url', v)} />
              <div>
                <label className="label-field">Languages (comma-separated)</label>
                <input
                  value={profile.languages.join(', ')}
                  onChange={(e) => update('languages', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                  className="input-field"
                />
              </div>
            </div>
          )}
        </Card>
      </FadeIn>
    </div>
  );
}

function calcCompletion(p: { full_name?: string | null; phone?: string | null; location?: string | null; professional_summary?: string | null; skills: string[]; education: unknown[]; experience: unknown[]; projects: unknown[]; certifications: unknown[]; linkedin_url?: string | null; github_url?: string | null }): number {
  let filled = 0;
  let total = 10;
  if (p.full_name) filled++;
  if (p.phone) filled++;
  if (p.location) filled++;
  if (p.professional_summary) filled++;
  if (p.skills.length > 0) filled++;
  if (p.education.length > 0) filled++;
  if (p.experience.length > 0) filled++;
  if (p.projects.length > 0) filled++;
  if (p.certifications.length > 0) filled++;
  if (p.linkedin_url || p.github_url) filled++;
  return Math.round((filled / total) * 100);
}

function Field({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div>
      <label className="label-field">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="input-field" />
    </div>
  );
}

function ListEditor<T>({ items, onChange, renderItem, createNew, label }: { items: T[]; onChange: (items: T[]) => void; renderItem: (item: T, set: (item: T) => void) => React.ReactNode; createNew: () => T; label: string }) {
  const add = () => onChange([...items, createNew()]);
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const setItem = (idx: number, item: T) => onChange(items.map((it, i) => (i === idx ? item : it)));

  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 relative">
          <button onClick={() => remove(idx)} className="absolute top-3 right-3 text-slate-400 hover:text-danger-500">
            <Trash2 className="w-4 h-4" />
          </button>
          {renderItem(item, (it) => setItem(idx, it))}
        </div>
      ))}
      <button onClick={add} className="btn-secondary w-full justify-center">
        <Plus className="w-4 h-4" /> Add {label}
      </button>
    </div>
  );
}
