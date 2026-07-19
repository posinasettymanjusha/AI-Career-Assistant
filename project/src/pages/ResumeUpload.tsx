import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, UploadCloud, FileCheck2, Sparkles, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { PageHeader, FadeIn, Card, Badge, EmptyState, Spinner } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { resumeService, profileService } from '../services/dataService';
import { parseResume } from '../services/aiService';
import type { Resume, ParsedResumeResult } from '../types';

export function ResumeUpload() {
  const { user } = useAuth();
  const { profile, reload } = useProfile();
  const navigate = useNavigate();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [parsedResult, setParsedResult] = useState<ParsedResumeResult | null>(null);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load existing resumes on mount
  useState(() => {
    if (user) {
      resumeService.getResumes(user.id).then(setResumes).catch(() => {});
    }
  });

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0 || !user) return;
    const file = files[0];
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|docx)$/i)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }

    setUploading(true);
    try {
      const resume = await resumeService.createResume(user.id, file.name, file.size);
      setResumes((prev) => [resume, ...prev]);
      setSelectedResume(resume);
      toast.success('Resume uploaded! Ready to parse.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [user]);

  const handleParse = async () => {
    if (!selectedResume || !user) return;
    setParsing(true);
    setParsedResult(null);
    try {
      const result = await parseResume(selectedResume.file_name);
      await resumeService.saveParsedResume(user.id, selectedResume.id, {
        name: result.name,
        email: result.email,
        phone: result.phone,
        skills: result.skills,
        education: result.education,
        experience: result.experience,
        projects: result.projects,
        certifications: result.certifications,
        languages: result.languages,
        achievements: result.achievements,
        confidence: result.confidence,
      });

      // Auto-populate profile if it's sparse
      if (profile && profile.skills.length === 0) {
        await profileService.updateProfile(user.id, {
          skills: result.skills,
          education: result.education,
          experience: result.experience,
          projects: result.projects,
          certifications: result.certifications,
          languages: result.languages,
          full_name: profile.full_name || result.name,
          phone: profile.phone || result.phone,
        });
        reload();
      }

      setParsedResult(result);
      toast.success('Resume parsed successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Parsing failed');
    } finally {
      setParsing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await resumeService.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      if (selectedResume?.id === id) {
        setSelectedResume(null);
        setParsedResult(null);
      }
      toast.success('Resume deleted');
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  return (
    <div>
      <PageHeader
        title="Resume Upload & Parser"
        subtitle="Upload your resume and let AI extract structured information."
        icon={<FileText />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload zone */}
        <FadeIn>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Upload Resume</h3>

            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                dragging
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-600'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Spinner className="w-8 h-8" />
                  <p className="text-sm text-slate-500">Uploading...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Drag & drop or click to browse
                    </p>
                    <p className="text-xs text-slate-400 mt-1">PDF or DOCX, max 5MB</p>
                  </div>
                </div>
              )}
            </div>

            {/* Resume list */}
            {resumes.length > 0 && (
              <div className="mt-6 space-y-2">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Uploaded Resumes</h4>
                {resumes.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => { setSelectedResume(r); setParsedResult(null); }}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedResume?.id === r.id
                        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <FileCheck2 className="w-5 h-5 text-primary-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                        {r.file_name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(r.upload_date).toLocaleDateString()} · {r.status}
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }}
                      className="text-slate-400 hover:text-danger-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedResume && (
              <button
                onClick={handleParse}
                disabled={parsing}
                className="btn-primary w-full justify-center mt-6"
              >
                {parsing ? <Spinner className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
                {parsing ? 'AI Parsing...' : 'Parse with AI'}
              </button>
            )}
          </Card>
        </FadeIn>

        {/* Parse results */}
        <FadeIn delay={0.1}>
          <Card className="p-6 h-full">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">AI Extraction Results</h3>

            {!selectedResume && !parsing && (
              <EmptyState
                icon={<FileText />}
                title="No resume selected"
                description="Upload and select a resume to see AI-extracted information."
              />
            )}

            {parsing && (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-800" />
                  <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary-600 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">AI is reading your resume...</p>
                  <p className="text-xs text-slate-400 mt-1">Extracting skills, experience, projects & more</p>
                </div>
              </div>
            )}

            <AnimatePresence>
              {parsedResult && !parsing && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-2 text-success-600 dark:text-success-500">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-sm font-medium">Parsing complete</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InfoRow label="Name" value={parsedResult.name} />
                    <InfoRow label="Email" value={parsedResult.email} />
                    <InfoRow label="Phone" value={parsedResult.phone} />
                    <InfoRow label="Languages" value={parsedResult.languages.join(', ')} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Skills (with AI confidence)</p>
                    <div className="flex flex-wrap gap-2">
                      {parsedResult.skills.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-medium">
                          {s}
                          <Badge variant={parsedResult.confidence[s] >= 85 ? 'success' : 'warning'}>
                            {parsedResult.confidence[s]}%
                          </Badge>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Experience</p>
                    <div className="space-y-2">
                      {parsedResult.experience.map((e, i) => (
                        <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{e.role} · {e.company}</p>
                          <p className="text-xs text-slate-400">{e.duration}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{e.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Projects</p>
                    <div className="space-y-2">
                      {parsedResult.projects.map((p, i) => (
                        <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{p.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.description}</p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {p.technologies.map((t) => (
                              <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300">{t}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/job-analysis')}
                    className="btn-secondary w-full justify-center"
                  >
                    Analyze a Job Description <ArrowRight className="w-4 h-4" />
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{value || '—'}</p>
    </div>
  );
}
