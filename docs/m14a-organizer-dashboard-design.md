# EN66 — M14A Organizer Dashboard UX Concept

> **Superseded catalog baseline (M13.7B):** The prior 29-question analysis below is historical and must not be implemented as the active catalog. `diet`, `facilities`, and `atmosphere` are retired, leaving 26 active IDs. Active uncertainty choices and vegetarian cuisine are removed; Chinese cuisine is a distinct new option, and existing dessert/snack choices remain. Legacy values require version-aware handling and must not be silently converted or counted as active responses. A new catalog version and approved option IDs are required; no migration or backend implementation is authorized. See [M13.7B revision](m13-7-gameplay-revision.md).

**Status:** Design-Only Concept (No application source code, database schema, or backend endpoints modified)\
**Authoring Scope:** UX architecture, visual hierarchy, information design, privacy guardrails, desktop + mobile wireframes, and data-need handoff to Codex (M14 backend architecture)\
**Visual Wireframes Artifact:** `en66-m14a-dashboard-wireframes.png` (stored outside the repository in the Antigravity artifacts directory; all figures shown are explicitly labeled **synthetic placeholder data** — never real survey results)

---

## 1. Purpose, Audience & Design Principles

### 1.1 Primary Purpose
The EN66 Organizer Dashboard is an **event-planning decision console** for the EN66 reunion committee (estimated cohort: ~501–800 alumni across 11 approved majors). Its purpose is to turn anonymous/aggregated player preferences collected during the 10-scene reunion story into **clear, defensible event-planning decisions** (date, venue, catering, budget, stage, and logistics).

### 1.2 Core Design Principles
1. **Actionable Event Planning First — Never Fictional Gameplay:**\
   All primary KPIs, charts, and tables reflect **canonical planning survey responses** (29 questions). Fictional game mechanics — personality archetypes, endings, NPC relationship points, Photobooth captures, and exploratory zone clicks — must **never** be mixed into planning metrics. If engagement telemetry (e.g., completion funnel, drop-off by scene) is later requested, it must live in a separate, clearly labeled **Non-Planning Telemetry** drawer.
2. **Cleaner Analytical Visual Hierarchy with Subtle EN66 Brand Continuity:**\
   Unlike the dark, illustrated game canvas (`#211c3a` night-sky surfaces and painted scenes), the organizer dashboard uses a **crisp light analytical surface** (`#F7F6FB` canvas, `#FFFFFF` cards, `#E5E0F0` borders) paired with EN66's deep plum navigation rail (`#211c3a`), muted violet data series (`#4F4478` / `#8272B3`), and warm gold highlights (`#C9963A` / `#F4CA83`) using `Sarabun / IBM Plex Sans Thai / Noto Sans Thai` with `tabular-nums`.
3. **Honest Denominators & Explicit Non-Response States:**\
   Every chart must display its exact base denominator (`N`) and separate non-substantive states cleanly — never imputing skipped, unanswered, uncertain, or declined answers as `0`, `฿0`, or "No":
   - `selected` (substantive option votes)
   - `skipped` (explicitly skipped optional question — empty array `[]`)
   - `unanswered` (session has not reached or did not record the question — missing key)
   - `no-preference` (`ไม่เจาะจง`)
   - `uncertain` (`ยังไม่แน่ใจ` / `ไม่แน่ใจ`)
   - `declined` (`ไม่สะดวกตอบ`)
   - `uncertain-or-declined` (budget `unsure` band)
   - `none` (`ไม่มี`, `ไม่มีเพิ่มเติม`, `ไม่ต้องการจ่ายเพิ่ม`, `ไม่มีคอนเสิร์ต`)
   - `not-applicable` (`artist_premium` when the respondent did not nominate any artist in `artists`)
4. **Privacy by Construction:**\
   - **Zero PII in General Analytics:** No individual respondent rows, names, nicknames, 4-digit student ID suffixes, contact details, or per-person budget answers appear anywhere in the general organizer views.
   - **Small-Cell Suppression (`n < 5`):** Any cross-filtered segment or major cell with fewer than 5 respondents (`n < 5`) is masked (`< 5 · suppressed`) to prevent re-identification.
   - **Strict Isolation of Lucky Draw Administration:** Lucky Draw eligibility, masked verification lookup, and audited draw export live in a **separate RBAC-restricted view** with step-up authentication, isolated from planning answers and budget data.
