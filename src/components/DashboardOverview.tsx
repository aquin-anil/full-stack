import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Megaphone,
  Target,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import {
  calculateCourseProgress,
  calculateOverallProgress,
  isCourseUnlocked,
} from '../utils/lmsLogic';

export const DashboardOverview: React.FC = () => {
  const {
    userProfile,
    courses,
    lessons,
    progressMap,
    announcements,
    settings,
    activities,
    openCourse,
    setRoute,
    user,
    setSignInModalOpen,
  } = useLms();

  const overall = calculateOverallProgress(courses, lessons, progressMap);

  // Recommend next incomplete lesson from an unlocked published course
  const sortedCourses = [...courses]
    .filter((c) => c.published)
    .sort((a, b) => a.order - b.order);

  let recommendedLesson = lessons[0];
  let recommendedCourse = sortedCourses[0];

  for (const course of sortedCourses) {
    const unlock = isCourseUnlocked(course, lessons, progressMap, settings.enforcePrerequisites);
    if (!unlock.unlocked) continue;
    const courseLessons = lessons
      .filter((l) => l.courseId === course.id)
      .sort((a, b) => a.order - b.order);
    const nextIncomplete = courseLessons.find((l) => !progressMap[l.id]?.completed);
    if (nextIncomplete) {
      recommendedLesson = nextIncomplete;
      recommendedCourse = course;
      break;
    }
  }

  const dailyGoalPct = Math.min(
    100,
    Math.round((userProfile.studyMinutes / Math.max(1, userProfile.dailyGoalMinutes)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
            Welcome back, {userProfile.displayName}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Target track: {userProfile.targetRole} · Overall curriculum mastery {overall.overallPercentage}%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!user && (
            <button
              type="button"
              onClick={() => setSignInModalOpen(true)}
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Sign In to Save Permanently
            </button>
          )}
          {recommendedLesson && (
            <button
              type="button"
              onClick={() => openCourse(recommendedCourse.id, recommendedLesson.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              Resume Next Lesson
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Overall Progress</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tabular-nums">
            {overall.overallPercentage}%
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-500 transition-all"
              style={{ width: `${overall.overallPercentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Courses Status</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tabular-nums">
            {overall.inProgressCourses} active · {overall.completedCourses} done
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            Out of {overall.totalCourses} published levels
          </div>
        </div>

        <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tabular-nums">
            {userProfile.streakDays} {userProfile.streakDays === 1 ? 'day' : 'days'}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">{userProfile.xp} XP earned</div>
        </div>

        <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Study Time</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100 tabular-nums">
            {Math.floor(userProfile.studyMinutes / 60)}h {userProfile.studyMinutes % 60}m
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {overall.completedLessons} of {overall.totalLessons} lessons finished
          </div>
        </div>
      </div>

      {/* Main Split: Recommended Next + Learning Goals + Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0 space-y-6">
          {/* Recommended Next Lesson */}
          {recommendedCourse && recommendedLesson && (
            <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-cyan-400">Recommended Next Lesson</p>
                  <h2 className="text-lg font-bold text-slate-100 mt-1">
                    {recommendedLesson.title}
                  </h2>
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                  {recommendedLesson.durationMinutes} min · +{recommendedLesson.xpReward} XP
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{recommendedLesson.summary}</p>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
                <span className="text-xs text-slate-400">
                  Level {recommendedCourse.level}: {recommendedCourse.title}
                </span>
                <button
                  type="button"
                  onClick={() => openCourse(recommendedCourse.id, recommendedLesson.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Open Lesson
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* Active Courses Progress */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-100">Course Progress Snapshot</h2>
              <button
                type="button"
                onClick={() => setRoute('courses')}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-slate-800/80">
              {sortedCourses.slice(0, 4).map((course) => {
                const summary = calculateCourseProgress(course.id, lessons, progressMap);
                return (
                  <div key={course.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-200 truncate">
                        <span className="text-xs font-mono text-cyan-400">L{course.level}</span>
                        <span className="truncate">{course.title}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden max-w-sm">
                        <div
                          className="h-full bg-cyan-500 transition-all"
                          style={{ width: `${summary.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {summary.completedLessons}/{summary.totalLessons}
                      </span>
                      <button
                        type="button"
                        onClick={() => openCourse(course.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 min-w-0 space-y-6">
          {/* Upcoming Learning Goals */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base font-bold text-slate-100">Upcoming Learning Goals</h2>
              </div>
              <button
                type="button"
                onClick={() => setRoute('settings')}
                className="text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Edit Goal
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Daily Study Target</span>
                <span className="font-mono tabular-nums text-cyan-400">
                  {userProfile.studyMinutes} / {userProfile.dailyGoalMinutes} min
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-blue-500 transition-all" style={{ width: `${dailyGoalPct}%` }} />
              </div>
              <p className="text-xs text-slate-400">
                Complete the next lesson and run its exercise in the Coding Playground to keep your daily momentum.
              </p>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-100">Recent Activity</h2>
            {activities.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm text-slate-400">
                  No completed lessons or quiz submissions yet.
                </p>
                <button
                  type="button"
                  onClick={() => openCourse(sortedCourses[0].id)}
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                >
                  Start Level 1 Lesson 1 &rarr;
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800/80">
                {activities.map((act) => (
                  <li key={act.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-200 truncate">{act.label}</span>
                    <span className="text-xs font-mono text-cyan-400 tabular-nums shrink-0">
                      {act.detail}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Announcements */}
          {announcements.filter((a) => a.published).length > 0 && (
            <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base font-bold text-slate-100">Platform Announcements</h2>
              </div>
              <div className="space-y-3">
                {announcements
                  .filter((a) => a.published)
                  .slice(0, 2)
                  .map((ann) => (
                    <div key={ann.id} className="pt-2 border-t border-slate-800/80 first:border-t-0 first:pt-0">
                      <div className="text-xs text-cyan-400 font-medium">{ann.category}</div>
                      <h3 className="text-sm font-semibold text-slate-100 mt-0.5">{ann.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ann.body}</p>
                    </div>
                  ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
