<div align="center">

<img src="src/assets/images/hero_academy_workspace_1796544516379.jpg" alt="DevPath Academy Workspace Banner" width="100%" />

# DevPath Academy

### Open-Source Full-Stack Developer Learning Platform

*Learn full-stack web development from zero to production engineering through simple beginner-friendly lessons, an isolated Monaco coding playground, 12 real-world projects, automated exams, certificates, and a protected Admin Studio.*

<p>
  <a href="#-license">
    <img src="https://img.shields.io/badge/License-MIT-06b6d4?style=for-the-badge" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-111827?style=for-the-badge&logo=firebase&logoColor=ffca28" alt="Firebase" />
  <img src="https://img.shields.io/badge/Monaco-Sandboxed_IDE-1e293b?style=for-the-badge&logo=visualstudiocode&logoColor=38bdf8" alt="Monaco Editor" />
  <a href="#-contributing">
    <img src="https://img.shields.io/badge/PRs-Welcome-10b981?style=for-the-badge" alt="PRs Welcome" />
  </a>
</p>

<p>
  <a href="#-visual-tour">Visual Tour</a> ·
  <a href="#-9-level-learning-roadmap">9-Level Roadmap</a> ·
  <a href="#-architecture--security">Architecture</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-contributing">Contributing</a>
</p>

</div>

---

## ✨ Visual Tour

<table>
  <tr>
    <td width="50%">
      <h4 align="center">Landing & Curriculum Preview</h4>
      <img src="docs/screenshots/landing.png" alt="DevPath Academy Landing Page" />
      <p align="center"><sub>Dark developer aesthetic with 9-level roadmap preview, tech stack showcase, and live progress preview.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">Login to Study Gate</h4>
      <img src="docs/screenshots/login-to-study.png" alt="Login to Study with Google and Email" />
      <p align="center"><sub>Sign in with Google or Email/Password (with verification &amp; reset) or preview as a guest.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h4 align="center">Student Workspace Overview</h4>
      <img src="docs/screenshots/dashboard.png" alt="Personalized Student Dashboard" />
      <p align="center"><sub>Track mastery percentage, XP, daily study streaks, recommended next lesson, goals, and recent activity.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">Simple-English Interactive Lessons</h4>
      <img src="docs/screenshots/lesson-reader.png" alt="Interactive Lesson Reader" />
      <p align="center"><sub>Plain-English concepts, everyday real-world analogies, syntax-highlighted examples, notes, bookmarks, and quick checks.</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <h4>Sandboxed Monaco Coding Playground</h4>
      <img src="docs/screenshots/playground.png" alt="Sandboxed Coding Playground" width="85%" />
      <p><sub>Edit HTML, CSS, JavaScript, or React JSX with Monaco Editor and execute safely inside an isolated <code>sandbox="allow-scripts"</code> iframe with live console bridging.</sub></p>
    </td>
  </tr>
</table>

---

## 🗺️ 9-Level Learning Roadmap

Every level unlocks sequentially as students complete prerequisite modules (administrators can also toggle prerequisite enforcement globally in **Admin Studio → Platform Settings**).

```mermaid
flowchart LR
  subgraph Beginner["🌱 Beginner Tier"]
    L1["Level 1<br/>Web Fundamentals"] --> L2["Level 2<br/>JavaScript Mastery"] --> L3["Level 3<br/>Git & GitHub"]
  end

  subgraph Intermediate["⚙️ Intermediate Tier"]
    L4["Level 4<br/>React & Next.js"] --> L5["Level 5<br/>Node, Express & Auth"] --> L6["Level 6<br/>SQL, PostgreSQL & Prisma"]
  end

  subgraph Advanced["🚀 Advanced & Pro Tiers"]
    L7["Level 7<br/>Full-Stack Apps"] --> L8["Level 8<br/>Docker, DNS & CI/CD"] --> L9["Level 9<br/>System Design, Redis & WS"]
  end

  L3 --> L4
  L6 --> L7
```

<details>
<summary><strong>📚 Full Curriculum & Assessment Matrix (9 Levels · 20 Lessons · 9 Exams)</strong></summary>