5. **Desktop-First Analysis + Mobile Quick Review:**\
   Organizers run committee reviews on desktop (`1440×900`) with full cross-filtering and side-by-side comparisons, while mobile (`390×844`) provides a fast read-only pulse check of headline numbers without exposing sensitive admin controls.

---

## 2. Information Architecture & Navigation

The desktop shell uses a persistent left navigation rail (`220px`, deep plum `#211c3a`) paired with a sticky top filter bar and a 12-column analytical canvas.

| # | Section | Primary Planning Decisions Supported | Canonical Questions Covered | Access Tier |
|---|---|---|---|---|
| **1** | **Overview & Attendance Pulse** | Headcount projection, cohort reach across 11 majors, top attendance blockers, headline comfort budget | `attendance`, `conditions`, `major` (registration), aggregate completion summary | General Organizer (Aggregated) |
| **2** | **Schedule & Logistics** | Lock reunion period & day-of-week, select venue type & Bangkok area, plan shuttle/parking & accessibility | `period`, `days`, `venue`, `area`, `transport`, `transport_needs` | General Organizer (Aggregated) |
| **3** | **Vibe, Food & Care** | Choose theme, dress code, room atmosphere, food/beverage mix, catering format, dietary safety, venue facilities | `theme`, `dress`, `atmosphere`, `food`, `drinks`, `catering`, `diet`, `facilities` | General Organizer (Aggregated) |
| **4** | **Stage, Zones & Activities** | Prioritize real-world event zones (distinct from game exploration), music genres, live format, ranked artist wishlist, energy level, social/partner format, closing moment | `zones`, `genres`, `performance`, `artists`, `energy`, `partner`, `closing` | General Organizer (Aggregated) |
| **5** | **Budget & Tradeoffs** | Set ticket price target (`budget_comfort` vs. `budget_max`), evaluate add-ons, protect non-negotiable line items, test artist-premium willingness | `budget_comfort`, `budget_max`, `extras`, `priorities`, `artist_premium` | General Organizer (Aggregated) |
| **6** | **Suggestions & Custom Answers** | Review free-text `suggestions` and custom `"Other"` write-ins across questions; tag, cluster, and redact accidental PII before sharing | `suggestions` + custom `"Other"` strings from all `hasOther` questions + raw `artists` normalization queue | General Organizer / Moderator (Sanitized Text) |
| **7** | **Lucky Draw Admin (Restricted)** | Verify opt-in pool integrity, look up masked 4-digit suffixes for prize fulfillment, request audited draw exports | Opt-in status + masked registration verification only (**zero planning or budget answers**) | Restricted RBAC + Step-Up Auth (Desktop Only) |

> **Navigation Separation Rule:** Section 7 (`[LOCK] Lucky Draw Admin`) is visually separated below a divider in the desktop sidebar with a muted red/amber lock badge, is **hidden entirely from non-authorized roles**, and is **disabled on mobile quick-review** to prevent accidental shoulder-surfing or unlogged exports.

---

## 3. Visual Hierarchy & Analytical Design System

Adapted from `src/features/shared/en66-theme.css` so the dashboard feels unmistakably EN66 without sacrificing analytical legibility:

| Token Role | Hex Value | Usage |
|---|---|---|
| **Canvas Background** | `#F7F6FB` | Main workspace background (soft lavender-tinted neutral) |
| **Card Surface** | `#FFFFFF` | Chart cards, KPI tiles, tables (`1px solid #E5E0F0`, `12px` radius) |
| **Navigation Rail** | `#211C3A` | Deep EN66 plum sidebar with `#F4CA83` active gold border/accent |
| **Primary Data Series** | `#4F4478` | Primary ranked bars, `budget_comfort`, core counts |
| **Secondary Data Series** | `#8272B3` | Conditional/secondary series, optional question series |
| **Highlight / Tradeoff Accent** | `#C9963A` | Top decision conditions, `budget_max`, callout badges |
| **Neutral / Non-Substantive** | `#B8B3C7` | `uncertain`, `no-preference`, `none`, `skipped` muted pills/bars |
| **Restricted Admin Alert** | `#B91C1C` / `#FEF2F2` | RBAC boundary frame and audit-trail warning on Lucky Draw Admin |
| **Primary Ink / Muted Ink** | `#231E30` / `#645D78` | Headings, tabular numbers (`font-variant-numeric: tabular-nums`), labels |

