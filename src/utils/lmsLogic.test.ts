import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCourseProgress,
  calculateOverallProgress,
  isCourseUnlocked,
  gradeQuiz,
  isCertificateEligible,
  evaluateUnlockedBadges,
  buildSandboxHtmlDocument,
} from './lmsLogic';
import type { Course, Lesson, LessonProgress, Quiz, QuizAttempt } from '../types/lms';

const sampleCourses: Course[] = [
  {
    id: 'level-1-web',
    level: 1,
    tier: 'Beginner',
    title: 'Web Fundamentals',
    subtitle: 'HTML & CSS',
    description: 'Learn HTML & CSS',
    difficulty: 'Beginner',
    estimatedHours: 12,
    xpReward: 400,
    prerequisiteCourseIds: [],
    objectives: ['HTML'],
    tags: ['HTML'],
    published: true,
    order: 1,
  },
  {
    id: 'level-2-js',
    level: 2,
    tier: 'Beginner',
    title: 'JavaScript',
    subtitle: 'Core JS',
    description: 'Learn JS',
    difficulty: 'Beginner',
    estimatedHours: 18,
    xpReward: 600,
    prerequisiteCourseIds: ['level-1-web'],
    objectives: ['JS'],
    tags: ['JS'],
    published: true,
    order: 2,
  },
];

const sampleLessons: Lesson[] = [
  {
    id: 'l1',
    courseId: 'level-1-web',
    chapterId: 'ch1',
    title: 'How the Internet Works',
    summary: 'Packets and HTTP',
    order: 1,
    durationMinutes: 15,
    xpReward: 50,
    objectives: ['Understand HTTP'],
    sections: [],
    exerciseTitle: 'Hello HTML',
    exerciseInstructions: 'Create a heading',
    exerciseStarterCode: '<h1>Hello</h1>',
    exerciseLanguage: 'html',
    knowledgeCheck: {
      question: 'What does HTTP stand for?',
      options: ['HyperText Transfer Protocol', 'High Tech Text Process'],
      correctIndex: 0,
      explanation: 'HTTP stands for HyperText Transfer Protocol.',
    },
  },
  {
    id: 'l2',
    courseId: 'level-1-web',
    chapterId: 'ch1',
    title: 'Semantic HTML',
    summary: 'Landmarks',
    order: 2,
    durationMinutes: 20,
    xpReward: 50,
    objectives: ['Use main/nav'],
    sections: [],
    exerciseTitle: 'Nav',
    exerciseInstructions: 'Build nav',
    exerciseStarterCode: '<nav></nav>',
    exerciseLanguage: 'html',
    knowledgeCheck: {
      question: 'Which tag is semantic?',
      options: ['<div>', '<article>'],
      correctIndex: 1,
      explanation: 'Article conveys meaning.',
    },
  },
  {
    id: 'l3',
    courseId: 'level-2-js',
    chapterId: 'ch2',
    title: 'Variables',
    summary: 'const and let',
    order: 1,
    durationMinutes: 15,
    xpReward: 50,
    objectives: ['Use const'],
    sections: [],
    exerciseTitle: 'Const',
    exerciseInstructions: 'Declare variable',
    exerciseStarterCode: 'const x = 1;',
    exerciseLanguage: 'javascript',
    knowledgeCheck: {
      question: 'Which cannot be reassigned?',
      options: ['const', 'let'],
      correctIndex: 0,
      explanation: 'const prevents reassignment.',
    },
  },
];

test('course and overall progress calculate accurately', () => {
  const progressMap: Record<string, LessonProgress> = {
    l1: {
      lessonId: 'l1',
      courseId: 'level-1-web',
      userId: 'u1',
      completed: true,
      studyMinutes: 15,
      updatedAt: '2026-12-06T00:00:00Z',
    },
  };

  const c1 = calculateCourseProgress('level-1-web', sampleLessons, progressMap);
  assert.equal(c1.completedLessons, 1);
  assert.equal(c1.totalLessons, 2);
  assert.equal(c1.percentage, 50);
  assert.equal(c1.isCompleted, false);

  const overall = calculateOverallProgress(sampleCourses, sampleLessons, progressMap);
  assert.equal(overall.inProgressCourses, 1);
  assert.equal(overall.completedCourses, 0);
  assert.equal(overall.overallPercentage, 33);
});

