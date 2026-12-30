# PassAll.ng scaling plan

## The key idea

There is no single small application server that must personally handle every student's request. The Next.js application is deployed as stateless functions. The hosting platform can run multiple instances and route incoming requests across them. With Vercel Fluid Compute, compatible Node.js functions can also process multiple concurrent invocations per instance.

This does **not** mean unlimited capacity. Vercel usage/plan limits, function execution, Supabase API capacity, PostgreSQL compute, network egress, storage, and third-party email capacity all need to be measured and planned.

## Keep the request path short

1. Serve static assets, fonts, icons, and public marketing pages through the CDN.
2. Use Supabase Auth for identity and Supabase's generated Data API (`supabase-js`) for ordinary user-scoped CRUD and reads.
3. Protect every exposed table with Row Level Security (RLS). A publishable key is not an access-control system.
4. Use Next.js Route Handlers only for application operations that need trusted validation, such as final exam submission, grading orchestration, reward issuance, admin content publication, and account operations.
5. Put multi-row critical updates in a PostgreSQL function/transaction so a timeout or retry cannot leave partial results.

Do not create a Next.js endpoint that simply forwards every ordinary `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to Supabase. The generated Data API already does that work.

## What scales horizontally and what does not

- **Next.js/Vercel functions:** stateless instances can scale out with traffic, subject to the selected Vercel plan, runtime limits, concurrency behavior and regional configuration. Never keep user/session state in module globals.
- **Supabase Auth and Data API:** managed services absorb authentication and HTTP API requests. They are not a substitute for sensible query design or usage monitoring.
- **PostgreSQL:** the shared, stateful database is commonly the critical bottleneck. CPU, memory, IOPS, connection limits, locks, indexes, query plans and write contention matter more than how many copies of a route handler exist.
- **Storage and egress:** offline packs, images and static assets can increase bandwidth. Version packs, compress them, serve public immutable assets through a CDN where appropriate, and avoid downloading the same pack repeatedly.

## Connection handling

The default scaffold uses `supabase-js` and the Supabase Data API for normal application reads and writes. Do not open one raw PostgreSQL connection per browser or per function request.

If a future worker or server-side job needs a direct PostgreSQL connection from serverless functions, use a suitable Supabase connection pooler (Supavisor transaction pooling for short-lived/serverless workloads) and keep connection counts small. Choose a connection mode compatible with the driver and workload.

## Region placement

Choose a Supabase database region based on measured latency to the initial audience and available regions. Configure Vercel functions close to the database to avoid adding a long cross-region round trip to every database request. Static content can still be served from Vercel's CDN near each student. Measure from Nigerian networks before deciding; do not choose a region by guesswork.

## Release stages

### Stage 1 — private development and pilot

- Start with the selected Supabase plan and a single primary database region.
- Keep the question bank paginated and retrieve only the fields needed for a screen.
- Add indexes for user/date, user/topic, exam/subject/status and foreign-key access patterns.
- Enforce RLS, request validation, idempotency keys and per-user/per-IP rate limits.
- Watch p50/p95/p99 request latency, error rates, database CPU/memory, connection usage, egress, storage and function invocations.

### Stage 2 — public launch

- Load-test realistic student journeys, including sign-in bursts, question reads, attempt submissions, exam finalisation and offline sync bursts.
- Set alert thresholds and define who responds to incidents.
- Increase database compute before peak campaigns when load tests show saturation.
- Cache public catalogue/syllabus metadata; never publicly cache private learner records.
- Move non-critical work (weekly summaries, exports, notification dispatch) to an asynchronous queue/worker instead of delaying a student request.

### Stage 3 — large-scale growth

- Re-test with production-like data volumes and expected peak concurrency, not only average daily active users.
- Evaluate read replicas for read-heavy reporting/catalogue workloads where supported and appropriate.
- Partition/archive high-growth attempt/event data only when measured query and maintenance needs justify it.
- Separate analytics workloads from the transactional learning database.
- Review multi-region delivery, failover, backup restoration, abuse controls and capacity with the providers.
- Consider a dedicated worker service for long-running jobs; keep the interactive request path small.

## What “millions at once” requires

No responsible engineer should promise that a $25 database subscription and a small codebase can handle millions of simultaneous users without testing. “Millions of registered accounts,” “millions of monthly active users,” and “millions of concurrent requests” are different workloads. A million accounts with a few thousand concurrent learners is very different from one million learners submitting answers in the same second.

Before a major national campaign, define a target peak concurrency and request rate, generate representative test traffic, measure saturation points, then scale the database/compute/regions and queues to the measured requirement. Supabase Pro is a practical production starting point, not a guarantee of internet-scale capacity.
