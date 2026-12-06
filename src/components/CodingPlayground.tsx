import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Download,
  FolderOpen,
  Play,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { buildSandboxHtmlDocument } from '../utils/lmsLogic';

type WebTab = 'html' | 'css' | 'js';

interface ConsoleLogLine {
  id: string;
  level: 'log' | 'warn' | 'error';
  text: string;
}

const RESET_WEB = {
  html: `<main class="card">\n  <h1>Hello Full-Stack World</h1>\n  <p>Edit the code and click Run Code to preview safely.</p>\n</main>`,
  css: `.card {\n  padding: 24px;\n  background: #111827;\n  border: 1px solid #334155;\n  border-radius: 12px;\n}\nh1 { color: #38bdf8; margin-top: 0; }`,
  js: `console.log("Sandbox ready!");`,
};

export const CodingPlayground: React.FC = () => {
  const {
    playgroundDraft,
    setPlaygroundDraft,
    snippets,
    savePlaygroundSnippet,
    loadPlaygroundSnippet,
    deletePlaygroundSnippet,
  } = useLms();

  const [activeTab, setActiveTab] = useState<WebTab>('html');
  const [srcDoc, setSrcDoc] = useState<string>(() =>
    buildSandboxHtmlDocument(playgroundDraft)
  );
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogLine[]>([]);
  const [saveTitle, setSaveTitle] = useState(playgroundDraft.title);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    setSaveTitle(playgroundDraft.title);
    setSrcDoc(buildSandboxHtmlDocument(playgroundDraft));
  }, [playgroundDraft.title, playgroundDraft.mode]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== 'devpath-sandbox') return;
      setConsoleLogs((prev) => [
        ...prev.slice(-40),
        {
          id: `${Date.now()}-${Math.random()}`,
          level: data.level === 'error' ? 'error' : data.level === 'warn' ? 'warn' : 'log',
          text: String(data.payload ?? ''),
        },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleRun = () => {
    setConsoleLogs([]);
    setSrcDoc(buildSandboxHtmlDocument(playgroundDraft));
  };

  const handleReset = () => {
    setConsoleLogs([]);
    setPlaygroundDraft((prev) => ({
      ...prev,
      html: RESET_WEB.html,
      css: RESET_WEB.css,
      js: RESET_WEB.js,
    }));
    setSrcDoc(
      buildSandboxHtmlDocument({
        ...playgroundDraft,
        html: RESET_WEB.html,
        css: RESET_WEB.css,
        js: RESET_WEB.js,
      })
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await savePlaygroundSnippet(saveTitle || 'Untitled Sandbox');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDownload = () => {
    const docHtml = buildSandboxHtmlDocument(playgroundDraft);
    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(saveTitle || 'playground').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const currentEditorLanguage =
    playgroundDraft.mode === 'react'
      ? 'javascript'
      : activeTab === 'html'
      ? 'html'
      : activeTab === 'css'
      ? 'css'
      : 'javascript';

  const currentEditorValue =
    playgroundDraft.mode === 'react'
      ? playgroundDraft.reactCode
      : playgroundDraft[activeTab];

  const handleEditorChange = (value: string | undefined) => {
    const nextVal = value ?? '';
    setPlaygroundDraft((prev) => {
      if (prev.mode === 'react') {
        return { ...prev, reactCode: nextVal };
      }
      return { ...prev, [activeTab]: nextVal };
    });
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-lg font-bold text-slate-100">Sandboxed Coding Playground</h1>
          <div className="inline-flex p-1 rounded-lg bg-[#090D16] border border-slate-800">
            <button
              type="button"
              onClick={() => setPlaygroundDraft((p) => ({ ...p, mode: 'web' }))}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                playgroundDraft.mode === 'web'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              HTML / CSS / JS
            </button>
            <button
              type="button"
              onClick={() => setPlaygroundDraft((p) => ({ ...p, mode: 'react' }))}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                playgroundDraft.mode === 'react'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              React JSX
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run Code
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-200 text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setShowSavedDrawer((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-200 text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Saved ({snippets.length})
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-200 text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </div>

      {/* Save Project Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <label htmlFor="snippet-title" className="text-xs font-medium text-slate-400 shrink-0">
          Project Name
        </label>
        <input
          id="snippet-title"
          type="text"
          value={saveTitle}
          onChange={(e) => setSaveTitle(e.target.value)}
          maxLength={120}
          placeholder="My interactive experiment..."
          className="flex-1 rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {savedNotice ? 'Saved to Workspace' : 'Save Project'}
        </button>
      </form>

      {/* Saved Snippets Drawer */}
      {showSavedDrawer && (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-100">Saved Playground Projects</h2>
          {snippets.length === 0 ? (
            <p className="text-xs text-slate-400">
              No saved projects yet. Enter a project name above and click Save Project.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {snippets.map((snip) => (
                <div
                  key={snip.id}
                  className="p-3 rounded-lg bg-[#090D16] border border-slate-800 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      loadPlaygroundSnippet(snip);
                      setShowSavedDrawer(false);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-slate-200 truncate">{snip.title}</div>
                    <div className="text-[11px] text-cyan-400 uppercase">{snip.mode}</div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${snip.title}`}
                    onClick={() => void deletePlaygroundSnippet(snip.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Split Editor & Sandboxed Preview */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0 rounded-xl overflow-hidden border border-slate-800 bg-[#111827] flex flex-col">
          <div className="px-4 py-2.5 bg-[#0C121E] border-b border-slate-800 flex items-center justify-between">
            {playgroundDraft.mode === 'web' ? (
              <div className="flex items-center gap-1">
                {(['html', 'css', 'js'] as WebTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 rounded text-xs font-mono uppercase transition-colors cursor-pointer ${
                      activeTab === tab
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs font-mono text-cyan-400">App.jsx (React 18)</span>
            )}
            <span className="text-[11px] text-slate-500">Monaco Editor</span>
          </div>

          <div className="h-[420px]">
            <Editor
              height="420px"
              theme="vs-dark"
              language={currentEditorLanguage}
              value={currentEditorValue}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 },
              }}
              loading={
                <textarea
                  value={currentEditorValue}
                  onChange={(e) => handleEditorChange(e.target.value)}
                  className="w-full h-full bg-[#090D16] text-slate-100 font-mono text-xs p-4 focus:outline-none"
                />
              }
            />
          </div>
        </div>

        <div className="lg:col-span-6 min-w-0 rounded-xl overflow-hidden border border-slate-800 bg-[#111827] flex flex-col">
          <div className="px-4 py-2.5 bg-[#0C121E] border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Isolated Live Preview</span>
            <span className="text-[11px] text-slate-500 font-mono">sandbox=&quot;allow-scripts&quot;</span>
          </div>

          <iframe
            ref={iframeRef}
            title="Sandboxed Code Preview"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="w-full h-[300px] bg-[#0F172A] border-b border-slate-800"
          />

          <div className="p-3 bg-[#090D16] flex-1 min-h-[120px] max-h-[160px] overflow-y-auto space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 pb-1 border-b border-slate-800/80">
              <span className="font-mono">Console Output</span>
              <button
                type="button"
                onClick={() => setConsoleLogs([])}
                className="hover:text-slate-300 cursor-pointer"
              >
                Clear
              </button>
            </div>
            {consoleLogs.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono pt-1">
                Console logs from your sandboxed script will appear here.
              </p>
            ) : (
              consoleLogs.map((line) => (
                <div
                  key={line.id}
                  className={`text-xs font-mono ${
                    line.level === 'error'
                      ? 'text-red-400'
                      : line.level === 'warn'
                      ? 'text-amber-300'
                      : 'text-cyan-300'
                  }`}
                >
                  &gt; {line.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
