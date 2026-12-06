import React, { useState } from 'react';
import {
  Award,
  BookMarked,
  CheckCircle2,
  Flame,
  Lock,
  Printer,
  ShieldCheck,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { ACHIEVEMENT_DEFINITIONS } from '../data/assessmentsAndProjects';
import { isCertificateEligible } from '../utils/lmsLogic';

export const CertificatesView: React.FC = () => {
  const {
    courses,
    lessons,
    progressMap,
    quizzes,
    quizAttempts,
    certificates,
    claimCourseCertificate,
  } = useLms();

  const [message, setMessage] = useState<string | null>(null);

  const handleClaim = async (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;
    const res = await claimCourseCertificate(course);
    if (!res.ok && res.error) setMessage(res.error);
    else setMessage(`Certificate issued for ${course.title}!`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Course Completion Certificates</h1>
        <p className="text-sm text-slate-400 mt-1">
          Certificates are generated strictly after completing all lessons and passing each course&apos;s Final Exam.
        </p>
      </div>

      {message && (
        <div className="rounded-lg bg-[#111827] border border-cyan-500/40 px-4 py-3 text-sm text-cyan-300">
          {message}
        </div>
      )}

      {certificates.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-xl bg-gradient-to-br from-[#111827] to-[#0B1220] border border-cyan-500/40 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <Award className="w-7 h-7 text-cyan-400" />
                <span className="text-xs font-mono text-slate-400">{cert.certificateCode}</span>
              </div>
              <div>
                <p className="text-xs text-cyan-400 font-medium">DevPath Academy Verified Credential</p>
                <h2 className="text-xl font-bold text-slate-100 mt-1">{cert.courseTitle}</h2>
                <p className="text-sm text-slate-300 mt-2">
                  Awarded to <span className="font-semibold text-white">{cert.learnerName}</span>
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Issued {new Date(cert.issuedAt).toLocaleDateString()}</span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Credential
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100">Certificate Eligibility by Level</h2>
        <div className="divide-y divide-slate-800/80">
          {courses
            .filter((c) => c.published)
            .sort((a, b) => a.order - b.order)
            .map((course) => {
              const earned = certificates.some((c) => c.courseId === course.id);
              const check = isCertificateEligible(
                course,
                lessons,
                progressMap,
                quizzes,
                quizAttempts
              );
              return (
                <div
                  key={course.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-200">
                      Level {course.level}: {course.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{check.reason}</div>
                  </div>
                  {earned ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Issued
                    </span>
                  ) : check.eligible ? (
                    <button
                      type="button"
                      onClick={() => void handleClaim(course.id)}
                      className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
                    >
                      Claim Certificate
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      Locked
                    </span>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export const BookmarksView: React.FC = () => {
  const { bookmarks, notes, lessons, courses, openCourse, toggleBookmark } = useLms();
  const bookmarkList = Object.values(bookmarks);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Bookmarked Lessons &amp; Notes</h1>
        <p className="text-sm text-slate-400 mt-1">
          Quick access to lessons you saved for review and your personal study notes.
        </p>
      </div>

      {bookmarkList.length === 0 ? (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-10 text-center space-y-2">
          <BookMarked className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">No bookmarked lessons yet</p>
          <p className="text-xs text-slate-400">
            Click the Bookmark button inside any lesson to pin it here.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {bookmarkList.map((bm) => {
            const lesson = lessons.find((l) => l.id === bm.lessonId);
            const course = courses.find((c) => c.id === bm.courseId);
            const note = notes[bm.lessonId]?.content;
            return (
              <div
                key={bm.lessonId}
                className="rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="text-xs text-cyan-400 font-medium">
                    {course ? `Level ${course.level}: ${course.title}` : bm.courseId}
                  </div>
                  <h2 className="text-base font-bold text-slate-100">{bm.title}</h2>
                  {note && (
                    <p className="text-xs text-slate-400 bg-[#090D16] border border-slate-800 rounded p-2.5 mt-2">
                      Note: {note}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  {lesson && (
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(lesson)}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openCourse(bm.courseId, bm.lessonId)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold text-slate-100 transition-colors cursor-pointer"
                  >
                    Open Lesson
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AchievementsView: React.FC = () => {
  const { userProfile, achievements, leaderboard } = useLms();
  const unlockedSet = new Set(achievements.map((a) => a.badgeKey));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Achievements, Streaks &amp; Leaderboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Earn XP and unlock badges as you complete lessons, pass exams, and ship projects.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-xl bg-[#111827] border border-slate-800 px-5 py-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold tabular-nums">
            <Flame className="w-5 h-5" />
            <span>{userProfile.streakDays}d Streak</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="text-cyan-400 font-bold font-mono tabular-nums">
            {userProfile.xp} XP
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENT_DEFINITIONS.map((def) => {
          const unlocked = unlockedSet.has(def.badgeKey);
          return (
            <div
              key={def.badgeKey}
              className={`rounded-xl border p-5 space-y-2 ${
                unlocked
                  ? 'bg-[#111827] border-cyan-500/40'
                  : 'bg-[#0C121E] border-slate-800/70 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <Trophy className={`w-5 h-5 ${unlocked ? 'text-cyan-400' : 'text-slate-600'}`} />
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {unlocked ? 'Unlocked' : `+${def.xpBonus} XP`}
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-100">{def.title}</h2>
              <p className="text-xs text-slate-400">{def.description}</p>
              <p className="text-[11px] text-slate-500 pt-1">Milestone: {def.ruleSummary}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-100">Academy Leaderboard</h2>
        {leaderboard.length === 0 ? (
          <p className="text-sm text-slate-400">
            Sign in with Google and complete lessons to publish your XP rank to the community leaderboard.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Rank</th>
                  <th className="py-2 pr-4">Learner</th>
                  <th className="py-2 pr-4">Completed Lessons</th>
                  <th className="py-2 text-right">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {leaderboard.map((entry, idx) => (
                  <tr key={entry.uid}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-400">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-200">{entry.displayName}</td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-400">
                      {entry.completedLessons}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-cyan-400">
                      {entry.xp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export const SettingsView: React.FC = () => {
  const {
    user,
    userProfile,
    updateProfilePreferences,
    setSignInModalOpen,
    signOutUser,
  } = useLms();

  const [displayName, setDisplayName] = useState(userProfile.displayName);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(userProfile.dailyGoalMinutes);
  const [targetRole, setTargetRole] = useState(userProfile.targetRole);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfilePreferences({
      displayName,
      dailyGoalMinutes,
      targetRole,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Learner Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure your profile name, daily study target, and authentication session.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <label htmlFor="pref-name" className="text-xs font-medium text-slate-300">
            Display Name (Appears on Certificates)
          </label>
          <input
            id="pref-name"
            type="text"
            required
            maxLength={120}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="pref-goal" className="text-xs font-medium text-slate-300">
              Daily Study Goal (minutes)
            </label>
            <input
              id="pref-goal"
              type="number"
              min={5}
              max={720}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pref-role" className="text-xs font-medium text-slate-300">
              Target Career Role
            </label>
            <input
              id="pref-role"
              type="text"
              maxLength={120}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-emerald-400">{saved ? 'Preferences updated.' : ''}</span>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Authentication Session</span>
          </div>
          <p className="text-xs text-slate-400">
            {user
              ? `Signed in as ${user.email || user.displayName}`
              : 'Currently exploring in local guest preview mode.'}
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSignInModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
          >
            Sign In with Google
          </button>
        )}
      </div>
    </div>
  );
};