test('prerequisite lock respects enforcePrerequisites toggle', () => {
  const incompleteMap: Record<string, LessonProgress> = {
    l1: {
      lessonId: 'l1',
      courseId: 'level-1-web',
      userId: 'u1',
      completed: true,
      studyMinutes: 15,
      updatedAt: '2026-12-06T00:00:00Z',
    },
  };

  const locked = isCourseUnlocked(sampleCourses[1], sampleLessons, incompleteMap, true);
  assert.equal(locked.unlocked, false);
  assert.deepEqual(locked.missingCourseIds, ['level-1-web']);

  const overridden = isCourseUnlocked(sampleCourses[1], sampleLessons, incompleteMap, false);
  assert.equal(overridden.unlocked, true);

  const completedMap: Record<string, LessonProgress> = {
    ...incompleteMap,
    l2: {
      lessonId: 'l2',
      courseId: 'level-1-web',
      userId: 'u1',
      completed: true,
      studyMinutes: 20,
      updatedAt: '2026-12-06T00:00:00Z',
    },
  };
  const unlocked = isCourseUnlocked(sampleCourses[1], sampleLessons, completedMap, true);
  assert.equal(unlocked.unlocked, true);
});

test('quiz grading computes score and passing status', () => {
  const quiz: Quiz = {
    id: 'q1',
    courseId: 'level-1-web',
    title: 'Web Final Exam',
    quizType: 'Final Exam',
    passingScore: 70,
    published: true,
    questions: [
      {
        id: 'q1-1',
        kind: 'multiple_choice',
        prompt: 'Tag for paragraph?',
        options: ['<p>', '<div>'],
        correctIndex: 0,
        explanation: '<p> is paragraph.',
      },
      {
        id: 'q1-2',
        kind: 'code_output',
        prompt: 'Result of 2 + "2"?',
        codeSnippet: 'console.log(2 + "2")',
        options: ['4', '"22"'],
        correctIndex: 1,
        explanation: 'String concatenation produces "22".',
      },
    ],
  };

  const failRes = gradeQuiz(quiz, { 'q1-1': 0, 'q1-2': 0 });
  assert.equal(failRes.score, 50);
  assert.equal(failRes.passed, false);

  const passRes = gradeQuiz(quiz, { 'q1-1': 0, 'q1-2': 1 });
  assert.equal(passRes.score, 100);
  assert.equal(passRes.passed, true);
});

test('certificate eligibility requires all lessons and passing final exam', () => {
  const quizzes: Quiz[] = [
    {
      id: 'q-final-1',
      courseId: 'level-1-web',
      title: 'Level 1 Final Exam',
      quizType: 'Final Exam',
      passingScore: 70,
      published: true,
      questions: [],
    },
  ];
  const completeLessons: Record<string, LessonProgress> = {
    l1: { lessonId: 'l1', courseId: 'level-1-web', userId: 'u1', completed: true, studyMinutes: 15, updatedAt: '' },
    l2: { lessonId: 'l2', courseId: 'level-1-web', userId: 'u1', completed: true, studyMinutes: 20, updatedAt: '' },
  };

  const noExam = isCertificateEligible(sampleCourses[0], sampleLessons, completeLessons, quizzes, []);
  assert.equal(noExam.eligible, false);

  const attempts: QuizAttempt[] = [
    {
      id: 'att1',
      quizId: 'q-final-1',
      courseId: 'level-1-web',
      userId: 'u1',
      score: 85,
      correctCount: 6,
      totalQuestions: 7,
      passed: true,
      createdAt: '2026-12-06T00:00:00Z',
    },
  ];
  const eligible = isCertificateEligible(sampleCourses[0], sampleLessons, completeLessons, quizzes, attempts);
  assert.equal(eligible.eligible, true);
});

test('badges and sandbox document builder behave deterministically', () => {
  const badges = evaluateUnlockedBadges({
    completedLessonIds: ['l1', 'l2'],
    lessons: sampleLessons,
    passedQuizCount: 3,
    submittedProjectCount: 2,
    streakDays: 7,
  });
  assert.ok(badges.includes('first-commit'));
  assert.ok(badges.includes('web-architect'));
  assert.ok(badges.includes('quiz-master'));
  assert.ok(badges.includes('project-shipper'));
  assert.ok(badges.includes('streak-7'));

  const docHtml = buildSandboxHtmlDocument({
    mode: 'web',
    html: '<div id="app">Hi</div>',
    css: 'body { color: cyan; }',
    js: 'console.log("ready");',
    reactCode: '',
  });
  assert.ok(docHtml.includes('devpath-sandbox'));
  assert.ok(docHtml.includes('<div id="app">Hi</div>'));
});
