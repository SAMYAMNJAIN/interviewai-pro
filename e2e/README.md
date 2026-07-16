# End-to-end tests

Playwright specs that verify the critical flows of InterviewAI.

## Setup

```bash
bun add -d @playwright/test
bunx playwright install chromium
```

Set credentials for a seeded test account:

```bash
export E2E_BASE_URL=http://localhost:8080
export E2E_EMAIL=you@example.com
export E2E_PASSWORD=your-password
export E2E_ADMIN_EMAIL=admin@example.com
export E2E_ADMIN_PASSWORD=admin-password
```

## Run

```bash
bunx playwright test
```

Specs:

- `protected-routes.spec.ts` — unauthenticated visitors are redirected to `/auth` from every `_authenticated/*` route.
- `resume-upload.spec.ts` — signed-in user can upload a resume and see an ATS score.
- `interview-flow.spec.ts` — signed-in user can generate an interview session, answer a question, and finalize.
- `admin-gating.spec.ts` — non-admin users get denied on `/admin`; admin users see the dashboard.