**Typography:** `Sarabun`, `IBM Plex Sans Thai`, `Noto Sans Thai`, sans-serif.
- Page title: `20px` Bold (`#231E30`)
- KPI hero figure: `28px` Bold tabular-nums (`#231E30`) + `12px` subtitle showing denominator/coverage
- Card title: `14px` SemiBold + muted question ID chip (e.g. `attendance · N=240`)
- Bar labels & table cells: `12.5px–13px` Regular/Medium, right-aligned `count (pct%)`

---

## 4. Complete 29-Question Coverage & Visualization Matrix

Every canonical question from `docs/phase3-question-catalog.md` and `docs/m13-5-gameplay-completion.md` is mapped below with its exact visualization, denominator rule, and non-response handling.

| # | Question ID | Scene / Tier | Input Mode | Dashboard Section | Visualization | Denominator & Non-Response Rule | Custom `"Other"` / Free-Text Handling |
|---|---|---|---|---|---|---|---|
| 1 | `attendance` | S10 · Essential | Single | 1. Overview | Horizontal segmented bar + ranked rows | `N = answered`; show `likely`, `conditional`, `uncertain`, `unlikely` as distinct rows | None |
| 2 | `conditions` | S10 · Essential | Multi (≤3) + Other | 1. Overview | Ranked horizontal bar chart (`% of respondents`) | `N = respondents who answered conditions`; multi-select sum > 100% noted explicitly | Expandable `"Other"` chip count + link to Section 6 queue |
| 3 | `period` | S1 · Essential | Single | 2. Schedule & Logistics | Horizontal bar chart + winner callout | `N = answered`; separate `no-preference` (`ไม่เจาะจง`) muted row | None |
| 4 | `days` | S1 · Essential | Multi | 2. Schedule & Logistics | Ranked horizontal bar chart + Period×Day heatmap | `N = answered`; multi-select `% of respondents` | None |
| 5 | `venue` | S2 · Essential | Single + Other | 2. Schedule & Logistics | Ranked horizontal bar chart | `N = answered`; separate `no-preference` row | `"Other"` count + Section 6 link |
| 6 | `area` | S2 · Essential | Single + Other | 2. Schedule & Logistics | Ranked horizontal bar chart | `N = answered`; separate `no-preference` row | `"Other"` count + Section 6 link |
| 7 | `transport` | S2 · Optional | Multi + Other | 2. Schedule & Logistics | Ranked horizontal bar chart | `N = answered` + header badge `X skipped · Y unanswered` | `"Other"` count + Section 6 link |
| 8 | `transport_needs` | S2 · Essential | Multi + None + Other | 2. Schedule & Logistics | Ranked bar chart (logistics action list) | `N = answered`; separate `none` (`ไม่มี`) row so real parking/shuttle demand is clear | `"Other"` count + Section 6 link |
| 9 | `theme` | S3 · Essential | Single + Other | 3. Vibe, Food & Care | Ranked horizontal bar chart | `N = answered`; separate `no-preference` row | `"Other"` count + Section 6 link |
| 10 | `dress` | S3 · Essential | Single + Other | 3. Vibe, Food & Care | Ranked horizontal bar chart | `N = answered`; separate `no-preference` row | `"Other"` count + Section 6 link |
| 11 | `atmosphere` | S3 · Optional | Multi | 3. Vibe, Food & Care | Ranked horizontal bar chart | `N = answered` + header badge `X skipped · Y unanswered` | None |
| 12 | `food` | S4 · Essential | Multi + Other | 3. Vibe, Food & Care | Ranked horizontal bar chart | `N = answered`; multi-select `% of respondents` | `"Other"` count + Section 6 link |
| 13 | `drinks` | S4 · Essential | Multi + Other | 3. Vibe, Food & Care | Ranked horizontal bar chart (alcohol vs. non-alcohol sub-summary) | `N = answered`; multi-select `% of respondents` | `"Other"` count + Section 6 link |
| 14 | `catering` | S4 · Essential | Single | 3. Vibe, Food & Care | Horizontal bar chart | `N = answered`; separate `no-preference` row | None |
| 15 | `diet` | S4 · Essential | Multi + None + Other | 3. Vibe, Food & Care | Safety-highlighted count table + bar chart | `N = answered`; separate `none` row; highlight allergen/halal/vegetarian **exact headcounts** (critical for catering safety, even at small counts — shown only at overall cohort level without cross-filter drilldown when `n < 5`) | `"Other"` allergen notes surfaced in priority safety review |
| 16 | `facilities` | S5 · Optional | Multi + Other | 3. Vibe, Food & Care | Ranked horizontal bar chart | `N = answered` + header badge `X skipped · Y unanswered` | `"Other"` count + Section 6 link |
| 17 | `zones` | S5 · Essential | Multi | 4. Stage, Zones & Activities | Ranked horizontal bar chart (strictly labeled **Planning Votes — Not Game Zone Visits**) | `N = answered`; multi-select `% of respondents` | None |
| 18 | `genres` | S6 · Essential | Multi + None + Other | 4. Stage, Zones & Activities | Ranked horizontal bar chart | `N = answered`; separate `none` (`ไม่มีคอนเสิร์ต`) row | `"Other"` count + Section 6 link |
| 19 | `performance` | S6 · Essential | Single | 4. Stage, Zones & Activities | Horizontal bar chart | `N = answered`; separate `none` / `no-preference` row | None |
| 20 | `artists` | S6 · Optional | Ranked/Multi Free-Text (≤3) | 4. Stage, Zones & Activities | Ranked wishlist table (normalized artist name, total mentions, #1-pick count, weighted rank if approved) | `N = nominators` + explicit badge `X skipped · Y unanswered`; banner `Unbooked Wishlist — Moderated` | Raw spelling variants grouped via Section 6 alias/normalization queue |
| 21 | `energy` | S7 · Optional | Single | 4. Stage, Zones & Activities | Segmented spectrum bar (Chill → Balanced → High Energy) | `N = answered` + `X skipped · Y unanswered` | None |
| 22 | `partner` | S7 · Optional | Single | 4. Stage, Zones & Activities | Horizontal bar chart (solo / with friends / open to mingle / +1) | `N = answered` + `X skipped · Y unanswered` | None |
| 23 | `closing` | S9 · Optional | Single | 4. Stage, Zones & Activities | Ranked horizontal bar chart | `N = answered` + `X skipped · Y unanswered` | None |
| 24 | `budget_comfort` | S8 · Essential | Single + Unsure/Declined | 5. Budget & Tradeoffs | Paired vertical bar chart (side-by-side with `budget_max`) + cumulative acceptance curve | `N = substantive numeric bands`; `uncertain-or-declined` (`unsure`) plotted in a separate detached column — **never imputed as ฿0** | None |
| 25 | `budget_max` | S8 · Essential | Single + Unsure/Declined | 5. Budget & Tradeoffs | Paired vertical bar chart (side-by-side with `budget_comfort`) + cumulative drop-off curve | `N = substantive numeric bands`; `uncertain-or-declined` detached column — **never imputed as ฿0** | None |
| 26 | `extras` | S8 · Optional | Multi + None + Other | 5. Budget & Tradeoffs | Ranked horizontal bar chart | `N = answered` + `X skipped · Y unanswered`; separate `none` (`ไม่ต้องการจ่ายเพิ่ม`) row | `"Other"` count + Section 6 link |
| 27 | `priorities` | S8 · Optional | Multi (≤3) | 5. Budget & Tradeoffs | Ranked horizontal bar chart ("Protected Budget Line Items") | `N = answered` + `X skipped · Y unanswered` | None |
| 28 | `artist_premium` | S8 · Conditional Optional | Single + None/Unsure | 5. Budget & Tradeoffs | Horizontal bar chart with conditional denominator callout | `N = eligible nominators who answered` + explicit badges for `not-applicable` (did not nominate an artist), `skipped`, and `unanswered` | None |
| 29 | `suggestions` | Postgame · Optional | Free-Text | 6. Suggestions & Custom Answers | Searchable, taggable, PII-redacted moderation feed with theme filters | `N = submitted non-empty notes` + `X skipped/unanswered`; no respondent identity attached | Full text moderation workflow (tag, hide spam, redact accidental PII, export summary) |

**Cohort Context Card (Section 1):** Uses the 11 approved majors from registration (`วิศวกรรมคอมพิวเตอร์`, `วิศวกรรมเคมี`, `วิศวกรรมเครื่องกล`, `วิศวกรรมไฟฟ้า`, `วิศวกรรมโยธา`, `วิศวกรรมอุตสาหการ`, `Soft-En`, `iPEN`, `EBM`, `Automotive`, `TEP-TEPE`) shown as horizontal bars with `% of respondents` and optional estimated cohort coverage range (`501–800`). Any major with `n < 5` under active filters is grouped/masked (`< 5 · suppressed`).

---

## 5. Cross-Filtering & Privacy Guardrails

### 5.1 Supported Filter Bar (General Analytics)
Organizers can slice aggregate planning charts using a compact top filter bar:
- **Major** (All 11 / single major / multi-major group)
- **Attendance Intent** (`likely`, `conditional`, `uncertain`, `unlikely`)
- **Budget Comfort Band** (aggregate band slice, e.g., `501–700 THB`, `701–1,000 THB`)
- **Response Completeness** (`Completed Story` vs. `All Submitted Sessions` — pending Codex's persistence model)

Every active filter chip is displayed clearly above the canvas with a one-click **Reset Filters** action and an updated live **Filtered Cohort `N`** counter.

### 5.2 Privacy & Re-Identification Guardrails
1. **Small-Cell Suppression (`n < 5`):** Whenever a filter combination yields fewer than 5 respondents overall, or any chart bucket/cross-tab cell has `1 <= n < 5`, the UI replaces the exact count and percentage with `< 5 (suppressed)` and disables further drill-down.
2. **No Individual Records:** There is **no** "View Respondents" table, no session-level inspection view, and no way to join registration fields (`major`, suffix) with individual `budget_comfort`, `budget_max`, or `suggestions` rows.
3. **Dietary Safety Exception Handling:** Exact counts for critical dietary/allergen requirements (`diet`) are shown at the **unfiltered overall cohort level** so catering orders are accurate, while cross-filtering `diet` by `major` still enforces `n < 5` suppression.
4. **PII Redaction in Section 6:** Free-text `suggestions` and `"Other"` strings may accidentally contain phone numbers, LINE IDs, or names. Section 6 defaults to a sanitized view with a moderator-only redaction flag before committee export.

---

## 6. Restricted Lucky Draw Administration (Isolated View)

Because the Lucky Draw requires registration verification (e.g., opt-in consent + 4-digit student ID suffix), it carries fundamentally different privacy risk than event-planning analytics.

- **Strict Isolation:** Lucky Draw Admin lives on a separate route/panel gated by a dedicated RBAC role (`lucky_draw_admin`) and **step-up authentication** (fresh re-auth / MFA session).
- **Zero Planning Data Leakage:** This view **never** renders survey answers, budget bands, attendance intent, or free-text suggestions alongside participant entries.
- **Masked Verification by Default:** Entries display only an internal draw reference ID, major, consent status, and a masked suffix (`****-0012` or masked until explicit lookup).
- **Audited Actions:** Any suffix verification lookup, winner draw execution, or export triggers an immutable audit log entry (`adminId`, `timestamp`, `action`, `reason`).
- **Desktop-Only Restriction:** Disabled on mobile quick-review (`390×844`) to reduce shoulder-surfing and accidental local file downloads.

---

## 7. Wireframe Overview (Desktop & Mobile)

The visual wireframe sheet (`en66-m14a-dashboard-wireframes.png`) illustrates three coordinated layouts using clearly labeled **synthetic placeholder data**:

1. **Desktop View 1 — Overview & Attendance Pulse (`1440×900`):**
   - Left deep-plum navigation rail (`Overview`, `Schedule & Venue`, `Vibe, Food & Care`, `Stage & Activities`, `Budget & Tradeoffs`, `Suggestions Queue`, divider, `[LOCK] Lucky Draw`).
   - Sticky filter bar (`Major`, `Attendance`, `Comfort Band`, active `n < 5` privacy badge, synthetic-data watermark).
   - 4 KPI cards (`Total Respondents`, `Likely Attending`, `Median Comfort Band`, `Optional Q Completion`).
   - 2-column analytical grid: `Attendance Intent` + `Top Decision Conditions` on the left; `Cohort Breakdown by Major (11 Approved Majors)` with small-cell privacy note on the right.
2. **Desktop View 2 — Budget & Tradeoffs (Aggregate Only) + Separate Restricted Lucky Draw Admin:**
   - Left panel: Paired `budget_comfort` vs. `budget_max` bar chart with detached `Unsure/Declined` column, `Protected Priorities` (`priorities`), and conditional `Artist Premium` (`artist_premium`) explicitly stating its nominator-only denominator and `N/A` count.
   - Right panel (visually framed in red RBAC boundary to emphasize isolation): `Opt-In Pool` integrity summary, `Masked Verification Lookup` (step-up auth), `Request Audited Draw Export` CTA, and visible audit-trail notice.
3. **Mobile Quick Review (`390×844`):**
   - Horizontal scrollable section tabs (`Overview`, `Schedule`, `Food`, `Stage`, `Budget`).
   - Compact 2×2 KPI grid, stacked `Attendance Intent` bars, `Top Schedule & Venue Preferences` summary card, `Top Dream Artists (Unbooked · Moderated)` top-3 preview, and a locked callout explaining that Lucky Draw Admin is desktop-RBAC only.

---

## 8. Data Needs & Open Questions for Codex (M14 Backend Architecture)

> **Boundary Note:** M14A intentionally does **not** lock API response schemas, SQL/NoSQL column names, or server-side aggregation formulas. The items below describe UX data needs and open decisions to align with Codex's backend design.

### 8.1 Data Needs from Backend
1. **Question-Level Aggregate Payloads:** For each of the 29 canonical question IDs, the UI needs option counts, percentages, base denominator `N`, and explicit counts for `skipped`, `unanswered`, `no-preference`, `uncertain`, `declined`, `uncertain-or-declined`, `none`, and `not-applicable` (`artist_premium`).
2. **Server-Side Cross-Filtering & Suppression:** Small-cell suppression (`n < 5`) must be enforced **server-side** before data reaches the browser so suppressed counts cannot be inspected in network payloads.
3. **Multi-Select & Ranked Question Support:**
   - Multi-select questions (`days`, `transport`, `transport_needs`, `atmosphere`, `food`, `drinks`, `diet`, `zones`, `facilities`, `genres`, `extras`, `priorities`, `conditions`) need `% of answering respondents` (not `% of total selections`).
   - `artists` needs a raw-text normalization/alias strategy (e.g., `"Bodyslam"` vs `"บอดี้สแลม"`) and clarity on whether #1/#2/#3 order carries weighted rank or equal mention counts.
4. **Custom `"Other"` & `suggestions` Moderation State:** The UI needs a way to fetch sanitized free-text entries, apply organizer tags/categories, and mark entries as redacted/hidden without deleting raw audit records.
5. **Partial vs. Completed Sessions:** Clarify whether abandoned/in-progress sessions are excluded by default or toggleable via the completeness filter, and how deduplication/re-submission (from edited answers or replay) is resolved.
6. **Lucky Draw Isolation & Audit Endpoints:** Separate auth scope/token for Lucky Draw Admin, masked lookup endpoint, and append-only audit logging for unmask/export events.

### 8.2 Unresolved Product & Legal Decisions (Pending Stakeholder Sign-Off)
- **Authentication & Role Assignment:** Who receives `organizer_viewer`, `text_moderator`, and `lucky_draw_admin` roles, and what identity provider (e.g., Google OAuth allowlist, magic link, or committee SSO) is approved?
- **PDPA / Privacy Retention Policy:** Exact retention window for registration verification data and free-text suggestions after the reunion event concludes, and legal approval for audited Lucky Draw export formats.
- **Real-Time vs. Cached Refresh:** Whether organizer dashboards need live streaming updates or 1–5 minute cached aggregate snapshots (cached snapshots also simplify rate-limiting and privacy caching).
- **Artist Ranking Formula:** Whether `artists` leaderboard should sort by total unique mentions, #1-choice count, or Borda/weighted points (e.g., 3/2/1).
- **Export Scope:** Whether general organizers may export aggregated CSV/PDF committee slide decks, and whether free-text suggestions require moderator sign-off before export.

## M13.7B active-data supersession

The preceding 29-question wireframe tables are historical. The future dashboard's **active** catalog contains 26 IDs: `period`, `days`, `venue`, `area`, `transport`, `transport_needs`, `theme`, `dress`, `food`, `drinks`, `catering`, `zones`, `genres`, `performance`, `artists`, `energy`, `partner`, `budget_comfort`, `budget_max`, `extras`, `priorities`, `artist_premium`, `closing`, `attendance`, `conditions`, and `suggestions`. Remove active `atmosphere`, `diet`, and `facilities` charts, drill-downs, and export fields. In particular, the historical dietary safety chart cannot supply catering safety information: the active game no longer asks that question. Any future dietary collection or operational catering safety process needs separate approval and cannot be inferred from food choices. `food` uses Thai, international, Chinese, dessert, and snacks; the retired vegetarian answer is neither a Chinese vote nor an active count. Old uncertainty values remain historical, not converted to the new explicit budget `decline` response. Preserve version-specific denominators and distinguish retired questions from unanswered ones. Public aggregation, versioned option IDs, privacy controls, and any backend remain unimplemented and subject to the M14 decision gates.
