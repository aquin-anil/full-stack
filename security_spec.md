# Security Specification — DevPath Academy

## 1. Data Invariants
1. **Identity Integrity**: A student can only read or mutate progress, enrollments, bookmarks, notes, quiz attempts, project submissions, certificates, achievements, and playground snippets under `/users/{userId}/...` where `request.auth.uid == userId`, unless the caller is a verified admin (`isAdmin()`).
2. **PII Isolation**: Email addresses are stored exclusively in `/users/{userId}/private/info` and are readable only by the owner (`userId == request.auth.uid`) or a verified admin. Public `/leaderboard/{userId}` documents contain zero PII.
3. **Admin Authorization**: Curriculum writes (`/courses`, `/chapters`, `/lessons`, `/quizzes`, `/projects`, `/announcements`, `/settings`) and `/admins/{uid}` modifications require `isAdmin()`, verified via `request.auth.token.email_verified == true` and either the bootstrapped admin email (`bizyanil944@gmail.com`) or existence of `/admins/{request.auth.uid}`.
4. **Immutable Ownership & Timestamps**: `userId`, `uid`, and `createdAt` cannot be reassigned after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Payloads**: Every ID matches `^[a-zA-Z0-9_\-]+$` with length `1..128`; all strings and arrays enforce strict upper bounds.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous write to `/users/u1/lessonProgress/l1`.
2. **Cross-Tenant Progress Tampering**: User `u1` attempting to write `/users/u2/lessonProgress/l1`.
3. **Self-Assigned Admin Escalation**: Non-admin user `u1` creating `/admins/u1`.
4. **Shadow Field Injection**: Creating `/users/u1` with an undeclared field `isAdmin: true` or `role: "admin"`.
5. **Unverified Email Spoofing**: Token with `email: "bizyanil944@gmail.com"` and `email_verified: false` writing `/courses/c1`.
6. **PII Blanket Read**: User `u1` reading `/users/u2/private/info`.
7. **Client Timestamp Forgery**: Creating `/users/u1/notes/l1` with backdated `updatedAt` != `request.time`.
8. **ID Poisoning**: Creating a document with a 500-character or slash-containing ID (`../admin`).
9. **Terminal State Bypass**: Updating an approved `/users/u1/projectSubmissions/p1` back to `in_progress` as a non-admin.
10. **Curriculum Defacement**: Student `u1` updating `/courses/course-1` title or publishing status.
11. **Oversized Payload (Denial of Wallet)**: Writing a `notes` content string > 6000 chars.
12. **Blanket Collection Scraping**: Non-admin issuing an unfiltered `list` query on `/users` or `/users/u2/private`.