| Level | Tier | Course | Core Topics Covered | XP |
| :---: | :--- | :--- | :--- | :---: |
| **1** | Beginner | **Web Development Fundamentals** | How the internet works, DNS, HTTP, Client/Server, Semantic HTML, Forms & validation, CSS selectors, Flexbox, CSS Grid, Responsive design, Accessibility | 450 |
| **2** | Beginner | **JavaScript Mastery** | Variables (`const`/`let`), data types, operators, conditions, loops, functions, arrays, objects, DOM manipulation, events, ES6+, Promises, `async`/`await`, Fetch API, error handling, `localStorage` | 650 |
| **3** | Beginner | **Git and GitHub Collaboration** | Repositories, staging (`git add`), commits, branches, merging, conflict resolution, Pull Requests, GitHub reviews, open-source upstream sync | 350 |
| **4** | Intermediate | **Frontend Engineering with React & Next.js** | Components, props, state, hooks, React Router, controlled forms, API integration, Context API, Next.js App Router, Server vs Client Components, Server Actions, SEO | 850 |
| **5** | Intermediate | **Backend Engineering & API Security** | Node.js, npm, Express.js, REST APIs, HTTP status codes, middleware, AuthN vs AuthZ, JWT, Clerk concepts, payload validation, file upload safety, OWASP hardening | 850 |
| **6** | Intermediate | **Databases, SQL, PostgreSQL & Prisma ORM** | Relational modeling, 1:N / M:N relationships, parameterized SQL CRUD, `INNER`/`LEFT JOIN`, B-tree indexes, Prisma schemas, migrations, N+1 query elimination | 800 |
| **7** | Advanced | **Full-Stack Application Architecture** | End-to-end API contracts, auth + DB sync, CRUD dashboards, optimistic UI, real-time listeners, idempotent payment webhooks | 1000 |
| **8** | Advanced | **Deployment, Containers & DevOps** | Public vs secret `.env` keys, Vercel, Cloudflare, hosted databases, DNS (`A`, `CNAME`, `TXT`), multi-stage Dockerfiles, CI/CD test gates, monitoring | 900 |
| **9** | Professional | **Advanced Engineering & System Design** | TypeScript discriminated unions & generics, Suspense streaming, WebSockets, Redis cache-aside & TTLs, testing pyramid, rate limiting, scale | 1200 |

</details>

---

## 🛠️ 12 Practical Portfolio Projects

Students track progress with interactive step-by-step checklists and validated GitHub/live demo submissions:

| # | Project | Tier | Core Stack |
| :---: | :--- | :--- | :--- |
| 01 | Personal Portfolio Website | Beginner | Semantic HTML5, CSS Grid, Flexbox, Accessibility |
| 02 | Responsive SaaS Landing Page | Beginner | HTML5, Responsive CSS, Breakpoints, Forms |
| 03 | Interactive Scientific Calculator | Beginner | JavaScript, DOM Events, Keyboard Handlers |
| 04 | Persistent To-Do & Task App | Beginner | JavaScript, ES6+, `localStorage`, CRUD |
| 05 | Live Weather Dashboard | Beginner | Fetch API, `async`/`await`, Error States |
| 06 | Full Authentication Flow | Intermediate | React, JWT / Clerk Concepts, Protected Routes |
| 07 | Markdown Engineering Blog | Intermediate | Next.js App Router, SEO Metadata, Server Actions |
| 08 | Production REST API | Intermediate | Express.js, PostgreSQL, Prisma ORM, Validation |
| 09 | Role-Protected Admin Dashboard | Advanced | React, TypeScript, RBAC, Analytics Tables |
| 10 | Full-Stack E-Commerce Storefront | Advanced | Next.js, PostgreSQL, Cart State, Webhooks |
| 11 | Collaborative Task Manager | Advanced | TypeScript, React, WebSockets, PostgreSQL |
| 12 | Production Multi-Tenant SaaS | Professional | Next.js, PostgreSQL, Redis, Docker, CI/CD |

---

## 🏗️ Architecture & Security

```mermaid
flowchart TB
  User["👩‍💻 Learner / Admin Browser"]

  subgraph Frontend["Vite + React 19 + TypeScript SPA"]
    UI["Landing · Dashboard · Lessons · Projects · Quizzes · Admin Studio"]
    Ctx["LmsContext & Pure Logic Engine (lmsLogic.ts · validation.ts)"]
    IDE["Monaco Coding Playground"]
    Sandbox["Isolated Sandbox Iframe<br/>sandbox='allow-scripts' (No allow-same-origin)"]
    IDE --> Sandbox
  end

  subgraph Firebase["Firebase Cloud Backend"]
    Auth["Firebase Authentication<br/>Google · Email/Password"]
    Rules["Eight-Pillar Firestore Security Rules<br/>(Default-Deny · Email Verified · Strict Schema & Bounds)"]
    DB[("Cloud Firestore<br/>Catalog · User Workspaces · Leaderboard")]
    Auth --> Rules --> DB
  end

  User --> UI
  UI --> Ctx
  Ctx <--> Auth
  Ctx <--> Rules
```

### Key Platform Capabilities

