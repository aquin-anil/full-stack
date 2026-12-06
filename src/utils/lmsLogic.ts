import type {
  Course,
  Lesson,
  LessonProgress,
  Quiz,
  QuizAttempt,
} from '../types/lms';

export interface CourseProgressSummary {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  isCompleted: boolean;
}

export function calculateCourseProgress(
  courseId: string,
  lessons: Lesson[],
  progressMap: Record<string, LessonProgress>
): CourseProgressSummary {
  const courseLessons = lessons.filter((l) => l.courseId === courseId);
  const totalLessons = courseLessons.length;
  if (totalLessons === 0) {
    return {
      courseId,
      totalLessons: 0,
      completedLessons: 0,
      percentage: 0,
      isCompleted: false,
    };
  }
  const completedLessons = courseLessons.filter((l) => progressMap[l.id]?.completed).length;
  const percentage = Math.round((completedLessons / totalLessons) * 100);
  return {
    courseId,
    totalLessons,
    completedLessons,
    percentage,
    isCompleted: completedLessons === totalLessons,
  };
}

export function calculateOverallProgress(
  courses: Course[],
  lessons: Lesson[],
  progressMap: Record<string, LessonProgress>
): {
  totalCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  totalLessons: number;
  completedLessons: number;
  overallPercentage: number;
} {
  const publishedCourses = courses.filter((c) => c.published);
  const publishedIds = new Set(publishedCourses.map((c) => c.id));
  const activeLessons = lessons.filter((l) => publishedIds.has(l.courseId));
  const completedLessons = activeLessons.filter((l) => progressMap[l.id]?.completed).length;

  let completedCourses = 0;
  let inProgressCourses = 0;

  for (const course of publishedCourses) {
    const summary = calculateCourseProgress(course.id, activeLessons, progressMap);
    if (summary.isCompleted && summary.totalLessons > 0) {
      completedCourses += 1;
    } else if (summary.completedLessons > 0) {
      inProgressCourses += 1;
    }
  }

  const overallPercentage =
    activeLessons.length === 0 ? 0 : Math.round((completedLessons / activeLessons.length) * 100);

  return {
    totalCourses: publishedCourses.length,
    completedCourses,
    inProgressCourses,
    totalLessons: activeLessons.length,
    completedLessons,
    overallPercentage,
  };
}

export function isCourseUnlocked(
  course: Course,
  lessons: Lesson[],
  progressMap: Record<string, LessonProgress>,
  enforcePrerequisites: boolean
): { unlocked: boolean; missingCourseIds: string[] } {
  if (!enforcePrerequisites || course.prerequisiteCourseIds.length === 0) {
    return { unlocked: true, missingCourseIds: [] };
  }
  const missingCourseIds = course.prerequisiteCourseIds.filter((prereqId) => {
    const summary = calculateCourseProgress(prereqId, lessons, progressMap);
    return !summary.isCompleted;
  });
  return {
    unlocked: missingCourseIds.length === 0,
    missingCourseIds,
  };
}

