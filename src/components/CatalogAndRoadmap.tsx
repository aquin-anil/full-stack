import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Search,
  Unlock,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { LearningTier } from '../types/lms';
import { calculateCourseProgress, isCourseUnlocked } from '../utils/lmsLogic';

export const AllCoursesView: React.FC<{ onlyEnrolled?: boolean }> = ({
  onlyEnrolled = false,
}) => {
  const {
    courses,
    lessons,
    progressMap,
    enrollments,
    settings,
    openCourse,
    enrollInCourse,
    setRoute,
  } = useLms();

  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | LearningTier>('All');

  const visibleCourses = courses
    .filter((c) => c.published)
    .filter((c) => {
      if (!onlyEnrolled) return true;
      const summary = calculateCourseProgress(c.id, lessons, progressMap);
      return Boolean(enrollments[c.id]) || summary.completedLessons > 0;
    })
    .filter((c) => (tierFilter === 'All' ? true : c.tier === tierFilter))
    .filter((c) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            {onlyEnrolled ? 'My Learning' : 'All Full-Stack Courses'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {onlyEnrolled
              ? 'Courses you have started or enrolled in across the 9-level track.'
              : 'Explore the full beginner-to-professional curriculum from Level 1 HTML to Level 9 Distributed Systems.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 max-w-full">
          <div className="relative w-full sm:w-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses or skills..."
              aria-label="Search courses"
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg bg-[#111827] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#111827] border border-slate-800 max-w-full">
            {(['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'] as const).map(
              (tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tier}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {visibleCourses.length === 0 ? (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-200">
            {onlyEnrolled ? 'You have not started any courses yet.' : 'No courses match your search.'}
          </p>
          <p className="text-sm text-slate-400">
            {onlyEnrolled
              ? 'Browse the 9-level catalog and open Level 1 to begin tracking lessons.'
              : 'Try clearing the search query or switching difficulty filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (onlyEnrolled) setRoute('courses');
              else {
                setQuery('');
                setTierFilter('All');
              }
            }}
            className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            {onlyEnrolled ? 'Browse All Courses' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {visibleCourses.map((course) => {
            const summary = calculateCourseProgress(course.id, lessons, progressMap);
            const unlock = isCourseUnlocked(
              course,
              lessons,
              progressMap,
              settings.enforcePrerequisites
            );
            const enrolled = Boolean(enrollments[course.id]) || summary.completedLessons > 0;

            return (
              <article
                key={course.id}
                className="rounded-xl bg-[#111827] border border-slate-800 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium text-cyan-400">
                      Level {course.level} · {course.tier}
                    </span>
                    <span className="font-mono tabular-nums">{course.estimatedHours} hrs</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-100">{course.title}</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{course.subtitle}</p>

                  <div className="text-xs text-slate-500">{course.tags.join(' · ')}</div>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-400 tabular-nums">
                      <span>
                        {summary.completedLessons} / {summary.totalLessons} lessons
                      </span>
                      <span>{summary.percentage}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 transition-all"
                        style={{ width: `${summary.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    {!unlock.unlocked ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-amber-400">
                        <Lock className="w-3.5 h-3.5" />
                        Requires Level {course.level - 1}
                      </span>
                    ) : summary.isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <Unlock className="w-3.5 h-3.5 text-cyan-400" />
                        {enrolled ? 'Enrolled' : 'Ready to start'}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!unlock.unlocked}
                      onClick={() => {
                        void enrollInCourse(course.id);
                        openCourse(course.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        unlock.unlocked
                          ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {summary.completedLessons > 0 ? 'Continue' : 'Start Course'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const RoadmapView: React.FC = () => {
  const { courses, lessons, progressMap, settings, openCourse } = useLms();
  const tiers: LearningTier[] = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Visual Learning Roadmap</h1>
          <p className="text-sm text-slate-400 mt-1">
            Follow the sequential path from Beginner to Professional. Prerequisite lock mode is currently{' '}
            <span className="text-cyan-400 font-medium">
              {settings.enforcePrerequisites ? 'Enabled' : 'Flexible (All Unlocked)'}
            </span>
            .
          </p>
        </div>
      </div>

      <div className="space-y-10">
        {tiers.map((tier) => {
          const tierCourses = courses
            .filter((c) => c.published && c.tier === tier)
            .sort((a, b) => a.order - b.order);

          return (
            <section key={tier} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="text-lg font-bold text-slate-100">{tier} Stage</h2>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {tierCourses.length} {tierCourses.length === 1 ? 'level' : 'levels'}
                </span>
              </div>

              <div className="grid lg:grid-cols-3 gap-5">
                {tierCourses.map((course) => {
                  const summary = calculateCourseProgress(course.id, lessons, progressMap);
                  const unlock = isCourseUnlocked(
                    course,
                    lessons,
                    progressMap,
                    settings.enforcePrerequisites
                  );
                  const prereqTitles = course.prerequisiteCourseIds
                    .map((id) => courses.find((c) => c.id === id)?.title)
                    .filter(Boolean);

                  return (
                    <div
                      key={course.id}
                      className={`rounded-xl border p-6 flex flex-col justify-between space-y-5 ${
                        unlock.unlocked
                          ? 'bg-[#111827] border-slate-800'
                          : 'bg-[#0C121E] border-slate-800/60 opacity-80'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-cyan-400 font-semibold">
                            LEVEL {course.level}
                          </span>
                          {summary.isCompleted ? (
                            <span className="text-emerald-400 font-medium">Completed</span>
                          ) : unlock.unlocked ? (
                            <span className="text-slate-400 tabular-nums">
                              {summary.completedLessons}/{summary.totalLessons} lessons
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-400">
                              <Lock className="w-3 h-3" />
                              Locked
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-slate-100">{course.title}</h3>
                        <p className="text-xs text-slate-400">
                          Prerequisites:{' '}
                          {prereqTitles.length > 0 ? prereqTitles.join(', ') : 'None (Open Entry)'}
                        </p>

                        <div className="space-y-1.5 pt-1">
                          <div className="text-xs font-semibold text-slate-300">Skills Gained</div>
                          <ul className="space-y-1 text-xs text-slate-400">
                            {course.objectives.slice(0, 3).map((obj) => (
                              <li key={obj} className="flex items-start gap-2">
                                <span className="text-cyan-400 mt-0.5">&bull;</span>
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-800/80">
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-cyan-500 transition-all"
                            style={{ width: `${summary.percentage}%` }}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={!unlock.unlocked}
                          onClick={() => openCourse(course.id)}
                          className={`w-full py-2 px-4 rounded-lg text-xs font-semibold transition-colors ${
                            unlock.unlocked
                              ? 'bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-100 cursor-pointer'
                              : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {unlock.unlocked
                            ? summary.isCompleted
                              ? 'Review Level'
                              : 'Open Topic'
                            : 'Complete Prerequisite First'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
