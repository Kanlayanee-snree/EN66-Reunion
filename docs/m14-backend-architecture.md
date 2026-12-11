# M14 — proposed backend architecture for EN66

> **Superseded catalog baseline (M13.7B):** The prior 29-question analysis below is historical and must not be implemented as the active catalog. `diet`, `facilities`, and `atmosphere` are retired, leaving 26 active IDs. Active uncertainty choices and vegetarian cuisine are removed; Chinese cuisine is a distinct new option, and existing dessert/snack choices remain. Legacy values require version-aware handling and must not be silently converted or counted as active responses. A new catalog version and approved option IDs are required; no migration or backend implementation is authorized. See [M13.7B revision](m13-7-gameplay-revision.md).

**Design only, 2026-12-07.** No database, API, authentication, persistence, migration, dependency or infrastructure is implemented by this document. Decisions marked proposed are not product approval. This design targets approximately 501–800 expected attendees; this is a planning estimate, not a validated respondent count or attendance forecast. The actual game is local/in-memory. Its ten fictional scenes and 29-question catalog, 18 essential prompts, 11 approved majors, private-venue choices and 18:00–22:00 event window are the current basis. Playing or giving attendance intent does not confirm event attendance.

## 1. Evidence and boundaries

Current sources: [`dream.ts`](../src/features/story/dream.ts) (`questions`, `eligible`, `nextQuestion`, `answerQuestion`, `planningSnapshot`, `startReplay`); [`registration.ts`](../src/features/registration/registration.ts); [`session.ts`](../src/features/story/session.ts); [`config.ts`](../src/features/avatar/config.ts); [`result-export.ts`](../src/features/story/result-export.ts); [catalog](phase3-question-catalog.md), [M13.5 flow](m13-5-gameplay-completion.md), [M13.6 evidence](m13-6-mobile-acceptance.md), [requirements](product-requirements.md) and [handoff](handoff.md). Frontend `planning` stores Thai labels/string values; missing key = unanswered, `[]` = skipped, and the local projection handles not-applicable, unsure, declined, no-preference and none. `unsure` for budget combines uncertainty and refusal in its current label; keep that ambiguity, do not infer one. `artists` is ordered custom text, at most three, not a booking. Theme and artist rankings are sample data until real aggregate data exists. `energy` planning values are separate from temporary replay tickets. Result PNGs use a fictional-content allowlist and do not take registration or private planning text.

Registration currently retains a validated display name, major, Lucky Draw boolean and optional four-digit string in memory, with leading zeroes and clearing on deselection. The approved ordered major labels are **วิศวกรรมคอมพิวเตอร์, วิศวกรรมเคมี, วิศวกรรมเครื่องกล, วิศวกรรมไฟฟ้า, วิศวกรรมโยธา, วิศวกรรมอุตสาหการ, Soft-En, iPEN, EBM, Automotive, TEP-TEPE**; assign reviewed immutable IDs without changing labels or adding Other. The exact suffix is never a respondent ID, login, unique key or recovery credential. Collect/store it only after explicit approved draw consent and only if organizers approve the purpose, need and retention.

Do not persist fictional scene progress, seeds, encounter choices, relationships, photos, achievements, playback or raw gameplay events. A **separately consented, proposed** `AvatarPreference` may store four catalog IDs plus asset-version for a future reunion-day projector; no image uploads. Its publication, display name, moderation, opt-in, revocation and retention require separate approval. Avatar clothes are not survey dress-code answers. `attendance` is interest, not RSVP, invitation, ticket or capacity reservation.

```mermaid
flowchart LR
 B[Browser: current in-memory game] -->|explicit consent and submit| API[Next Route Handlers /api/v1]
 API --> V[validation + authorization + transaction]
 V --> PG[(PostgreSQL)]
 PG -->|least-privilege approved aggregates| O[Organizer dashboard]
 PG -->|suppressed fixed aggregates only| P[Public popularity API]
 V -. separate access .-> L[Restricted Lucky Draw service boundary]
```

