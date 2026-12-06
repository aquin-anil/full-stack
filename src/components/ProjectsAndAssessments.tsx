import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  HelpCircle,
  Send,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { LearningTier, Project, Quiz } from '../types/lms';
import type { GradedQuizResult } from '../utils/lmsLogic';

export const ProjectsView: React.FC = () => {
  const { projects, courses, projectSubmissions, updateProjectProgress } = useLms();
  const [difficulty, setDifficulty] = useState<'All' | LearningTier>('All');
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id ?? '');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const visibleProjects = projects
    .filter((p) => p.published)
    .filter((p) => (difficulty === 'All' ? true : p.difficulty === difficulty))
    .sort((a, b) => a.order - b.order);

  const activeProject: Project | undefined =
    visibleProjects.find((p) => p.id === activeProjectId) ?? visibleProjects[0];

  const submission = activeProject ? projectSubmissions[activeProject.id] : undefined;
  const completedSteps = submission?.completedSteps ?? [];

  useEffect(() => {
    setRepoUrl(submission?.repoUrl ?? '');
    setLiveUrl(submission?.liveUrl ?? '');
    setNotes(submission?.notes ?? '');
  }, [activeProject?.id, submission?.repoUrl, submission?.liveUrl, submission?.notes]);

  const selectProject = (proj: Project) => {
    setActiveProjectId(proj.id);
    const sub = projectSubmissions[proj.id];
    setRepoUrl(sub?.repoUrl ?? '');
    setLiveUrl(sub?.liveUrl ?? '');
    setNotes(sub?.notes ?? '');
    setFeedback(null);
  };

  const toggleStep = async (step: string) => {
    if (!activeProject) return;
    const nextSteps = completedSteps.includes(step)
      ? completedSteps.filter((s) => s !== step)
      : [...completedSteps, step];
    await updateProjectProgress(activeProject, { completedSteps: nextSteps });
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject) return;
    const res = await updateProjectProgress(activeProject, {
      completedSteps,
      repoUrl,
      liveUrl,
      notes,
      submit: true,
    });
    if (res.ok) {
      setFeedback({ type: 'ok', text: 'Project submission saved successfully.' });
    } else {
      setFeedback({ type: 'err', text: res.error || 'Please check your input URLs.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Practical Engineering Projects</h1>
          <p className="text-sm text-slate-400 mt-1">
            Build 12 portfolio-grade applications from a semantic website to a multi-tenant SaaS.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#111827] border border-slate-800 max-w-full">
          {(['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'] as const).map(
            (tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setDifficulty(tier)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  difficulty === tier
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

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {visibleProjects.map((proj) => {
            const sub = projectSubmissions[proj.id];
            const isSelected = activeProject?.id === proj.id;
            const doneCount = sub?.completedSteps.length ?? 0;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => selectProject(proj)}
                className={`w-full text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#111827] border-cyan-500/60'
                    : 'bg-[#111827] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="text-cyan-400 font-medium">{proj.difficulty}</span>
                  <span className="font-mono tabular-nums">
                    {sub?.status === 'submitted' || sub?.status === 'approved'
                      ? 'Submitted'
                      : `${doneCount}/${proj.steps.length} steps`}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-100 mt-1">{proj.title}</div>
                <div className="text-xs text-slate-500 mt-1">{proj.technologies.join(' · ')}</div>
              </button>
            );
          })}
        </div>

        {activeProject && (
          <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-6">
            <div className="space-y-2 pb-4 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {courses.find((c) => c.id === activeProject.courseId)?.title ?? 'Full-Stack Track'}
                </span>
                <span className="font-mono text-cyan-400 tabular-nums">
                  +{activeProject.xpReward} XP
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-100">{activeProject.title}</h2>
              <p className="text-xs text-slate-400">
                Technologies: {activeProject.technologies.join(' · ')}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Project Objectives</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                {activeProject.objectives.map((obj) => (
                  <li key={obj}>&bull; {obj}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-200">
                Step-by-Step Completion Checklist
              </h3>
              <div className="space-y-2">
                {activeProject.steps.map((step) => {
                  const checked = completedSteps.includes(step);
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => void toggleStep(step)}
                      className="w-full text-left p-3 rounded-lg bg-[#090D16] border border-slate-800 hover:border-slate-700 flex items-start gap-3 text-sm cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'text-slate-400 line-through' : 'text-slate-200'}>
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmitProject} className="space-y-4 pt-4 border-t border-slate-800">
              <h3 className="text-sm font-semibold text-slate-200">Submit Completed Project</h3>

              {feedback && (
                <div
                  className={`p-3 rounded-lg text-xs border ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-950/30 border-emerald-700/60 text-emerald-300'
                      : 'bg-red-950/30 border-red-700/60 text-red-300'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="proj-repo" className="text-xs font-medium text-slate-400">
                    GitHub Repository URL
                  </label>
                  <input
                    id="proj-repo"
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/project"
                    className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="proj-live" className="text-xs font-medium text-slate-400">
                    Live Demo URL (Optional)
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://my-app.vercel.app"
                    className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="proj-notes" className="text-xs font-medium text-slate-400">
                  Implementation Summary
                </label>
                <textarea
                  id="proj-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe architecture choices, challenges solved, or test results..."
                  className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Status: <strong className="text-cyan-400">{submission?.status ?? 'in_progress'}</strong>
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Project
                </button>
              </div>
              {submission?.liveUrl && (
                <a
                  href={submission.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Submitted Live URL
                </a>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export const QuizzesView: React.FC = () => {
  const { quizzes, courses, quizAttempts, submitQuizAttempt } = useLms();
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id ?? '');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<GradedQuizResult | null>(null);

  const publishedQuizzes = quizzes.filter((q) => q.published);
  const activeQuiz: Quiz | undefined =
    publishedQuizzes.find((q) => q.id === selectedQuizId) ?? publishedQuizzes[0];

  const handleSelectQuiz = (quizId: string) => {
    setSelectedQuizId(quizId);
    setAnswers({});
    setResult(null);
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    const graded = await submitQuizAttempt(activeQuiz, answers);
    setResult(graded);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Quizzes &amp; Final Course Exams</h1>
        <p className="text-sm text-slate-400 mt-1">
          Test conceptual mastery and code output prediction. Passing Final Exams unlocks course certificates.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-3">
          {publishedQuizzes.map((q) => {
            const bestAttempt = quizAttempts
              .filter((a) => a.quizId === q.id)
              .sort((a, b) => b.score - a.score)[0];
            const active = activeQuiz?.id === q.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuiz(q.id)}
                className={`w-full text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111827] border-cyan-500/60'
                    : 'bg-[#111827] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="text-cyan-400 font-medium">{q.quizType}</span>
                  <span className="font-mono tabular-nums">Pass {q.passingScore}%</span>
                </div>
                <div className="text-sm font-bold text-slate-100 mt-1">{q.title}</div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {q.questions.length} questions
                  {bestAttempt ? ` · Best: ${bestAttempt.score}%` : ''}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {activeQuiz && (
            <form
              onSubmit={handleSubmitQuiz}
              className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="text-xs text-cyan-400 font-medium">
                    {courses.find((c) => c.id === activeQuiz.courseId)?.title} · {activeQuiz.quizType}
                  </div>
                  <h2 className="text-xl font-bold text-slate-100 mt-0.5">{activeQuiz.title}</h2>
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  Passing Threshold: {activeQuiz.passingScore}%
                </span>
              </div>

              {activeQuiz.questions.length === 0 ? (
                <p className="text-sm text-slate-400">This exam has no questions configured yet.</p>
              ) : (
                <div className="space-y-6">
                  {activeQuiz.questions.map((question, idx) => {
                    const gradedItem = result?.breakdown.find(
                      (b) => b.questionId === question.id
                    );
                    return (
                      <div key={question.id} className="space-y-3">
                        <div className="flex items-start gap-2">
                          <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-1" />
                          <div className="space-y-2 flex-1">
                            <p className="text-sm font-semibold text-slate-100">
                              {idx + 1}. {question.prompt}
                            </p>
                            {question.codeSnippet && (
                              <pre className="p-3 rounded-lg bg-[#090D16] border border-slate-800 text-xs font-mono text-cyan-100 overflow-x-auto">
                                <code>{question.codeSnippet}</code>
                              </pre>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2 pl-6">
                          {question.options.map((opt, optIdx) => {
                            const selected = answers[question.id] === optIdx;
                            let style = 'border-slate-800 bg-[#090D16] hover:border-slate-700';
                            if (result) {
                              if (optIdx === question.correctIndex) {
                                style = 'border-emerald-500/60 bg-emerald-950/30';
                              } else if (selected) {
                                style = 'border-red-500/60 bg-red-950/30';
                              }
                            } else if (selected) {
                              style = 'border-cyan-500 bg-cyan-500/10';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                                }
                                className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm text-slate-200 transition-colors cursor-pointer ${style}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                          {gradedItem && (
                            <p
                              className={`text-xs pt-1 ${
                                gradedItem.isCorrect ? 'text-emerald-400' : 'text-amber-300'
                              }`}
                            >
                              {gradedItem.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                {result ? (
                  <div className="text-sm font-semibold">
                    <span className={result.passed ? 'text-emerald-400' : 'text-amber-300'}>
                      Score: {result.score}% ({result.correctCount}/{result.totalQuestions}) —{' '}
                      {result.passed ? 'Passed' : 'Needs Review'}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 tabular-nums">
                    {Object.keys(answers).length}/{activeQuiz.questions.length} answered
                  </span>
                )}

                <div className="flex items-center gap-3">
                  {result && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({});
                        setResult(null);
                      }}
                      className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      Retake
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={activeQuiz.questions.length === 0}
                    className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
                  >
                    Submit Assessment
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Score History */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100">Assessment Score History</h3>
            {quizAttempts.length === 0 ? (
              <p className="text-sm text-slate-400">No assessments submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Assessment</th>
                      <th className="py-2 pr-4 font-medium">Score</th>
                      <th className="py-2 pr-4 font-medium">Result</th>
                      <th className="py-2 font-medium text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {quizAttempts.map((att) => {
                      const qTitle =
                        quizzes.find((q) => q.id === att.quizId)?.title ?? att.quizId;
                      return (
                        <tr key={att.id}>
                          <td className="py-2.5 pr-4 text-slate-200">{qTitle}</td>
                          <td className="py-2.5 pr-4 font-mono tabular-nums text-cyan-400">
                            {att.score}% ({att.correctCount}/{att.totalQuestions})
                          </td>
                          <td className="py-2.5 pr-4">
                            <span
                              className={
                                att.passed ? 'text-emerald-400 font-medium' : 'text-amber-400'
                              }
                            >
                              {att.passed ? 'Passed' : 'Retake Required'}
                            </span>
                          </td>
                          <td className="py-2.5 text-right text-xs text-slate-400 tabular-nums">
                            {new Date(att.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