- **Login to Study + Auth**: Learners sign in via **Google** or **Email/Password** (with email verification and password reset). Guest Preview can be toggled by admins in Platform Settings.
- **Zero-Trust Code Sandbox**: Playground HTML/CSS/JS and React JSX execute strictly inside an isolated `<iframe sandbox="allow-scripts">` (never on the server and without `allow-same-origin`), communicating `console.log`/`warn`/`error` safely over `window.postMessage`.
- **Role-Protected Admin Studio**: Verified admin accounts get full CRUD management over courses, chapters, rich lesson blocks, quiz questions, project rubrics, announcements, student submission approvals, and prerequisite rules.
- **Hardened Security Rules**: Firestore rules (`firestore.rules`) are validated with `@firebase/eslint-plugin-security-rules` and unit-tested against injection, ID poisoning, and payload bloat (`firestore.rules.test.ts`).

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 20+** and **npm**
- A **Firebase project** with Firestore and Authentication enabled

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/devpath-academy.git
cd devpath-academy
npm install
```

### 2. Configure Environment & Firebase

1. Copy `.env.example` to `.env` if setting optional local environment variables:
   ```bash
   cp .env.example .env
   ```
2. Ensure `firebase-applet-config.json` in the project root points to your Firebase Web App & Firestore database ID (`firestoreDatabaseId`).
3. In **Firebase Console → Authentication → Sign-in method**:
   - **Google** — Ready when enabled in Firebase Auth
   - **Email/Password** — Enable standard Email/Password sign-in for registration, email verification, and password resets
4. Review `firestore.rules` (especially the admin bootstrap rule in `isAdmin()`) before deploying rules to your Firebase project.

### 3. Run Locally

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## 🧪 Scripts & Verification

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npx tsx --test src/utils/lmsLogic.test.ts firestore.rules.test.ts` | Run deterministic unit & security validation tests |
| `npx eslint firestore.rules` | Audit Firestore security rules with `@firebase/eslint-plugin-security-rules` |

---

## 📁 Project Structure

```text
devpath-academy/
├── docs/
│   └── screenshots/              # Verified UI screenshots for GitHub documentation
├── src/
│   ├── assets/images/            # Hero & course track artwork
│   ├── components/
│   │   ├── AdminCurriculumEditors.tsx  # Course, chapter, rich lesson, quiz & project CRUD
│   │   ├── AdminDashboard.tsx          # Protected 11-section Admin Studio
│   │   ├── CatalogAndRoadmap.tsx       # Course catalog, search/filters & prerequisite roadmap
│   │   ├── CodingPlayground.tsx        # Monaco Editor + sandboxed iframe + snippet persistence
│   │   ├── CourseLearningView.tsx      # Lesson reader, code copy, quick check, bookmarks & notes
│   │   ├── DashboardOverview.tsx       # Personalized KPIs, streaks, goals & activity feed
│   │   ├── ErrorBoundary.tsx           # Graceful React error recovery boundary
│   │   ├── LandingPage.tsx             # Marketing homepage, roadmap preview, tech stack & FAQ
│   │   ├── ProjectsAndAssessments.tsx  # 12 guided projects + quiz/final exam grader
│   │   ├── SignInModal.tsx             # Google & Email/Password auth UI
│   │   ├── StudentExtras.tsx           # Certificates, bookmarks, achievements & settings
│   │   ├── StudentSidebar.tsx          # Responsive navigation drawer
│   │   └── StudyAuthGate.tsx           # Login-to-study & email-verification workspace gate
│   ├── context/
│   │   └── LmsContext.tsx              # Auth state, Firestore sync, guest preview & mutations
│   ├── data/
│   │   ├── assessmentsAndProjects.ts   # 12 projects, 9 exams & 13 achievement badges
│   │   ├── curriculumBeginner.ts       # Levels 1–3 in beginner-friendly English
│   │   ├── curriculumIntermediate.ts   # Levels 4–6 in beginner-friendly English
│   │   ├── curriculumAdvanced.ts       # Levels 7–9 in beginner-friendly English
│   │   └── curriculum.ts               # Combined curriculum exports
│   ├── lib/
│   │   ├── firebase.ts                 # Firebase App, Auth providers & Firestore connection check
│   │   └── firestoreError.ts           # Structured Firestore permission/operation telemetry
│   ├── types/lms.ts                    # Shared TypeScript domain interfaces
│   └── utils/
│       ├── lmsLogic.ts                 # Progress, prerequisite locks, quiz grading & sandbox builder
│       ├── lmsLogic.test.ts            # Unit tests for core LMS rules
│       └── validation.ts               # Bounded strings, ID & safe HTTP URL validators
├── firebase-blueprint.json             # Canonical Firestore collection & entity schema
├── firestore.rules                     # Eight-Pillar Firestore security rules
├── firestore.rules.test.ts             # Security & Dirty Dozen validation unit tests
├── eslint.config.mjs                   # Security rules ESLint configuration
├── LICENSE                             # MIT License
└── package.json
```

---

## 🤝 Contributing

Contributions are welcome and appreciated! Whether you are fixing a typo in a beginner lesson, adding a new project challenge, or improving accessibility:

1. **Fork** the repository
2. **Create a feature branch**: `git switch -c feat/your-improvement`
3. **Make your changes** and keep lessons in clear, simple English
4. **Verify locally**:
   ```bash
   npm run lint
   npx tsx --test src/utils/lmsLogic.test.ts firestore.rules.test.ts
   npm run build
   ```
5. **Commit** with a clear message and open a **Pull Request** describing what changed and why.

---

## 📄 License

This project is open source and licensed under the **[MIT License](LICENSE)**.