export interface GradedQuizResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  breakdown: {
    questionId: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export function gradeQuiz(quiz: Quiz, selectedAnswers: Record<string, number>): GradedQuizResult {
  const totalQuestions = quiz.questions.length;
  if (totalQuestions === 0) {
    return {
      score: 0,
      correctCount: 0,
      totalQuestions: 0,
      passed: false,
      breakdown: [],
    };
  }

  let correctCount = 0;
  const breakdown = quiz.questions.map((question) => {
    const selectedIndex =
      typeof selectedAnswers[question.id] === 'number' ? selectedAnswers[question.id] : -1;
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: question.id,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const score = Math.round((correctCount / totalQuestions) * 100);
  return {
    score,
    correctCount,
    totalQuestions,
    passed: score >= quiz.passingScore,
    breakdown,
  };
}

export function isCertificateEligible(
  course: Course,
  lessons: Lesson[],
  progressMap: Record<string, LessonProgress>,
  quizzes: Quiz[],
  quizAttempts: QuizAttempt[]
): { eligible: boolean; reason: string } {
  const courseProgress = calculateCourseProgress(course.id, lessons, progressMap);
  if (courseProgress.totalLessons === 0) {
    return { eligible: false, reason: 'Course has no published lessons yet.' };
  }
  if (!courseProgress.isCompleted) {
    return {
      eligible: false,
      reason: `Complete all ${courseProgress.totalLessons} lessons (${courseProgress.completedLessons}/${courseProgress.totalLessons} finished).`,
    };
  }
  const finalExam = quizzes.find(
    (q) => q.courseId === course.id && q.published && q.quizType === 'Final Exam'
  );
  if (finalExam) {
    const passedFinal = quizAttempts.some((a) => a.quizId === finalExam.id && a.passed);
    if (!passedFinal) {
      return {
        eligible: false,
        reason: `Pass "${finalExam.title}" (${finalExam.passingScore}%+ required).`,
      };
    }
  }
  return { eligible: true, reason: 'All completion criteria met.' };
}

export function evaluateUnlockedBadges(params: {
  completedLessonIds: string[];
  lessons: Lesson[];
  passedQuizCount: number;
  submittedProjectCount: number;
  streakDays: number;
}): string[] {
  const unlocked: string[] = [];
  const completedSet = new Set(params.completedLessonIds);

  if (params.completedLessonIds.length >= 1) {
    unlocked.push('first-commit');
  }

  const completedCoursesByLevel = new Set<number>();
  const lessonsByCourse = new Map<string, Lesson[]>();
  for (const lesson of params.lessons) {
    const arr = lessonsByCourse.get(lesson.courseId) ?? [];
    arr.push(lesson);
    lessonsByCourse.set(lesson.courseId, arr);
  }
  for (const [courseId, courseLessons] of lessonsByCourse.entries()) {
    if (courseLessons.length > 0 && courseLessons.every((l) => completedSet.has(l.id))) {
      const levelMatch = courseId.match(/level-(\d+)/);
      if (levelMatch) completedCoursesByLevel.add(Number(levelMatch[1]));
    }
  }

  if (completedCoursesByLevel.has(1)) unlocked.push('web-architect');
  if (completedCoursesByLevel.has(2)) unlocked.push('js-craftsman');
  if (completedCoursesByLevel.has(3)) unlocked.push('git-collaborator');
  if (completedCoursesByLevel.has(4)) unlocked.push('frontend-specialist');
  if (completedCoursesByLevel.has(5)) unlocked.push('api-engineer');
  if (completedCoursesByLevel.has(6)) unlocked.push('data-modeler');
  if (completedCoursesByLevel.has(7)) unlocked.push('fullstack-builder');
  if (completedCoursesByLevel.has(8)) unlocked.push('devops-shipper');
  if (completedCoursesByLevel.has(9)) unlocked.push('systems-principal');

  if (params.passedQuizCount >= 3) unlocked.push('quiz-master');
  if (params.submittedProjectCount >= 2) unlocked.push('project-shipper');
  if (params.streakDays >= 7) unlocked.push('streak-7');

  return unlocked;
}

export function buildSandboxHtmlDocument(params: {
  mode: 'web' | 'react';
  html: string;
  css: string;
  js: string;
  reactCode: string;
}): string {
  const consoleBridge = `
    <script>
      (function() {
        const send = function(level, args) {
          try {
            parent.postMessage({
              source: 'devpath-sandbox',
              level: level,
              payload: Array.from(args).map(function(a) {
                if (typeof a === 'object') {
                  try { return JSON.stringify(a); } catch (e) { return String(a); }
                }
                return String(a);
              }).join(' ')
            }, '*');
          } catch (e) {}
        };
        const origLog = console.log;
        const origError = console.error;
        const origWarn = console.warn;
        console.log = function() { send('log', arguments); origLog.apply(console, arguments); };
        console.error = function() { send('error', arguments); origError.apply(console, arguments); };
        console.warn = function() { send('warn', arguments); origWarn.apply(console, arguments); };
        window.addEventListener('error', function(e) {
          send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
        });
      })();
    </script>
  `;

  if (params.mode === 'react') {
    const safeCss = params.css.replace(/<\/style>/gi, '');
    const safeReact = params.reactCode.replace(/<\/script>/gi, '<\\/script>');
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      body { margin: 0; padding: 20px; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; }
      ${safeCss}
    </style>
    ${consoleBridge}
    <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="text/babel">
      try {
        ${safeReact}
      } catch (err) {
        console.error(err.message || String(err));
      }
    </script>
  </body>
</html>`;
  }

  const safeCss = params.css.replace(/<\/style>/gi, '');
  const safeJs = params.js.replace(/<\/script>/gi, '<\\/script>');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      body { margin: 0; padding: 20px; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; }
      ${safeCss}
    </style>
    ${consoleBridge}
  </head>
  <body>
    ${params.html}
    <script>
      try {
        ${safeJs}
      } catch (err) {
        console.error(err.message || String(err));
      }
    </script>
  </body>
</html>`;
}
