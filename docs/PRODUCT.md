# PassAll.ng — Product Requirements Document

> **Core promise:** Study in small bursts, compete with friends, and walk into your exam knowing your weak spots.

## 1. Product requirements document

### Product goal
Help Nigerian secondary-school learners build exam readiness through low-friction, repeatable practice and clear feedback about what to revise next.

### Primary user outcome
After a 3–5 minute session, a learner can say: (a) what they practised, (b) what they got wrong, and (c) the next small topic to revise.

### MVP requirements
- Choose exam, subjects, target score and preferred daily study minutes during onboarding.
- Home shows today's challenge, streak, weakest topic, continuation card and a single primary action.
- Swipe Study presents a one-question card, four options, 15-second response target, answer feedback and one-line explanation.
- Topic Practice filters approved questions by exam, subject and topic.
- Progress shows sessions completed, accuracy, topic coverage and a simple weakness map.
- Bookmarks, daily streak calculation, and a modest badge/coin ledger.
- Installable PWA with manifest, icons, offline shell, and IndexedDB question/attempt store.
- Sync offline attempts idempotently when connection returns.
- Admin-only question workflow: CSV import, validation, preview, rights confirmation, publish/reject, and flagged-question review.
- Accessible loading, empty, offline, and recoverable error states.

### Non-functional requirements
- Mobile-first, keyboard accessible, WCAG 2.2 AA target; no colour-only feedback.
- Keep the first meaningful screen lightweight; avoid autoplay video and heavy animation.
- P95 API target under 500 ms for ordinary question-list requests after regional infrastructure is chosen; measure from Nigeria before setting an SLA.
- Question payloads are small JSON; only cache published public question packs and static assets.
- Keep answer keys off public question APIs. Reveal correctness/explanation only after submission.
- Enforce authorization in Postgres RLS and server routes, not only in the UI.

### Out of scope for first public MVP
Full JAMB-length mock exams, real-time squad battles, chat/DMs, AI tutor, live proctoring, public school directories, payments, cash prizes, and native app-store releases.

