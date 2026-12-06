import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileText,
  Lightbulb,
  Play,
  Save,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { calculateCourseProgress } from '../utils/lmsLogic';

export const CourseLearningView: React.FC = () => {
  const {
    courses,
    chapters,
    lessons,
    quizzes,
    activeCourseId,
    activeLessonId,
    openCourse,
    openLessonInPlayground,
    progressMap,
    bookmarks,
    notes,
    toggleLessonComplete,
    toggleBookmark,
    saveLessonNote,
    setRoute,
  } = useLms();

  const course = courses.find((c) => c.id === activeCourseId) ?? courses[0];
  const courseChapters = chapters
    .filter((ch) => ch.courseId === course.id)
    .sort((a, b) => a.order - b.order);
  const courseLessons = lessons
    .filter((l) => l.courseId === course.id)
    .sort((a, b) => a.order - b.order);

  const currentLesson =
    courseLessons.find((l) => l.id === activeLessonId) ?? courseLessons[0];
  const currentIdx = courseLessons.findIndex((l) => l.id === currentLesson?.id);
  const prevLesson = currentIdx > 0 ? courseLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < courseLessons.length - 1
      ? courseLessons[currentIdx + 1]
      : null;

  const progress = calculateCourseProgress(course.id, lessons, progressMap);
  const courseQuiz = quizzes.find((q) => q.courseId === course.id && q.published);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedAnswer, setCheckedAnswer] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOption(null);
    setCheckedAnswer(false);
    setNoteSavedToast(false);
    if (currentLesson) {
      setNoteDraft(notes[currentLesson.id]?.content ?? '');
    }
  }, [currentLesson?.id, notes]);

  if (!currentLesson) {
    return (
      <div className="rounded-xl bg-[#111827] border border-slate-800 p-8 text-center space-y-3">
        <h2 className="text-lg font-bold text-slate-100">No lessons in this course yet</h2>
        <button
          type="button"
          onClick={() => setRoute('courses')}
          className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm cursor-pointer"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  const isCompleted = Boolean(progressMap[currentLesson.id]?.completed);
  const isBookmarked = Boolean(bookmarks[currentLesson.id]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked in some headless contexts
    }
  };

  const handleSaveNote = async () => {
    await saveLessonNote(currentLesson, noteDraft);
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Course Breadcrumb & Progress */}
      <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => setRoute('courses')}
              className="hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Courses
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-cyan-400 font-medium">Level {course.level}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-100">{course.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[180px] space-y-1">
            <div className="flex justify-between text-xs text-slate-400 tabular-nums">
              <span>Course Progress</span>
              <span className="text-cyan-400 font-mono">{progress.percentage}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-500 transition-all"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          {courseQuiz && (
            <button
              type="button"
              onClick={() => setRoute('quizzes')}
              className="px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-500 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              Course Exam
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Lesson Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Chapters & Lessons Tree */}
        <aside className="lg:col-span-4 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-slate-100">Course Overview</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{course.description}</p>
          </div>

          <div className="space-y-4">
            {courseChapters.map((chapter, chIdx) => {
              const chapterLessons = courseLessons.filter((l) => l.chapterId === chapter.id);
              return (
                <div key={chapter.id} className="space-y-2">
                  <div className="text-xs font-semibold text-slate-300">
                    {chIdx + 1}. {chapter.title}
                  </div>
                  <div className="space-y-1">
                    {chapterLessons.map((lesson) => {
                      const active = lesson.id === currentLesson.id;
                      const done = Boolean(progressMap[lesson.id]?.completed);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => openCourse(course.id, lesson.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold'
                              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                done ? 'text-emerald-400' : 'text-slate-600'
                              }`}
                            />
                            <span className="truncate">{lesson.title}</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                            {lesson.durationMinutes}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Active Lesson Reader */}
        <article className="lg:col-span-8 space-y-6">
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 sm:p-8 space-y-6">
            {/* Lesson Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="space-y-2">
                <div className="text-xs text-cyan-400 font-medium flex items-center gap-2">
                  <span>Lesson {currentIdx + 1} of {courseLessons.length}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{currentLesson.durationMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">+{currentLesson.xpReward} XP</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-100">{currentLesson.title}</h2>
                <p className="text-sm text-slate-400">{currentLesson.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => void toggleBookmark(currentLesson)}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" />
                    Bookmarked
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    Bookmark
                  </>
                )}
              </button>
            </div>

            {/* Learning Objectives */}
            {currentLesson.objectives.length > 0 && (
              <div className="rounded-lg bg-[#090D16] border border-slate-800/80 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-200">Learning Objectives</h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {currentLesson.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Step-by-Step Sections & Code Examples */}
            <div className="space-y-6">
              {currentLesson.sections.map((section) => (
                <section key={section.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    {section.type === 'analogy' && (
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    {section.type === 'code' && (
                      <Code2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    )}
                    <h3 className="text-base font-bold text-slate-100">{section.heading}</h3>
                  </div>

                  <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-[70ch]">
                    {section.body}
                  </p>

                  {section.code && (
                    <div className="rounded-lg overflow-hidden border border-slate-800 bg-[#090D16]">
                      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                        <span className="font-mono">{section.language || 'code'}</span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(section.id, section.code || '')}
                          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-100 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedId === section.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-4 text-xs sm:text-sm font-mono text-cyan-100 overflow-x-auto leading-relaxed">
                        <code>{section.code}</code>
                      </pre>
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* Practical Exercise */}
            <div className="rounded-xl bg-[#090D16] border border-slate-800 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-cyan-400">Practical Exercise</div>
                  <h3 className="text-base font-bold text-slate-100 mt-0.5">
                    {currentLesson.exerciseTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => openLessonInPlayground(currentLesson)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Try in Coding Playground
                </button>
              </div>
              <p className="text-sm text-slate-400">{currentLesson.exerciseInstructions}</p>
              <pre className="p-4 rounded-lg bg-[#111827] border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto">
                <code>{currentLesson.exerciseStarterCode}</code>
              </pre>
            </div>

            {/* Knowledge Check */}
            {currentLesson.knowledgeCheck && (
              <div className="rounded-xl bg-[#0C121E] border border-slate-800 p-5 space-y-4">
                <div>
                  <div className="text-xs font-semibold text-blue-400">Knowledge Check</div>
                  <h3 className="text-base font-semibold text-slate-100 mt-1">
                    {currentLesson.knowledgeCheck.question}
                  </h3>
                </div>

                <div className="space-y-2">
                  {currentLesson.knowledgeCheck.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isRight = idx === currentLesson.knowledgeCheck.correctIndex;
                    let borderClass = 'border-slate-800 bg-[#111827] hover:border-slate-700';
                    if (checkedAnswer) {
                      if (isRight) borderClass = 'border-emerald-500/60 bg-emerald-950/30';
                      else if (isSelected && !isRight) borderClass = 'border-red-500/60 bg-red-950/30';
                    } else if (isSelected) {
                      borderClass = 'border-cyan-500 bg-cyan-500/10';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedOption(idx);
                          setCheckedAnswer(false);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm text-slate-200 transition-colors cursor-pointer ${borderClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={() => setCheckedAnswer(true)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      selectedOption === null
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer'
                    }`}
                  >
                    Check Answer
                  </button>

                  {checkedAnswer && (
                    <p
                      className={`text-xs font-medium ${
                        selectedOption === currentLesson.knowledgeCheck.correctIndex
                          ? 'text-emerald-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {currentLesson.knowledgeCheck.explanation}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Personal Lesson Notes */}
            <div className="rounded-xl bg-[#090D16] border border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="lesson-notes-textarea"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200"
                >
                  <FileText className="w-4 h-4 text-cyan-400" />
                  Personal Study Notes
                </label>
                <button
                  type="button"
                  onClick={() => void handleSaveNote()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {noteSavedToast ? 'Saved' : 'Save Note'}
                </button>
              </div>
              <textarea
                id="lesson-notes-textarea"
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write key takeaways, questions, or reminders for this lesson..."
                className="w-full rounded-lg bg-[#111827] border border-slate-800 p-3 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Footer Controls: Previous / Complete / Next */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && openCourse(course.id, prevLesson.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  prevLesson
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer'
                    : 'border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Lesson
              </button>

              <button
                type="button"
                onClick={() => void toggleLessonComplete(currentLesson)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30'
                    : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Completed Lesson' : 'Mark Lesson Complete'}
              </button>

              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && openCourse(course.id, nextLesson.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  nextLesson
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer'
                    : 'border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                Next Lesson
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
