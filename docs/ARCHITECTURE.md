# PassAll.ng application architecture

## Principle

Use managed infrastructure for commodity backend capabilities and write only PassAll-specific business logic.

## Request paths

### Read-only, user-scoped data

Browser/Server Component → Supabase Data API → Postgres RLS → response.

This is suitable for profiles, preferences, user-owned progress reads and public catalogue metadata. The publishable key is not a security boundary; RLS is.

### Sensitive operations

Browser → Next.js Route Handler or Postgres RPC → authenticated identity validation → server-side validation → database transaction → minimal response.

Examples: grading answers, finalising an exam, awarding coins, publishing content, deleting an account and changing admin roles.

### Why no standalone Express server

Next.js Route Handlers are enough for the MVP API layer. On Vercel they are deployed as request-driven Functions. Instances can scale concurrency automatically; handlers must be stateless and should run close to the Supabase project. A single small server would be a bottleneck, but a serverless function layer is horizontally scaled. The database remains the shared stateful service and must be sized, pooled, indexed and load-tested.

## Scaling design

- Keep functions stateless; never store a student's session state in process memory.
- Use Supabase Auth JWTs and RLS on every exposed table.
- Prefer the Supabase Data API client for typical reads/writes.
- If a direct Postgres client is introduced, use Supavisor transaction pooling for serverless execution and set small connection limits.
- Keep question lists paginated and select only needed columns.
- Cache public syllabus/catalogue metadata at the CDN; do not publicly cache private learner data.
- Use idempotency keys for attempts, exam submission and reward ledger writes.
- Rate limit expensive or abuse-prone writes; monitor DB CPU, connections, query latency, egress and function concurrency.
- Load test realistic peaks before high-volume school campaigns.

## Question and answer separation

Question prompt/options/metadata live in `questions`. Correct option and explanation live in `question_answer_keys`. Normal question retrieval selects only the first table. Grading is handled by the protected `submit_attempt` PostgreSQL function. Exam-mode scoring should be finalised in a transaction after submission; no answer key should be included in the exam payload unless an explicit offline trade-off is approved.

## Empty content by design

The seed catalogue inserts exam and subject labels only. It does not insert practice questions, answer keys or syllabus topic trees. The admin import pipeline stages content for review rather than auto-publishing it.