Recommendation: one existing Next.js application with Route Handlers and an internal service/data-access layer, PostgreSQL with Prisma as a proposed ORM, plus a managed secret store and tested backup strategy chosen for the eventual host. No separate repository, service mesh, queue or Redis is justified at this scale. This is not a claim that any provider, Prisma version, hosting platform or cost has been approved. [Next Route Handler documentation](https://nextjs.org/docs/app/getting-started/route-handlers) and [Prisma transaction documentation](https://www.prisma.io/docs/orm/prisma-client/queries/transactions) describe relevant primitives; verify exact versions before M15.

## 2. Identity, scope and privacy model

| Identifier | Scope and purpose | Not to be confused with |
|---|---|---|
| `respondentId` | Server-generated random UUID for one pseudonymous respondent record in one event; internal foreign key | real-world verified person, login, or the four-digit suffix |
| `accessSessionId` | Random server session identifier for an authenticated/credentialed browser; expiry/revocation independent of respondent | a game run or submission; bearer secret is distinct and stored only as keyed hash |
| `gameplayRunId` | Optional client-generated in-memory UUID solely for distinguishing local fictional runs; **not sent/stored in M15 by default** | respondent or submission identity; a seed is not an ID |
| `submissionId` | Server UUID for a respondent's logical event response; revisions all share it | one request or one gameplay replay |
| `revisionId` / `revisionNo` | Immutable accepted snapshot; monotonic per submission under row lock | a second respondent or separate current vote |
| `Idempotency-Key` | Client-generated high-entropy UUID per intended write, bound to authenticated principal + endpoint and canonical request hash | authentication, deduplication across different people, or run seed |
| `seed` | Existing local deterministic encounter variation only | persistence key, security credential or uniqueness evidence |

A linked profile and survey are **pseudonymous personal data**, not anonymous, even if tables or roles are separated. Do not promise privacy through UUIDs. Pseudonymous tokens limit accidental exposure but do not prevent a person creating multiple respondents. Enforce one *current submission per respondent per event* as a technical invariant; one respondent per real person cannot be guaranteed without an approved issuance/identity policy. Never merge records automatically based on name, major, suffix, device fingerprint or IP.

| Access approach | Duplicate resistance / recovery | Privacy, friction and unresolved costs |
|---|---|---|
| Anonymous random respondent capability | Same token can update; anyone can create another token. Lost token normally loses edit access. | Lowest friction, weak person uniqueness; bearer possession authorizes edits, link must be protected. |
| Controlled invitation + random one-time code | One code can map to one respondent if securely issued; recovery/reissue needs an organizer policy; forwarding or shared devices can still defeat person uniqueness. | Recommended **candidate**, not approved; issuance list may identify people, secure distribution and no shared links required. |
| One-time shared/event code | Filters casual traffic but everyone can resubmit; no per-person duplicate resistance. | Low friction but not identity or meaningful access control; code likely to spread. |
| Verified stronger identity | Stronger verified identity and recovery when the identity provider and enrollment policy are sound. | Greater cost, accessibility risk, personal-data exposure and friction; no existing provider or consent approved. |

Default **proposal pending approval**: an individually issued, single-use random invitation code (stored server-side as a keyed digest) exchanges for a cryptographically random respondent-edit capability; capability over HTTPS is conveyed in an HttpOnly, Secure, SameSite cookie **if cookie/persistence consent and hosting allow it**, otherwise offer an approved alternative. Registration name and major are not a credential. Recovery via human-assisted reissue after an explicitly approved verification procedure; an unrecoverable lost code must not silently create a duplicate. Organizer identity uses separate stronger auth and server-checked roles. If the product chooses truly anonymous public participation, document no reliable duplicate prevention/recovery and do not pretend otherwise.

## 3. Lifecycle and concurrency (proposed, not enabled)

1. **Before approval** the browser remains as-is, in memory. Proposed future `POST /respondents` exchanges a valid code, separately collects profile and optional draw consent, and issues a scoped session. Profile can be submitted only after explicit disclosure/consent. Nothing in fictional opening implies attendance or acceptance.
2. A client may edit local state without a server write. **Proposed default**: only send a full snapshot after explicit review/submit. Optional server drafts are a separate product decision; without them, page close/refresh/offline loss loses unsent data. A volatile token in memory cannot survive reload; a cookie capability would, subject to approval. Offline local persistence is not part of this mission.
3. `POST /submissions` validates all 18 essentials, all supplied optional answers, conditional state, catalog version and consent before atomically creating a logical submission and accepted revision 1. Require a stable idempotency key generated once per attempt; same key + same principal/operation + same canonical request hash returns the original outcome, different payload returns 409. A network timeout after commit is resolved by retry with the **same** key, never a new one. Store the key digest, request hash, result status/reference and expiry atomically with the mutation; define expiry and post-expiry behavior before launch. For initialization, scope the idempotency principal to the validated invitation-record ID (never the raw code) and bind retries to that invitation and request hash; reject unauthenticated key probing. Where the response includes a one-time bearer secret, do not store plaintext in ordinary response logs: either hold a short-lived encrypted replay response with key separation, or design a client-held capability protocol; select and security-review this bootstrap recovery policy before implementation.
4. An authorized `PUT /submissions/{id}` requires `If-Match` containing the current revision ETag and a new idempotency key. It sends a full replacement snapshot, not an ambiguous partial merge. On mismatch return 412 with current revision metadata; let the user review and resubmit. Under one transaction lock the submission, check ownership/event, validate snapshot and applicable policy, insert revision/answers and update current pointer. Concurrent revisions must not both win. A unique `(eventId, respondentId)` plus database locking/serializable retry handles races; PostgreSQL serialization failures need bounded whole-transaction retries, not silent duplicate writes ([PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html)).
5. Aggregation reads **only the current accepted revision** of each non-deleted submission. A draft, stale revision, failed retry or fictional replay is never counted. Optional future draft state is private, revisioned separately and never counted. When artists change, require the client/server to clear or re-answer `artist_premium`; revalidate atomically. Mark ineligible `not_applicable` only after artist nomination is explicitly resolved to no artist; if artists remain unanswered, premium eligibility is unresolved, not an invented no.
6. Deletion/consent withdrawal and active edits must be authorized and auditable; define retention/legal hold and de-identification before enabling. A privacy request is not solved by deleting only the profile while leaving linkable answers, revisions, backups or published aggregates.

## 4. Catalog and answer contract

Introduce an immutable `catalogVersion` (for example `en66-2026-v1`, proposal) and stable `questionId` matching the current 29 IDs. Current strings are **not option IDs**. M15 must author a reviewed immutable versioned option manifest mapping each exact current label, budget band and explicit neutral option to an opaque stable code. IDs in examples below are **illustrative only**, not already approved. Never derive IDs from translated labels or array positions at runtime; never silently map unknown strings. Catalog endpoint exposes labels, kind, option IDs, requiredness, cardinality, exclusivity, length and condition. Catalog changes use a new immutable version and migration/mapping reviewed against historic data. The same option code cannot be reused for a changed meaning.

For all questions, absence means `unanswered`; explicit `skipped`, `not_applicable`, `declined`, `unsure`, `no_preference`, `none`, `uncertain_or_declined` and `selected` are distinct states. Keep an exact catalog `neutralCode` for e.g. “ไม่แน่ใจ” vs “ยังไม่แน่ใจ”, and do not turn them into option votes. `not_applicable` is server-derived from a resolved condition; clients cannot suppress a required answer by declaring it. `declined` is valid only if an offered option permits it. `none` is a meaningful explicit answer and can be reported as its own bucket; whether it enters a particular displayed denominator must be stated. `uncertain_or_declined` preserves the current ambiguous budget value. A state representing no substantive choice must not have selected options/text; selected answers require the appropriate typed payload. Missing option/artist entries are not inferred answers. Draft may have unanswered essentials; accepted revision requires all 18 essential questions and valid selected or explicitly offered neutral states. No current validation rule is weakened.

### All 29 mappings

`S` = one reviewed option ID; `M(n)` = up to n unique option IDs with exclusivity; `T(n)` = original editable text with current frontend limit; `R(3)` = up to three distinct ordered custom artist nominations; `B` = catalog band code, never a currency point estimate. Optional means skippable in current routing; not a claim that a neutral answer is missing. Scene is 1-based.

| ID | Scene | Representation | Requirement / special rule |
|---|---:|---|---|
| `period` | 1 | S | essential; timing, includes unsure |
| `days` | 1 | M(5) | essential; unsure exclusive |
| `venue` | 2 | S | essential; four private/outside venue choices plus unsure |
| `area` | 2 | S | essential; travel area, not a real venue address |
| `transport` | 2 | S | optional; travel mode |
| `transport_needs` | 2 | M(5) | essential; none additional exclusive |
| `theme` | 3 | T(120) | essential; explicit “ไม่เจาะจง” mapped to no-preference, editable free text |
| `dress` | 3 | S | essential; actual event dress preference, separate from avatar |
| `atmosphere` | 3 | S | optional |
| `food` | 4 | M(5) | essential |
| `drinks` | 4 | M(5) | essential; uncertain exclusive |
| `catering` | 4 | S | essential |
| `diet` | 4 | M(5) | essential; none/declined exclusive; “อื่น ๆ” is a fixed option, no separate text field currently |
| `zones` | 5 | M(6) | essential planning preferences, separate from fictional exploration visits |
| `facilities` | 5 | M(5) | optional; none additional exclusive |
| `genres` | 6 | M(3) | essential; no-preference exclusive |
| `performance` | 6 | S | essential; no concert is explicit none |
| `artists` | 6 | R(3) | optional; original custom names, unique after NFC/whitespace/case normalization; user-controlled order |
| `energy` | 7 | M(3) | optional planning preference; rest exclusive; not a replay interaction record |
| `partner` | 7 | S | optional fictional activity preference; never infer real romantic identity |
| `budget_comfort` | 8 | B | essential; same eight ordered bands as frontend; uncertain-or-declined is ambiguous |
| `budget_max` | 8 | B | essential; chosen ordinal cannot be below comfort unless either is ambiguous |
| `extras` | 8 | M(5) | optional; no extra payment/unsure exclusive |
| `priorities` | 8 | M(3) | optional, unordered selections (not a ranking) |
| `artist_premium` | 8 | S | optional, eligible only with ≥1 nominated artist; no added pricing rule; zero is explicit none |
| `closing` | 9 | M(3) | optional |
| `attendance` | 10 | S | essential intent only; not RSVP |
| `conditions` | 10 | M(3) | essential attendance decision factors |
| `suggestions` | 10 | T(300) | optional postgame only; untrusted free text |

Text limits currently use JS string `.length` (UTF-16 units); registration name uses trimmed Unicode code points max 80 and disallows selected controls. Server must document and test exact matching normalization/counting, Unicode controls, choice semantics, limits and input bounds rather than silently changing existing answers. `artists` uses comma-delimited UI but API submits ordered array; reject duplicates after the existing normalized case-insensitive comparison. Backend aggregate alias handling must not change original names.

## 5. Storage recommendation and ERD

| Approach | Advantages | Limits |
|---|---|---|
| All relational | FK and indexed choice counts; precise per-answer joins, ranks, historical versions | More rows and migrations; variable text and neutrality need deliberate modeling. |
| Single JSONB snapshot | Simple atomic revision writes; flexible schema evolution | Harder constraints, ranked aggregation and indexing; subtle skipped/null semantics; no per-option FK. |
| **Hybrid recommendation** | Immutable versioned revisions and relational question/option/selection/rank rows; JSON only for bounded versioned metadata and projector config | More tables; application + database checks needed for cross-row constraints, plus carefully versioned projection. |

~800 submissions × 29 answers is modest. Optimize correctness and privacy first; no premature materialized view or GIN index. Basic indexes: accepted `submission(eventId,currentRevisionNo)`/unique `(eventId,respondentId)`, answer `(catalogVersion,questionId,state,revisionId)`, option selection `(catalogVersion,questionId,optionId,answerId)`, ranked normalized candidate, and restricted audit by time/actor. Compare actual query plans; do not index raw names or suffix for general reporting. Aggregate only current accepted revision, and restrict catalog-version comparisons to compatible option mappings.

```mermaid
erDiagram
 EVENT ||--o{ RESPONDENT : contains
 RESPONDENT ||--o| PROFILE : has
 RESPONDENT ||--o| LUCKY_DRAW_CONSENT : controls
 RESPONDENT ||--o{ ACCESS_SESSION : authorizes
 RESPONDENT ||--o| SUBMISSION : owns_per_event
 SUBMISSION ||--o{ SURVEY_REVISION : revisions
 CATALOG_VERSION ||--o{ QUESTION_VERSION : contains
 QUESTION_VERSION ||--o{ OPTION_VERSION : defines
 SURVEY_REVISION ||--o{ ANSWER : snapshot
 ANSWER ||--o{ ANSWER_OPTION : selections
 OPTION_VERSION ||--o{ ANSWER_OPTION : references
 ANSWER ||--o{ RANKED_TEXT : ordered_nominations
 RESPONDENT ||--o| AVATAR_PREFERENCE : optional_future
```

`SUBMISSION` is unique per `(eventId, respondentId)`; ensure the respondent belongs to the event using a composite FK or event-scoped parent. The diagram suppresses the event relation for readable display; no cross-event ownership is allowed. `idempotency` records are scoped to principal+route+key; `audit` stores actor, action, entity, time, outcome and request ID but not request bodies, tokens, suffixes, free text or budget values. Organizer roles are event-scoped; one event's access must not leak another's. `AvatarPreference` is deliberately absent from initial deployment.

### Draft Prisma model (review artifact, not an active schema)

The following expresses key tables. It is a **draft requiring `prisma validate` against a chosen version**, migration review and extra PostgreSQL CHECK/partial-index/permission SQL before implementation. It does not by itself enforce all business rules, row-level access or cross-table constraints. No file is generated from this block.

```prisma
// Proposed PostgreSQL / Prisma; no installed Prisma version or datasource URL is selected.
enum AnswerState {
  SELECTED
  SKIPPED
  NOT_APPLICABLE
  DECLINED
  UNSURE
  NO_PREFERENCE
  NONE
  UNCERTAIN_OR_DECLINED
}
enum RevisionStatus {
  ACCEPTED
  SUPERSEDED
}
model Event {
  id          String       @id @default(uuid()) @db.Uuid
  code        String       @unique
  respondents Respondent[]
  submissions Submission[]
}
model Respondent {
  id          String         @id @default(uuid()) @db.Uuid
  eventId     String         @db.Uuid
  createdAt   DateTime       @default(now())
  deletedAt   DateTime?
  event       Event          @relation(fields: [eventId], references: [id], onDelete: Restrict)
  profile     Profile?
  luckyDraw   LuckyDrawConsent?
  sessions    AccessSession[]
  submissions Submission[]
  @@unique([id, eventId])
}
model Profile {
  respondentId String     @id @db.Uuid
  displayName  String     @db.VarChar(320) // enforce 80 code points in service
  majorId      String     @db.VarChar(40)  // FK to reviewed major catalog in migration
  respondent   Respondent @relation(fields: [respondentId], references: [id], onDelete: Cascade)
}
model LuckyDrawConsent {
  respondentId   String     @id @db.Uuid
  consentVersion String     @db.VarChar(40)
  consentedAt    DateTime
  withdrawnAt    DateTime?
  suffixCipher   Bytes?     // envelope-encrypted ASCII digits, never plaintext or hash
  keyVersion     String?    @db.VarChar(64)
  respondent     Respondent @relation(fields: [respondentId], references: [id], onDelete: Cascade)
}
model AccessSession {
  id           String     @id @default(uuid()) @db.Uuid
  respondentId String     @db.Uuid
  tokenDigest  Bytes      @unique // keyed digest of high-entropy bearer, not suffix
  expiresAt    DateTime
  revokedAt    DateTime?
  respondent   Respondent @relation(fields: [respondentId], references: [id], onDelete: Cascade)
  @@index([respondentId, expiresAt])
}
model CatalogVersion {
  id        String            @id @db.VarChar(40)
  publishedAt DateTime?
  questions QuestionVersion[]
  revisions SurveyRevision[]
}
model QuestionVersion {
  catalogId  String        @db.VarChar(40)
  questionId String        @db.VarChar(40)
  kind       String        @db.VarChar(20)
  metadata   Json          // bounded, versioned validation and Thai display definition
  catalog    CatalogVersion @relation(fields: [catalogId], references: [id], onDelete: Restrict)
  options    OptionVersion[]
  answers    Answer[]
  @@id([catalogId, questionId])
}
model OptionVersion {
  catalogId  String @db.VarChar(40)
  questionId String @db.VarChar(40)
  optionId   String @db.VarChar(60)
  label      String
  ordinal    Int
  question   QuestionVersion @relation(fields: [catalogId, questionId], references: [catalogId, questionId], onDelete: Restrict)
  selections AnswerOption[]
  @@id([catalogId, questionId, optionId])
  @@unique([catalogId, questionId, ordinal])
}
model Submission {
  id                String   @id @default(uuid()) @db.Uuid
  eventId           String   @db.Uuid
  respondentId      String   @db.Uuid
  currentRevisionNo Int?     // null before acceptance; checked transactionally
  createdAt         DateTime @default(now())
  deletedAt         DateTime?
  event             Event @relation(fields: [eventId], references: [id], onDelete: Restrict)
  respondent        Respondent @relation(fields: [respondentId, eventId], references: [id, eventId], onDelete: Restrict)
  revisions         SurveyRevision[]
  @@unique([eventId, respondentId])
  @@index([eventId, currentRevisionNo])
}
model SurveyRevision {
  id           String @id @default(uuid()) @db.Uuid
  submissionId String @db.Uuid
  revisionNo   Int
  catalogId    String @db.VarChar(40)
  status       RevisionStatus
  acceptedAt   DateTime @default(now())
  submission   Submission @relation(fields: [submissionId], references: [id], onDelete: Cascade)
  catalog      CatalogVersion @relation(fields: [catalogId], references: [id], onDelete: Restrict)
  answers      Answer[]
  @@unique([submissionId, revisionNo])
  @@unique([id, catalogId])
}
model Answer {
  id          String @id @default(uuid()) @db.Uuid
  revisionId  String @db.Uuid
  catalogId   String @db.VarChar(40)
  questionId  String @db.VarChar(40)
  state       AnswerState
  neutralCode String? @db.VarChar(60) // reviewed code when state is neutral
  textValue   String? // theme/suggestions only; access-restricted, bounded by service
  revision    SurveyRevision @relation(fields: [revisionId, catalogId], references: [id, catalogId], onDelete: Cascade)
  question    QuestionVersion @relation(fields: [catalogId, questionId], references: [catalogId, questionId], onDelete: Restrict)
  selections  AnswerOption[]
  ranked      RankedText[]
  @@unique([revisionId, questionId])
  @@unique([id, catalogId, questionId])
  @@index([catalogId, questionId, state, revisionId])
}
model AnswerOption {
  answerId   String @db.Uuid
  catalogId  String @db.VarChar(40)
  questionId String @db.VarChar(40)
  optionId   String @db.VarChar(60)
  answer     Answer @relation(fields: [answerId, catalogId, questionId], references: [id, catalogId, questionId], onDelete: Cascade)
  option     OptionVersion @relation(fields: [catalogId, questionId, optionId], references: [catalogId, questionId, optionId], onDelete: Restrict)
  @@id([answerId, optionId])
  @@index([catalogId, questionId, optionId, answerId])
}
model RankedText {
  answerId     String @db.Uuid
  rank         Int
  originalText String
  normalized   String // restricted canonicalization candidate, not automatically public
  answer       Answer @relation(fields: [answerId], references: [id], onDelete: Cascade)
  @@id([answerId, rank])
  @@unique([answerId, normalized])
  @@index([normalized])
}
```

`currentRevisionNo` must reference an existing revision for that submission, enforced with an appropriate deferred/composite FK or other reviewed SQL strategy; status transitions and pointer update must be atomic. The Prisma block omits invitation issuance, major catalog, per-event organizer grants, idempotency records, moderation aliases and audit models; their required fields/constraints are specified here and must be added to the actual M15 schema before use. Raw SQL migrations may be needed for state/value CHECK constraints, rank bounds, safe unique partial indexes, immutable-catalog enforcement and restricted database grants. Validate `@@unique` and overlapping composite relation support with the chosen Prisma version; this is not proof the block compiles. `idempotency`: unique `(principalId, route, keyDigest)`, canonical body hash, result reference/status, created/expires; atomic with write. `invitation`: event ID, random code digest, issued/used/revoked/expiry, one-to-one respondent redemption; no contact list in survey schema. `organizer_grant`: unique `(eventId, organizerPrincipal, role)`; `audit`: non-sensitive action and outcome. `major`: approved ID/label/order, active/versioned; Profile's `majorId` must reference it. Deletion: after policy approval, profile, consent, sessions and optionally avatar cascade/purge; survey revisions/selections/ranked rows cascade only under the approved deletion workflow and aggregate recomputation; audit retained only as approved minimal non-identifying event. Database backup retention and deletion propagation require an explicit policy. Never expose or log encrypted suffix, plaintext suffix, token, idempotency secret, unreviewed free text or private budgets to general organizer or public endpoints.

## 6. API surface (proposal)

All requests use HTTPS and `/api/v1`, structured JSON, `application/problem+json` errors with request ID and no personal value echo. Require finite body sizes, content type, strict types, catalog validation, timeout and rate limits. `401` unauthenticated, `403` unauthorized, `404` unknown/not-owned resource (avoid enumeration), `409` key/payload conflict or existing logical submission, `412` ETag mismatch, `422` validation with question ID + stable error code, `429` rate limit with retry guidance, `503` transient failure. Do not retry validation/auth errors automatically; retry network/503 with same idempotency key and bounded backoff. Authenticated write requests need CSRF defense for cookie-based sessions, same-origin checks, secure cookie and origin validation; bearer-only clients need equivalent token protection. TLS, HSTS, CSP, cache and proxy settings depend on the final deployment; retain the existing QA-route gate and deny direct static-host bypass.

| Method/path | Authorization | Request / response and guard |
|---|---|---|
| `GET /catalogs/current` | public | Immutable version, questions/options, labels, limits and conditions; do not expose organizer content. Cache only public versioned catalog. |
| `POST /respondents` | valid event invitation + explicit consent (proposed) | `{eventCode, invitationCode, profile:{displayName,majorId}, luckyDraw:{consent:false}}`; returns opaque respondent reference, capability via protected channel, 201. Rate-limit, idempotency and bootstrap retry security required; do not log body. No draw or attendance registration implied. |
| `PUT /respondents/me/lucky-draw` | own scoped session + separate consent | `{consent:true, consentVersion, suffix:"0012"}` or `{consent:false}`; four ASCII digits as string when consent true. Encrypt at rest, deletion/withdrawal policy applies. 204; never echo suffix to general APIs. Only implement after consent/data-retention approval. |
| `POST /submissions` | own respondent session, Idempotency-Key | full `{catalogVersion,answers:[...]}`; 201 `{submissionId,revision:1,etag}`; unique respondent/event; 409 if already exists. |
| `GET /submissions/me` | own session | current full own revision with `ETag`; sensitive, `Cache-Control: no-store`; no suffix. Required for recovery only if policy approves. |
| `PUT /submissions/{id}` | own session, `If-Match`, Idempotency-Key | complete validated replacement; 200 new revision + ETag, 412 if stale. Omitted optional IDs mean unanswered, not implicit deletion without full-snapshot warning. |
| `GET /organizer/aggregates?catalogVersion=...` | event-scoped aggregate-viewer | approved aggregate response below; no name, suffix, individual raw answers or unrestricted free text; access audited. |
| `GET /public/popularity?questionId=theme|artists` | public, fixed pre-approved publication | `source:"respondents"`, catalog/version, timestamp, respondents/denominator only if privacy policy permits; fixed, cached, suppression rules; no individual data or arbitrary filters. No published data => explicit `unavailable` or labelled `sample`, never fabricated respondents. |
| `GET /organizer/lucky-draw/eligible` | separate draw-admin role, extra approval | minimum authorized eligible list, short-lived/no-store, audit; actual draw mechanism, suffix display/export and recipient verification are explicitly unapproved. No general organizer role access. |
| `POST /organizer/exports` | explicit export-admin role, approved fields | future request for minimal aggregate export only; audit/TTL, no bulk raw identity or suffix by default. May remain disabled. |

Organizer authentication, invitation issuance, key rotation, data subject deletion/withdrawal and privileged audit endpoints need separate reviewed specs; no endpoint is implemented. Admins must not rely on front-end hidden buttons. Separate organizer roles: aggregate viewer (suppressed counts), moderator (restricted pending text/aliases), consent/registrar (profile only), draw admin (separately authorized consented data), and system operator (infrastructure; no default survey plaintext). Role combinations and break-glass access require explicit approval. Recheck permissions for every request and event; audit privileged access without storing raw personal values.

### Synthetic request / response (illustrative IDs only)

Assume a reviewed manifest maps `after_exams`, `saturday`, `hotel`, `inner_bangkok`, `parking`, `smart_casual`, `thai_food`, `water`, `buffet`, `photobooth`, `pop`, `cover_band`, `band_500`, `band_700`, `likely`, `date`, `public_transit`, `cozy`, `quiet_seat`, `dance`, `old_friend`, `no_extra`, `food_priority`, `under_300`, `group_photo` to the corresponding current labels. This example illustrates a **full accepted 29-ID snapshot**, not an existing API. JSON objects show a separate profile write; no suffix or profile fields enter survey payload or exports.

```json
{
  "catalogVersion":"en66-2026-v1",
  "answers":[
    {"questionId":"period","state":"selected","optionIds":["after_exams"]},
    {"questionId":"days","state":"selected","optionIds":["saturday"]},
    {"questionId":"venue","state":"selected","optionIds":["hotel"]},
    {"questionId":"area","state":"selected","optionIds":["inner_bangkok"]},
    {"questionId":"transport","state":"selected","optionIds":["public_transit"]},
    {"questionId":"transport_needs","state":"selected","optionIds":["parking"]},
    {"questionId":"theme","state":"selected","text":"คืนดาว"},
    {"questionId":"dress","state":"selected","optionIds":["smart_casual"]},
    {"questionId":"atmosphere","state":"selected","optionIds":["cozy"]},
    {"questionId":"food","state":"selected","optionIds":["thai_food"]},
    {"questionId":"drinks","state":"selected","optionIds":["water"]},
    {"questionId":"catering","state":"selected","optionIds":["buffet"]},
    {"questionId":"diet","state":"declined","neutralCode":"not_comfortable"},
    {"questionId":"zones","state":"selected","optionIds":["photobooth"]},
    {"questionId":"facilities","state":"selected","optionIds":["quiet_seat"]},
    {"questionId":"genres","state":"selected","optionIds":["pop"]},
    {"questionId":"performance","state":"selected","optionIds":["cover_band"]},
    {"questionId":"artists","state":"selected","rankedText":["ศิลปินตัวอย่าง A","ศิลปินตัวอย่าง B"]},
    {"questionId":"energy","state":"selected","optionIds":["dance"]},
    {"questionId":"partner","state":"selected","optionIds":["old_friend"]},
    {"questionId":"budget_comfort","state":"selected","optionIds":["band_500"]},
    {"questionId":"budget_max","state":"selected","optionIds":["band_700"]},
    {"questionId":"extras","state":"none","neutralCode":"no_extra"},
    {"questionId":"priorities","state":"selected","optionIds":["food_priority"]},
    {"questionId":"artist_premium","state":"selected","optionIds":["under_300"]},
    {"questionId":"closing","state":"selected","optionIds":["group_photo"]},
    {"questionId":"attendance","state":"selected","optionIds":["likely"]},
    {"questionId":"conditions","state":"selected","optionIds":["date"]},
    {"questionId":"suggestions","state":"skipped"}
  ]
}
```

Example 201: `{ "submissionId":"00000000-0000-4000-8000-000000000001", "revision":1, "etag":"\"rev-1\"" }`. An authorized edit sends the **whole** snapshot with `If-Match: "rev-1"` and a fresh idempotency key: for example set artists to `{questionId:"artists",state:"skipped"}` and premium to `{questionId:"artist_premium",state:"not_applicable"}`; all other answers unchanged. Server validates and returns revision 2 / `"rev-2"`; old revision is not counted. It must reject an old premium retained with skipped artists. The original response and revision semantics remain available to the respondent only under the approved retention/access policy. Example registration `{profile:{displayName:"ตัวอย่าง",majorId:"comp_eng"},luckyDraw:{consent:true,suffix:"0012"}}` is shown only to demonstrate string handling; it must travel through the separate authorized profile/draw boundary, not be embedded into this survey request or logs. `comp_eng` is illustrative and unapproved.

## 7. Aggregation and popularity

Define denominator in every response. Query one current accepted revision per non-deleted respondent/event (never all revisions). For question `q`, `eligible_q` counts submissions where eligibility is resolved true; `answered_q` counts substantive selected responses plus explicitly classified none/no-preference if included in the named metric; `selected_q` counts respondents with ≥1 actual selected option. Publish state counts separately subject to privacy. Single-choice option `% = distinct respondents selecting option / defined denominator × 100`; for substantive-choice share use `selected_q`, for participation use `eligible_q`. Multi-select option `% = distinct respondents selecting option / selected_q × 100`; total may exceed 100% because one respondent can select multiple options. Also provide selection-share `% = count / sum(all option counts)` only when named explicitly, not mislabeled respondent share. Empty denominator => `null`, not zero or NaN. State/none/declined/unsure/skipped/not-applicable must never be counted as substantive option selections. The spec must expose numerator, denominator basis and total; do not include raw respondent IDs in response.

Example, synthetic: 4 eligible, one skipped, one explicitly none, two selected; A selects food+drink and B selects food. Selected denominator 2: food 2/2=100%, drink 1/2=50%; 150% total is valid. Of eligible, skipped=1/4, none=1/4, selected=2/4. A separate all-eligible display may use food 2/4=50%, drink 1/4=25%, but must name that denominator. Major breakdowns and budget distributions are sensitive; organizer-only and suppressed when subgroup rules trigger. `attendance` distribution must state intent, never actual attendance.

Ranked artists: retain original ordered names; first compute normalized candidate (trim/collapse spaces, NFC and locale-aware case handling tested against frontend), with alias suggestions kept in a restricted moderation queue. Do not silently merge names, transliterate or overwrite originals. A versioned, auditable approved alias maps candidate to a canonical public label; collisions/ambiguous aliases stay distinct until review. Recommended transparent ranking: **distinct nominators** descending, then #1 votes descending, then approved stable ID as deterministic tie-break; each respondent counts once per candidate. Return rank distribution `{rank1,rank2,rank3}`, not an opaque weighted score; weighted ranking requires approval. Synthetic: current responses A:[X,Y], B:[Y,X], C:[Y] give Y 3 nominators, rank1=2/rank2=1; X 2, rank1=1/rank2=1. An edited response replaces its former revision in that result; no ranking uses demo data as respondents.

Themes/suggestions and artist strings can contain personal, abusive or identifying material. Do not publish raw free text, unique “other” content or free-text word clouds by default. `diet` current “อื่น ๆ” is a fixed category, not a collected other text; future custom other fields need separate approval. Moderator approval, normalization provenance, retention, takedown and redaction are required before any label is public. Organizer free-text access needs restricted role; returned data may itself identify people.

Public popularity must use fixed pre-approved event-wide lists, no major or other arbitrary filtering, threshold **candidate proposal** `k=10` distinct respondents and complementary suppression (including denominators, totals, small neighboring groups and subtraction attacks). `k=10` alone does not prevent reconstruction through overlapping queries, releases over time, known users or external auxiliary data; use versioned batch publication, minimum cohort, stable query budget/rate limits, delayed updates and suppression review, and disable public results until a documented disclosure-risk test and product/privacy approval. Avoid pretending this provides differential privacy. Respond with `source:"sample"` and no counts for local fixture or `source:"respondents"` only for approved data. Example aggregate shape:

```json
{"catalogVersion":"en66-2026-v1","questionId":"artists","source":"respondents","generatedAt":"2027-01-01T00:00:00Z","denominator":{"basis":"distinct_nominators","respondents":40},"items":[{"label":"ศิลปินตัวอย่าง A","respondentCount":14}]}
```

All numbers above are synthetic schema examples, not real peer results; rank breakdown is deliberately omitted from this public shape because small rank cells could disclose people. This example is publishable only after a full complementary-suppression and differencing review, not merely because its displayed count exceeds k. If a threshold/suppression check fails, return `unavailable` without counts, and avoid exposing an exact denominator that reveals the suppressed count.

## 8. Adapter and operational controls

A small future client adapter at the registration/review/postgame boundary should map `PlayerSession.registration` and `DreamState.planning` into separately authorized profile and versioned submission DTOs using a reviewed option mapping. It preserves `[]`, missing keys, original text, order and conditional state; no DreamGame or visual rewrite is necessary. Fetch catalog/approved aggregate separately; if offline or unavailable show local sample as sample. Submit only after explicit confirmation; no silent background write from fictional interactions. Revisions are explicit in the preference editor, with current server revision and conflict feedback. Do not add localStorage for offline queues without separate approval; unsent answers can be lost on refresh. Existing local PNG export allowlist remains independent of response DTO, profile, suffix and budget data.

Proposed security/operations: server validation of all catalog IDs/types/exclusivity/length and both budgets; least-privilege DB users and event-scoped organizer authorization; distinct encryption key and role for suffix with rotation; rate limits for invitation attempts and writes; no PII in access logs, errors, traces or metrics; request IDs without payload; capped connections, timeouts, parameterized queries; dependency and secret scanning; production secrets in managed secret storage, not repo; TLS and host-specific CSP, HSTS, CSRF, cache and reverse-proxy checks. No unrestricted PII debug route. Backups encrypted, access restricted, restore-tested on isolated infrastructure; retention, purge, RPO/RTO and incidents need decisions. Draw consent withdrawal clears encrypted suffix per approved policy; if backups retain data, disclose and document expiry/access restrictions rather than promising immediate erasure from all media. Legal/privacy review is required; this design does not claim compliance.

## 9. Decisions and incremental implementation

| Decision | Recommended default, still unapproved | Alternatives / consequence | Blocks production implementation? |
|---|---|---|---|
| Respondent identity and issuance | Individual one-time invitation + random capability | Anonymous reduces friction but cannot prevent duplicates; verified identity increases burden and personal data | **Yes**, blocks identity, duplicate claims and production writes. |
| Participation, consent and Lucky Draw | Explicit separate profile and optional draw consent; no suffix collection until approved | No draw, or different verification; document purpose/access/withdrawal | **Yes** for collection and draw; independent catalog/validator work can proceed with synthetic data. |
| Submission timing/drafts/recovery | Explicit reviewed submit, no persistent draft by default; assisted reissue only after approved verification | Server draft or browser persistence improves recovery but increases retention/consent requirements | **Yes** for persistence and recovery behavior. |
| Duplicate/revision/idempotency policy | One current submission per issued respondent; immutable revisions; ETag + scoped request key | Anonymous multiple submissions or organizer dedup; neither guarantees one real person | **Yes** for accepted writes and counting; TTL/bootstrap replay mechanism also required. |
| Retention, deletion and backup | Minimum purpose-specific periods and deletion propagation, set by organizer/privacy review | Longer archival period increases exposure; backups and revisions need explicit schedules | **Yes** for production storage and recovery. |
| Organizer roles, authentication and exports | Separate least-privilege aggregate, moderator, profile and draw roles; MFA-capable organizer auth | Shared admin login or unrestricted exports increases risk | **Yes** for organizer endpoints and PII access. |
| Public aggregation/privacy | Fixed reviewed aggregate batches; candidate k=10 with complementary suppression and differencing defenses | No public counts (safest); approval of thresholds does not guarantee anonymity | **Yes** for public popularity publication, not offline contract tests. |
| Free-text moderation and artist aliases | Private queue, preserve originals; publish only approved canonical labels | Automated merge/publishing risks identification and wrong artist; no publication is viable | **Yes** for public text/rankings. |
| Projector avatar | Disabled until separate opt-in, asset-version, moderation and withdrawal rules | Keep client-only | Blocks **projector persistence**, not core catalog design. |
| Hosting, backup RPO/RTO and deployment controls | Managed Postgres + Next server; private DB, tested restore, host-specific CSP/QA gate | Other approved host; costs, traffic, operational ownership unknown | **Yes** before deployment. |
| Option IDs and catalog version | Review and freeze exact immutable mapping for all current labels and neutral states | Renaming or deriving IDs from labels corrupts historic interpretation | **Yes** before durable answer writes. |

**M15 proposal:** (1) approved catalog/option manifest and pure DTO/validator + migration proposal/tests; (2) isolated disposable Postgres + constraints/revision/idempotency integration, no real data; (3) approved identity/consent and profile/draw boundary; (4) authenticated review/submit/revise adapter; (5) aggregate contracts and privacy tests. Each step requires relevant approval; no production provision or persistent migration is authorized here. Catalog/validator fixtures, mapping checks and review can proceed independently of identity decisions in a future explicitly authorized implementation task.

**M16:** event-scoped organizer auth/roles, approved dashboard and moderation, suppressed aggregate views, audited minimal exports; no unrestricted raw personal data. **M17:** synthetic staging rehearsal, privacy and security review, backup/restore and operational runbooks, physical-device pilot with consent, production approval, deployment and post-deploy monitoring. Acceptance depends on actual human and operational evidence, not screenshots or test counts alone.

Future RED → GREEN → REFACTOR: catalog parity and 29 stable IDs; every neutral state and exclusivity; all limits, duplicate Unicode rankings and artist invalidation; two concurrent inserts and lost-response idempotency; two competing ETags and serialization retries; isolated disposable database schema/constraints/rollback and upgrade tests; ownership and each organizer role across events; draw consent withdrawal and non-disclosure; current-revision-only aggregation and zero denominators, multi-select percentages and suppression/differencing; export privacy; replay and photo isolation; network interruption and an actual browser `/start` to submit/revise after approval. Use synthetic fixtures, isolated test databases and no access to real respondent data.

**M15 readiness:** design is ready for review and independent catalog/validator planning. **Not ready for persistent backend implementation or deployment** until the blocking decisions above are approved and the draft schema/API have been validated in the chosen stack. M13.6 browser evidence is frontend-only; no migration, constraints, endpoint, role, concurrency property or security control in this document has been executed or verified.

## Appendix A — executable-shape examples and aggregate query sketches

For clarity, the revised `PUT` body is the **full 29-answer JSON object above**, modified as follows (illustrative JavaScript constructing the exact replacement body, not an API patch operation):

```js
const revised = structuredClone(originalSubmissionBody);
revised.answers = revised.answers.map((answer) => {
  if (answer.questionId === "artists") return { questionId: "artists", state: "skipped" };
  if (answer.questionId === "artist_premium") return { questionId: "artist_premium", state: "not_applicable" };
  return answer;
});
// PUT /api/v1/submissions/{submissionId}
// If-Match: "rev-1"; Idempotency-Key: <fresh random key>
// Body: JSON.stringify(revised); the original submission body is not mutated.
```

Illustrative SQL for a fixed multi-select question, **not run or a migration**. Table/column names reflect the Prisma draft; restrict by approved event, catalog and selected state, and query only current accepted revisions. A zero denominator must produce null, and public suppression must be applied separately before release.

```sql
WITH current_revisions AS (
  SELECT r.id
  FROM "Submission" s
  JOIN "SurveyRevision" r ON r."submissionId" = s.id
    AND r."revisionNo" = s."currentRevisionNo"
  WHERE s."eventId" = $1 AND s."deletedAt" IS NULL
    AND r.status = 'ACCEPTED' AND r."catalogId" = $2
), selected_answers AS (
  SELECT a.id FROM "Answer" a
  JOIN current_revisions cr ON cr.id = a."revisionId"
  WHERE a."questionId" = $3 AND a.state = 'SELECTED'
), counts AS (
  SELECT ao."optionId", count(DISTINCT ao."answerId") AS respondents
  FROM "AnswerOption" ao JOIN selected_answers a ON a.id = ao."answerId"
  GROUP BY ao."optionId"
)
SELECT c."optionId", c.respondents, d.n AS denominator,
       100.0 * c.respondents / NULLIF(d.n, 0) AS respondent_percent
FROM counts c CROSS JOIN (SELECT count(*) AS n FROM selected_answers) d;
```

For ranked artists, join the same `current_revisions` → `Answer` (`questionId='artists'`, `state='SELECTED'`) → `RankedText`, then to a **reviewed, versioned alias mapping**. Group by approved canonical ID and compute `COUNT(DISTINCT answerId)` and `COUNT(DISTINCT answerId) FILTER (WHERE rank=1/2/3)`; order by total nominators, first-rank count, then stable canonical ID. Do not group arbitrary raw text into a publicly visible label or interpret unknown aliases as reviewed. A selected answer with no child values is invalid, so the selected-answer denominator is protected by transaction-time validation. This sketch returns no rows when there are no selections; the service must join against the eligible option catalog to represent zero-count options and return a null percentage when the denominator is zero, subject to suppression. User-facing popular theme and artist lists require the separate public-release rules above.

## Appendix B — supporting persistence inventory

These are additional **proposed** tables required before treating the draft Prisma block as a deployable schema. All UUIDs are random identifiers, timestamps UTC, and labels/roles are scoped to an event or immutable catalog as indicated.

| Table | Proposed fields and keys | Indexes, lifetime and deletion |
|---|---|---|
| `MajorCatalog` | `majorId varchar(40)` PK, `label text`, `displayOrder int` unique, `active boolean`, `catalogVersion varchar(40)`; immutable reviewed IDs | Profile `majorId` FK restrict; preserve historical mapping; no automatic major merge. |
| `Invitation` | `id uuid` PK, `eventId uuid` FK, `codeDigest bytes` unique, `digestKeyVersion varchar(40)`, `expiresAt timestamptz`, `redeemedAt timestamptz?`, `revokedAt timestamptz?`, `respondentId uuid?` unique | Index `(eventId,expiresAt)`; atomic conditional redemption; no plaintext code. Purge digest per approved retention; deletion must not silently free a used code for reuse. |
| `WriteIdempotency` | `id uuid` PK, `principalScope varchar(120)`, `route varchar(160)`, `keyDigest bytes`, `requestHash bytes`, `statusCode int`, `resultRef uuid?`, `createdAt/ expiresAt timestamptz`; optionally `encryptedBootstrapResponse bytes?` | Unique `(principalScope,route,keyDigest)`; index expiry. Must commit with mutation; expiry and the special first-token encrypted response must be approved, bounded and security-reviewed. Never persist a raw bearer. |
| `OrganizerPrincipal` / `OrganizerGrant` | principal is an approved external identity reference, not a shared credential; grant `eventId uuid`, `principalId uuid`, `role varchar(40)`, `grantedAt`, `revokedAt?` | Unique active grant per `(eventId,principalId,role)` via reviewed partial index; event and principal FK restrict; revoke instead of relying on UI. |
| `RestrictedAudit` | `id uuid`, `eventId uuid`, `actorType`, `actorId?`, `action`, `targetType`, `targetId?`, `requestId`, `outcome`, `createdAt` | Index `(eventId,createdAt)` and actor/time; no request body or sensitive values; pseudonymous identifiers can still identify, so restrict and retain only as approved. |
| `ArtistAlias` / moderation | versioned `canonicalId uuid`, `approvedLabel`, `normalizedCandidate`, reviewer, status, timestamps and mapping version; FK to a restricted submission/text queue | Unique normalized candidate *within mapping version* only where approval is unambiguous. Never overwrite original ranked text; reverse/withdraw approval and recompute aggregates. |
| `AvatarPreference` (future, disabled) | `respondentId uuid` PK/FK, `assetVersion`, `fur`, `outfit`, `expression`, `accessory`, `consentVersion`, `updatedAt` | Fixed allowed enum IDs only; delete on consent withdrawal according to approved retention. No binary upload, no default projector publication. |
| `SurveyDraft` (alternative only) | `id uuid`, `respondentId/eventId` scoped FK, `catalogId`, encrypted or access-controlled versioned payload, `revision int`, `expiresAt` | Proposed only if persistence/recovery approved; one active draft per owner/event, conditional update on revision and bounded TTL; never aggregate; purge on deletion/expiry. No draft table in initial recommendation. |

Fixed-window eligible counts and state counts should be computed from the same transactionally consistent snapshot as option counts. The synthetic SQL is a query sketch; production PostgreSQL migration, grants, query plans, access control and suppression need isolated verification. Indexes containing normalized free-text artist candidates can remain sensitive and must use the same restricted role and retention as their source.

## M13.7B implementation reconciliation

The active implementation now has 26 question IDs, including 25 on the main path and `suggestions` in postgame; `artist_premium` is conditional. Treat the earlier 29-row table and 29-answer synthetic request as historical catalog documentation, not an active schema or submission example. `diet`, `facilities`, and `atmosphere` are retired; exclude them from active catalog endpoints and aggregates instead of emitting unanswered records. Active `food` is Thai/international/Chinese/dessert/snack; never remap historical vegetarian selections to Chinese. Active uncertainty choices are removed; budget `decline` is explicit refusal, whereas historical `unsure` remains ambiguous. Maintain immutable catalog versions and compatible option IDs, preserve historical responses without counting them in the active version, and do not finalize option mappings or run a migration until this revised flow and product decisions are approved. Retired dietary questions cannot be used to claim active allergen or dietary counts.
