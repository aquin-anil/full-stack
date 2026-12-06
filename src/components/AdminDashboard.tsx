import React, { useEffect, useState } from 'react';
import {
  CloudUpload,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { AdminSection, Announcement } from '../types/lms';
import {
  AdminChaptersEditor,
  AdminCoursesEditor,
  AdminProjectsEditor,
  AdminRichLessonEditor,
  AdminQuizzesEditor,
} from './AdminCurriculumEditors';

const ADMIN_TABS: { id: AdminSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'students', label: 'Students' },
  { id: 'courses', label: 'Courses' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'lessons', label: 'Rich Lessons' },
  { id: 'quizzes', label: 'Quizzes & Questions' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Platform Settings' },
];

export const AdminDashboard: React.FC = () => {
  const {
    user,
    isAdmin,
    setSignInModalOpen,
    courses,
    chapters,
    lessons,
    quizzes,
    projects,
    certificates,
    announcements,
    settings,
    adminStudents,
    loadAdminStudents,
    createAnnouncement,
    deleteAnnouncement,
    updatePlatformSettings,
    syncSeedCurriculumToFirestore,
  } = useLms();

  const [section, setSection] = useState<AdminSection>('overview');
  const [syncNotice, setSyncNotice] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('Curriculum');
  const [studentQuery, setStudentQuery] = useState('');

  useEffect(() => {
    if (isAdmin && section === 'students') {
      void loadAdminStudents();
    }
  }, [isAdmin, section, loadAdminStudents]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-16">
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-8 text-center space-y-4">
          <Lock className="w-8 h-8 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold text-slate-100">Protected Administrator Studio</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            {!user
              ? 'Sign in with an authorized administrator account to manage courses, rich lessons, quizzes, student records, and platform rules.'
              : `Signed in as ${user.email}, which does not hold administrator privileges in Firestore.`}
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => setSignInModalOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              Sign In as Admin
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSync = async () => {
    setSyncNotice('Syncing curriculum to Firestore...');
    await syncSeedCurriculumToFirestore();
    setSyncNotice('All courses, chapters, lessons, quizzes, and projects synced to Firestore.');
    setTimeout(() => setSyncNotice(''), 3500);
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    await createAnnouncement({ title: annTitle, body: annBody, category: annCategory });
    setAnnTitle('');
    setAnnBody('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Admin Session ({user.email})</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1">Admin Content &amp; Operations Studio</h1>
        </div>
        <button
          type="button"
          onClick={() => void handleSync()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          <CloudUpload className="w-4 h-4" />
          Sync Curriculum to Firestore
        </button>
      </div>

      {syncNotice && (
        <div className="rounded-lg bg-cyan-950/40 border border-cyan-500/40 px-4 py-2.5 text-xs text-cyan-200">
          {syncNotice}
        </div>
      )}

      {/* Admin Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#111827] border border-slate-800">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              section === t.id
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-5">
              <div className="text-xs text-slate-400">Total Courses</div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums mt-1">
                {courses.length} ({courses.filter((c) => c.published).length} published)
              </div>
            </div>
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-5">
              <div className="text-xs text-slate-400">Chapters &amp; Lessons</div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums mt-1">
                {chapters.length} ch · {lessons.length} lessons
              </div>
            </div>
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-5">
              <div className="text-xs text-slate-400">Quizzes &amp; Projects</div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums mt-1">
                {quizzes.length} quizzes · {projects.length} projects
              </div>
            </div>
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-5">
              <div className="text-xs text-slate-400">Prerequisite Enforcement</div>
              <div className="text-2xl font-bold text-cyan-400 mt-1">
                {settings.enforcePrerequisites ? 'Strict Locks' : 'Flexible'}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'students' && (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-100">
              Registered Student Accounts ({adminStudents.length})
            </h2>
            <input
              type="search"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Filter students..."
              className="rounded-lg bg-[#090D16] border border-slate-800 px-3 py-1.5 text-xs text-slate-100"
            />
          </div>
          {adminStudents.length === 0 ? (
            <p className="text-sm text-slate-400">No student profiles stored in Firestore yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Learner</th>
                    <th className="py-2 pr-4">Target Track</th>
                    <th className="py-2 pr-4">Streak</th>
                    <th className="py-2 pr-4">Study Time</th>
                    <th className="py-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {adminStudents
                    .filter((s) =>
                      s.displayName.toLowerCase().includes(studentQuery.toLowerCase())
                    )
                    .map((s) => (
                      <tr key={s.uid}>
                        <td className="py-2.5 pr-4 font-medium text-slate-200">{s.displayName}</td>
                        <td className="py-2.5 pr-4 text-slate-400 text-xs">{s.targetRole}</td>
                        <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-300">
                          {s.streakDays}d
                        </td>
                        <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-300">
                          {s.studyMinutes}m
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-cyan-400">
                          {s.xp}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {section === 'courses' && <AdminCoursesEditor />}
      {section === 'chapters' && <AdminChaptersEditor />}
      {section === 'lessons' && <AdminRichLessonEditor />}
      {section === 'quizzes' && <AdminQuizzesEditor />}
      {section === 'projects' && <AdminProjectsEditor />}

      {section === 'certificates' && (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-100">Issued Certificates Overview</h2>
          <p className="text-xs text-slate-400">
            Certificates require 100% lesson completion and passing the course Final Exam.
          </p>
          {certificates.length === 0 ? (
            <p className="text-sm text-slate-400">No certificates issued in this session yet.</p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {certificates.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                  <span className="text-slate-200">
                    {c.learnerName} — {c.courseTitle}
                  </span>
                  <span className="font-mono text-xs text-cyan-400">{c.certificateCode}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'announcements' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePostAnnouncement}
            className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-100">Publish Announcement</h2>
            <div>
              <label htmlFor="ann-title" className="text-xs text-slate-400">Title</label>
              <input
                id="ann-title"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="ann-cat" className="text-xs text-slate-400">Category</label>
              <select
                id="ann-cat"
                value={annCategory}
                onChange={(e) => setAnnCategory(e.target.value as Announcement['category'])}
                className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
              >
                <option value="Curriculum">Curriculum</option>
                <option value="Platform">Platform</option>
                <option value="Release">Release</option>
              </select>
            </div>
            <div>
              <label htmlFor="ann-body" className="text-xs text-slate-400">Message</label>
              <textarea
                id="ann-body"
                required
                rows={3}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-sm text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
            >
              Post Announcement
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-100">
              Active Announcements ({announcements.length})
            </h2>
            <div className="divide-y divide-slate-800/80">
              {announcements.map((a) => (
                <div key={a.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-cyan-400 font-medium">{a.category}</div>
                    <div className="text-sm font-semibold text-slate-200">{a.title}</div>
                    <p className="text-xs text-slate-400 mt-1">{a.body}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete announcement ${a.title}`}
                    onClick={() => void deleteAnnouncement(a.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'reports' && (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100">Curriculum Coverage Report</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">Course</th>
                  <th className="py-2 pr-4">Lessons</th>
                  <th className="py-2 pr-4">Quizzes</th>
                  <th className="py-2 text-right">Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-mono text-cyan-400 tabular-nums">L{c.level}</td>
                    <td className="py-2.5 pr-4 text-slate-200">{c.title}</td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-300">
                      {lessons.filter((l) => l.courseId === c.id).length}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-300">
                      {quizzes.filter((q) => q.courseId === c.id).length}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-300">
                      {projects.filter((p) => p.courseId === c.id).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'settings' && (
        <div className="max-w-xl rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-100">Platform Rules &amp; Configuration</h2>

          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-slate-200">
                Enforce Roadmap Prerequisites
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Lock advanced levels until students complete the preceding prerequisite course.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.enforcePrerequisites}
              onChange={(e) =>
                void updatePlatformSettings({ enforcePrerequisites: e.target.checked })
              }
            />
          </label>

          <label className="flex items-start justify-between gap-4 pt-4 border-t border-slate-800 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-slate-200">
                Allow Public Curriculum Preview
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Allow prospective students to inspect lessons and the playground before signing in.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.allowGuestPreview}
              onChange={(e) =>
                void updatePlatformSettings({ allowGuestPreview: e.target.checked })
              }
            />
          </label>
        </div>
      )}
    </div>
  );
};
