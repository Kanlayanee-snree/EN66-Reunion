"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnonymousPlanning, AnonymousTable } from "@/features/server/anonymous-planning";
import "./organizer.css";

type Draw = { name: string; major: string; digits: string };
type Review = { id: string; questionId: string; original: string; label: string; approved: boolean };
type PendingReview = { questionId: string; original: string };
type PolicyState = {
  surveyOpenedAt: string | null;
  actualEndsAt: string | null;
  cancellationAnnouncedAt: string | null;
  postponedIndefinitely: boolean;
  lifecycle: string;
  deletionDeadlineAt: string | null;
};
type FreeTextEntry = {
  key: string;
  questionId: string;
  original: string;
  label: string | null;
  approved: boolean;
  count: number;
};

const TEXT_PAGE_SIZE = 5;

const FREE_TEXT_IDS = new Set(["theme", "dress", "artists", "suggestions"]);
const RETIRED_EMPTY_IDS = new Set(["partner", "extras", "priorities", "zones"]);

const SECTION_FILTERS = [
  { id: "all", label: "ทั้งหมด" },
  { id: "schedule_venue", label: "วันและสถานที่", ids: ["period", "days", "venue", "area", "transport", "transport_needs"] },
  { id: "food_drink", label: "อาหารและเครื่องดื่ม", ids: ["food", "drinks", "catering"] },
  { id: "music_activity", label: "กิจกรรมและดนตรี", ids: ["energy", "genres", "performance", "table_challenge", "closing"] },
  { id: "budget", label: "งบประมาณ", ids: ["budget_comfort", "budget_max", "artist_premium"] },
  { id: "attendance", label: "การเข้าร่วม", ids: ["attendance", "conditions"] },
  { id: "people", label: "สาขา & Persona", ids: ["majors", "personas"] },
  { id: "text", label: "คำตอบแบบพิมพ์" },
] as const;

const QUESTION_LABELS: Record<string, string> = {
  theme: "ธีมงาน",
  artists: "ศิลปินที่อยากดู",
  dress: "การแต่งกาย",
  suggestions: "ข้อเสนอแนะเพิ่มเติม",
};

const LIFECYCLE_LABELS: Record<string, string> = {
  active: "เปิดรับข้อมูล",
  ended: "งานสิ้นสุดแล้ว",
  cancelled: "ยกเลิกงาน",
  postponed_indefinitely: "เลื่อนไม่มีกำหนด",
};

function sortTableItems(table: AnonymousTable) {
  return [...table.items].sort((a, b) => {
    if (table.ranking && b.weightedScore !== a.weightedScore) {
      return b.weightedScore - a.weightedScore;
    }
    if (b.count !== a.count) return b.count - a.count;
    return a.value.localeCompare(b.value, "th");
  });
}

const DEFAULT_SURVEY_OPEN_LOCAL = "2026-12-19T00:00";
const DEFAULT_EVENT_END_LOCAL = "2027-06-16T22:00";

function toBangkokDateTimeLocal(date: Date): string {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export default function OrganizerDashboard({ mode = "test" }: { mode?: string }) {
  const [role, setRole] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [view, setView] = useState<"dashboard" | "draw" | "settings">("dashboard");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [textQuestionFilter, setTextQuestionFilter] = useState<string>("all");
  const [textPage, setTextPage] = useState(1);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const [data, setData] = useState<(AnonymousPlanning & { source: string }) | null>(null);
  const [draw, setDraw] = useState<Draw[]>([]);
  const [closed, setClosed] = useState(false);
  const [page, setPage] = useState(1);

  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);
  const [reviewCounts, setReviewCounts] = useState<Record<string, number>>({});
  const [truncated, setTruncated] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewQuestion, setReviewQuestion] = useState("theme");
  const [original, setOriginal] = useState("");
  const [label, setLabel] = useState("");
  const [approved, setApproved] = useState(false);
  const [showReviewEditor, setShowReviewEditor] = useState(false);
  const [labelMenuOpen, setLabelMenuOpen] = useState(false);

  const [eventEnd, setEventEnd] = useState(DEFAULT_EVENT_END_LOCAL);
  const [opening, setOpening] = useState(DEFAULT_SURVEY_OPEN_LOCAL);
  const [cancelledAt, setCancelledAt] = useState("");
  const [lifecycle, setLifecycle] = useState("active");
  const [policy, setPolicy] = useState<PolicyState | null>(null);
  const [verified, setVerified] = useState(false);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const sequence = useRef(0);

  const request = useCallback(async (path: string, body?: unknown) => {
    const response = await fetch("/api/organizer/" + path, {
      method: body ? "POST" : "GET",
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) setRole("");
      throw new Error(
        result.error === "unauthorized"
          ? "กรุณาเข้าสู่ระบบ"
          : result.error === "try_later"
            ? "คุณลองบ่อยเกินไป กรุณารอสักครู่"
            : result.error === "policy_conflict"
              ? "สถานะหรือวันที่ขัดกับนโยบาย: วันจริงที่บันทึกแล้วแก้ยืดเวลาไม่ได้ และไม่ตั้งวันจริงในอนาคต"
              : result.error === "already_published"
                ? "เผยแพร่ชุดข้อมูลนี้แล้ว ไม่สามารถเปลี่ยนชุดเดิมได้"
                : "ยังดำเนินการไม่ได้ กรุณาลองใหม่",
      );
    }
    return result;
  }, []);

  const action = useCallback(async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  const loadDashboard = useCallback(
    async (activeRole: string) => {
      const id = ++sequence.current;
      await action(async () => {
        const [overview, reviewRes, policyRes] = await Promise.all([
          request("overview"),
          request("review"),
          activeRole === "admin" ? request("event-policy") : Promise.resolve(null),
        ]);
        if (id !== sequence.current) return;
        setData(overview);
        setReviews(reviewRes.items ?? []);
        setPendingReviews(reviewRes.pending ?? []);
        setReviewCounts(reviewRes.counts ?? {});
        setTruncated(Boolean(reviewRes.truncated));
        if (policyRes) {
          setPolicy(policyRes);
          setLifecycle(policyRes.lifecycle ?? "active");
          setOpening(policyRes.surveyOpenedAt ? toBangkokDateTimeLocal(new Date(policyRes.surveyOpenedAt)) : DEFAULT_SURVEY_OPEN_LOCAL);
          setEventEnd(policyRes.actualEndsAt ? toBangkokDateTimeLocal(new Date(policyRes.actualEndsAt)) : DEFAULT_EVENT_END_LOCAL);
        }
        setLastUpdated(
          new Date().toLocaleTimeString("th-TH", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit" }),
        );
      });
    },
    [action, request],
  );

  const loadDraw = useCallback(
    async (targetPage: number) => {
      const id = ++sequence.current;
      await action(async () => {
        const value = await request("draw?page=" + targetPage);
        if (id !== sequence.current) return;
        setDraw(value.items ?? []);
        setClosed(Boolean(value.closed));
      });
    },
    [action, request],
  );

  useEffect(() => {
    let active = true;
    void fetch("/api/organizer/session", { credentials: "same-origin", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((v) => {
        if (!active) return;
        setRole(v.role);
        setView(v.role === "draw_admin" ? "draw" : "dashboard");
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!role) return;
    if (role === "draw_admin") {
      void loadDraw(page);
    } else if (view === "dashboard" || view === "settings") {
      void loadDashboard(role);
    } else if (view === "draw") {
      void loadDraw(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, view]);

  const allFreeText = useMemo<FreeTextEntry[]>(() => {
    const merged: FreeTextEntry[] = [
      ...pendingReviews.map((p) => ({
        key: `pending:${p.questionId}:${p.original}`,
        questionId: p.questionId,
        original: p.original,
        label: null,
        approved: false,
        count: reviewCounts[`${p.questionId}\0${p.original}`] ?? 1,
      })),
      ...reviews.map((r) => ({
        key: `review:${r.id}`,
        questionId: r.questionId,
        original: r.original,
        label: r.label,
        approved: r.approved,
        count: reviewCounts[`${r.questionId}\0${r.original}`] ?? 0,
      })),
    ];
    return merged.sort((a, b) => {
      if (a.approved !== b.approved) return a.approved ? 1 : -1;
      if (b.count !== a.count) return b.count - a.count;
      const qCmp = a.questionId.localeCompare(b.questionId);
      if (qCmp !== 0) return qCmp;
      return a.original.localeCompare(b.original, "th");
    });
  }, [pendingReviews, reviews, reviewCounts]);

  const filteredFreeText = useMemo(() => {
    if (textQuestionFilter === "all") return allFreeText;
    return allFreeText.filter((item) => item.questionId === textQuestionFilter);
  }, [allFreeText, textQuestionFilter]);

  const existingGroupLabels = useMemo(() => {
    const unique = new Set<string>();
    for (const r of reviews) {
      if (r.questionId === reviewQuestion && r.label.trim()) unique.add(r.label.trim());
    }
    return [...unique].sort((a, b) => a.localeCompare(b, "th"));
  }, [reviews, reviewQuestion]);

  const filteredGroupLabels = useMemo(() => {
    const q = label.trim().toLowerCase();
    if (!q) return existingGroupLabels;
    return existingGroupLabels.filter((item) => item.toLowerCase().includes(q));
  }, [existingGroupLabels, label]);

  const hasExactGroupMatch = useMemo(() => {
    const q = label.trim().toLowerCase();
    if (!q) return true;
    return existingGroupLabels.some((item) => item.toLowerCase() === q);
  }, [existingGroupLabels, label]);

  const totalTextPages = Math.max(1, Math.ceil(filteredFreeText.length / TEXT_PAGE_SIZE));
  const safeTextPage = Math.min(textPage, totalTextPages);
  const pagedFreeText = filteredFreeText.slice((safeTextPage - 1) * TEXT_PAGE_SIZE, safeTextPage * TEXT_PAGE_SIZE);

  const visibleTables = useMemo(() => {
    if (!data) return [];
    if (sectionFilter === "text") return [];
    const allTables: AnonymousTable[] = [...data.questions, data.majors, data.personas].filter(
      (t) => !FREE_TEXT_IDS.has(t.id) && !(RETIRED_EMPTY_IDS.has(t.id) && (t.answered ?? 0) === 0),
    );
    if (sectionFilter === "all") return allTables;
    const def = SECTION_FILTERS.find((f) => f.id === sectionFilter);
    if (!def || !("ids" in def)) return allTables;
    const allowed = new Set<string>(def.ids);
    return allTables.filter((t) => allowed.has(t.id));
  }, [data, sectionFilter]);

  const showFreeTextSection = sectionFilter === "all" || sectionFilter === "text";

  const stats = useMemo(() => {
    if (!data) return null;
    const chartTables = [...data.questions, data.majors, data.personas].filter(
      (t) => !FREE_TEXT_IDS.has(t.id) && !(RETIRED_EMPTY_IDS.has(t.id) && (t.answered ?? 0) === 0),
    );
    const readyCount = chartTables.filter((t) => t.status === "ok").length;
    const suppressedCount = chartTables.filter((t) => t.status === "suppressed").length;
    const totalRespondents = data.majors.eligible ?? data.personas.eligible ?? data.questions.find((q) => q.eligible !== null)?.eligible ?? null;
    return { readyCount, suppressedCount, totalTables: chartTables.length, totalRespondents };
  }, [data]);

  const environmentBadge = (
    <span className={`org-env-badge ${mode === "production" ? "is-prod" : "is-test"}`}>
      {mode === "production" ? "PRODUCTION · ข้อมูลจริง" : "TEST · ข้อมูลสังเคราะห์"}
    </span>
  );

  if (checkingSession && !role) {
    return (
      <main className="organizer org-login-wrap">
        <div className="org-login-card">
          <div className="org-login-head">
            <h1>ENGR66 · Admin Dashboard</h1>
            {environmentBadge}
          </div>
          <p className="org-subtitle" role="status">กำลังตรวจสอบเซสชัน...</p>
        </div>
      </main>
    );
  }

  if (!role) {
    return (
      <main className="organizer org-login-wrap">
        <div className="org-login-card">
          <div className="org-login-head">
            <h1>ENGR66 · Admin Dashboard</h1>
            {environmentBadge}
          </div>
          <p className="org-subtitle">สำหรับทีมจัดงาน ENGR66 เท่านั้น เพื่อดูสรุปผลสำรวจและจัดการรางวัล</p>
          <form
            className="org-login-form"
            onSubmit={(e) => {
              e.preventDefault();
              void action(async () => {
                const v = await request("login", { username, password });
                setPassword("");
                setRole(v.role);
                setView(v.role === "draw_admin" ? "draw" : "dashboard");
              });
            }}
          >
            <label>
              บัญชีผู้จัดงาน
              <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label>
              รหัสผ่าน
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <button className="org-btn-primary" disabled={busy}>
              {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>
          {message && <p className="org-status-msg is-error" role="status">{message}</p>}
        </div>
      </main>
    );
  }

  function renderChartCard(t: AnonymousTable) {
    const sorted = t.status === "ok" ? sortTableItems(t) : [];
    const maxVal = sorted.length
      ? Math.max(...sorted.map((i) => (t.ranking ? i.weightedScore : i.percentage)), 1)
      : 1;
    const isSuppressed = t.status === "suppressed";

    return (
      <article key={t.id} className={`org-chart-card ${isSuppressed ? "is-suppressed" : ""}`}>
        <div className="org-chart-header">
          <div>
            <h3>{t.prompt}</h3>
            {isSuppressed ? (
              <p className="org-muted">ซ่อนสถิติไว้เพื่อความเป็นส่วนตัว (ผู้ตอบน้อยกว่า 5 คน หรือมีข้อความรอตรวจอนุมัติ)</p>
            ) : (
              <p className="org-meta">
                ตอบ <strong>{t.answered}</strong> คน · ยังไม่ตอบ {t.missing} · ข้าม {t.skipped}
                {(t.notApplicable ?? 0) > 0 ? ` · ไม่เข้าเงื่อนไข ${t.notApplicable}` : ""}
              </p>
            )}
          </div>
          {!isSuppressed && t.ranking && <span className="org-pill">เรียงตามคะแนนอันดับ</span>}
        </div>

        {!isSuppressed && sorted.length === 0 && <p className="org-muted">ยังไม่มีคำตอบในข้อนี้</p>}

        {!isSuppressed && sorted.length > 0 && (
          <ul className="org-bar-list" aria-label={t.prompt}>
            {sorted.map((item, idx) => {
              const metric = t.ranking ? item.weightedScore : item.percentage;
              const widthPct = Math.max(4, Math.min(100, (metric / maxVal) * 100));
              const isTop = idx === 0;
              return (
                <li key={item.value} className={`org-bar-row ${isTop ? "is-top" : ""}`}>
                  <div className="org-bar-label-line">
                    <span className="org-rank-badge">{idx + 1}</span>
                    <span className="org-bar-label">{item.value}</span>
                    <span className="org-bar-value">
                      <strong>{item.count}</strong> คน ({item.percentage.toFixed(1)}%)
                      {t.ranking ? ` · ${item.weightedScore} คะแนน` : ""}
                    </span>
                  </div>
                  <div className="org-bar-track" aria-hidden="true">
                    <div className="org-bar-fill" style={{ width: `${widthPct}%` }} />
                  </div>
                  {t.ranking && item.rankCounts.length > 0 && (
                    <span className="org-bar-sub">อันดับ 1/2/3: {item.rankCounts.join(" / ")}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </article>
    );
  }

  return (
    <main className="organizer org-shell">
      <header className="org-topbar">
        <div>
          <div className="org-title-row">
            <h1>ENGR66 · สรุปผลสำรวจรวมรุ่น</h1>
            {environmentBadge}
          </div>
          <p className="org-subtitle">
            สิทธิ์: <strong>{role}</strong>
            {lastUpdated ? ` · อัปเดตล่าสุด ${lastUpdated} น.` : ""}
          </p>
        </div>
        <div className="org-top-actions">
          {role !== "draw_admin" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void loadDashboard(role)}
            >
              รีเฟรชข้อมูล
            </button>
          )}
          {role !== "draw_admin" && (
            <a className="org-btn-link" download href="/api/organizer/export?kind=aggregate">
              ดาวน์โหลด CSV
            </a>
          )}
          <button
            type="button"
            className="org-btn-ghost"
            disabled={busy}
            onClick={() =>
              void action(async () => {
                await request("logout", {});
                ++sequence.current;
                setRole("");
                setData(null);
                setDraw([]);
                setReviews([]);
                setPendingReviews([]);
              })
            }
          >
            ออกจากระบบ
          </button>
        </div>
      </header>

      <nav className="org-tabs" aria-label="เมนูหลักผู้จัดงาน">
        {role !== "draw_admin" && (
          <button type="button" aria-pressed={view === "dashboard"} onClick={() => setView("dashboard")}>
            สรุปผลทั้งหมด
          </button>
        )}
        {(role === "admin" || role === "draw_admin") && (
          <button
            type="button"
            aria-pressed={view === "draw"}
            onClick={() => {
              setView("draw");
              setPage(1);
              setVerified(false);
              setPreviewCount(null);
            }}
          >
            รายชื่อจับรางวัล (Lucky Draw)
          </button>
        )}
        {role === "admin" && (
          <button type="button" aria-pressed={view === "settings"} onClick={() => setView("settings")}>
            ตั้งค่าสถานะงาน
          </button>
        )}
      </nav>

      {message && (
        <p className="org-status-msg" role="status">
          {message}
        </p>
      )}

      {view === "dashboard" && (
        <>
          <section className="org-kpi-grid" aria-label="ภาพรวมตัวเลขสำคัญ">
            <div className="org-kpi-card">
              <span className="org-kpi-label">ผู้ตอบที่ยืนยันแล้ว</span>
              <strong className="org-kpi-value">
                {stats ? (stats.totalRespondents !== null ? `${stats.totalRespondents} คน` : "< 5 คน") : "—"}
              </strong>
              <span className="org-kpi-hint">
                {data?.source === "retained_snapshot" ? "สถิติถาวรหลังลบข้อมูลรายคน" : "แสดงทันทีตั้งแต่ผู้ตอบคนแรก"}
              </span>
            </div>
            <div className="org-kpi-card">
              <span className="org-kpi-label">หัวข้อที่แสดงกราฟได้</span>
              <strong className="org-kpi-value">
                {stats ? `${stats.readyCount} / ${stats.totalTables}` : "—"}
              </strong>
              <span className="org-kpi-hint">
                {stats && stats.suppressedCount > 0 ? `ซ่อนเพื่อความเป็นส่วนตัว ${stats.suppressedCount} หัวข้อ` : "แสดงครบทุกหัวข้อ"}
              </span>
            </div>
            <div className="org-kpi-card">
              <span className="org-kpi-label">คำตอบแบบพิมพ์</span>
              <strong className="org-kpi-value">{allFreeText.length} ข้อความ</strong>
              <span className="org-kpi-hint">รอตรวจ {pendingReviews.length} · บันทึกแล้ว {reviews.length}</span>
            </div>
            <div className="org-kpi-card">
              <span className="org-kpi-label">สถานะงาน</span>
              <strong className="org-kpi-value org-kpi-sm">
                {policy ? (LIFECYCLE_LABELS[policy.lifecycle] ?? policy.lifecycle) : "เปิดรับข้อมูล"}
              </strong>
              <span className="org-kpi-hint">
                {policy?.deletionDeadlineAt
                  ? `กำหนดลบ: ${new Date(policy.deletionDeadlineAt).toLocaleDateString("th-TH", { timeZone: "Asia/Bangkok" })}`
                  : "ยังไม่กำหนดวันจบงาน"}
              </span>
            </div>
          </section>

          <div className="org-filter-bar" role="group" aria-label="กรองหัวข้อคำถาม">
            {SECTION_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="org-filter-pill"
                aria-pressed={sectionFilter === f.id}
                onClick={() => setSectionFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {!data && busy && <p className="org-muted">กำลังโหลดข้อมูลสรุป...</p>}

          {visibleTables.length > 0 && (
            <section className="org-charts-grid" aria-label="กราฟคำตอบแต่ละข้อ">
              {visibleTables.map(renderChartCard)}
            </section>
          )}

          {showFreeTextSection && (
            <section className="org-card" aria-label="คำตอบแบบพิมพ์ทั้งหมด">
              <div className="org-section-head">
                <div>
                  <h2>คำตอบแบบพิมพ์ทั้งหมด ({filteredFreeText.length})</h2>
                  <p className="org-meta">แสดงทีละ {TEXT_PAGE_SIZE} คำตอบ · จัดกลุ่มข้อความเพื่ออนุมัติขึ้นสถิติรวม</p>
                </div>
                <div className="org-mini-filters">
                  {["all", "theme", "artists", "dress", "suggestions"].map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="org-filter-pill"
                      aria-pressed={textQuestionFilter === q}
                      onClick={() => {
                        setTextQuestionFilter(q);
                        setTextPage(1);
                      }}
                    >
                      {q === "all" ? "ทุกข้อ" : (QUESTION_LABELS[q] ?? q)}
                    </button>
                  ))}
                </div>
              </div>

              {truncated && <p className="org-muted">มีมากกว่า 200 รายการ — ตรวจและอนุมัติชุดแรกแล้วรีเฟรชเพื่อดูรายการที่เหลือ</p>}

              {pagedFreeText.length === 0 ? (
                <p className="org-muted">ยังไม่มีคำตอบแบบพิมพ์ในหมวดนี้</p>
              ) : (
                <ul className="org-text-list">
                  {pagedFreeText.map((entry) => (
                    <li key={entry.key} className="org-text-item">
                      <div className="org-text-content">
                        <div className="org-text-badges">
                          <span className="org-pill">{QUESTION_LABELS[entry.questionId] ?? entry.questionId}</span>
                          <span className={`org-status-tag ${entry.approved ? "is-approved" : "is-pending"}`}>
                            {entry.approved ? "อนุมัติแล้ว" : "รอตรวจ"}
                          </span>
                          <span className="org-count-tag">{entry.count} คน</span>
                        </div>
                        <p className="org-text-body">
                          “{entry.original}”
                          {entry.label ? <span className="org-text-mapped"> → จัดกลุ่มเป็น: <strong>{entry.label}</strong></span> : null}
                        </p>
                      </div>
                      {(role === "admin" || role === "analyst") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setReviewQuestion(entry.questionId);
                            setOriginal(entry.original);
                            setLabel(entry.label ?? entry.original);
                            setApproved(entry.approved);
                            setShowReviewEditor(true);
                          }}
                        >
                          ตรวจ/จัดกลุ่ม
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {filteredFreeText.length > 0 && (
                <div className="org-pagination">
                  <button
                    type="button"
                    disabled={safeTextPage <= 1}
                    onClick={() => setTextPage((p) => Math.max(1, p - 1))}
                  >
                    ← หน้าก่อน
                  </button>
                  <span>
                    หน้า <strong>{safeTextPage}</strong> / {totalTextPages} ({filteredFreeText.length} คำตอบ)
                  </span>
                  <button
                    type="button"
                    disabled={safeTextPage >= totalTextPages}
                    onClick={() => setTextPage((p) => Math.min(totalTextPages, p + 1))}
                  >
                    หน้าถัดไป →
                  </button>
                </div>
              )}

              {showReviewEditor && (
                <form
                  className="org-review-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action(async () => {
                      await request("review", { questionId: reviewQuestion, original, label, approved });
                      setMessage("บันทึกการจัดกลุ่มแล้ว");
                      setShowReviewEditor(false);
                      await loadDashboard(role);
                    });
                  }}
                >
                  <h3>จัดกลุ่มและตรวจความเป็นส่วนตัว</h3>
                  <div className="org-form-grid">
                    <label>
                      คำถาม
                      <select value={reviewQuestion} onChange={(e) => setReviewQuestion(e.target.value)}>
                        {["theme", "artists", "dress", "suggestions"].map((q) => (
                          <option key={q} value={q}>
                            {QUESTION_LABELS[q] ?? q}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      คำตอบต้นฉบับ
                      <input required value={original} onChange={(e) => setOriginal(e.target.value)} />
                    </label>
                    <label className="org-combobox-field">
                      ชื่อกลุ่มที่ต้องการแสดง (พิมพ์ค้นหาหรือสร้างกลุ่มใหม่)
                      <div className="org-combobox">
                        <input
                          required
                          role="combobox"
                          aria-expanded={labelMenuOpen}
                          aria-autocomplete="list"
                          aria-controls="org-group-listbox"
                          placeholder="พิมพ์เพื่อค้นหากลุ่มเดิม หรือตั้งชื่อกลุ่มใหม่..."
                          value={label}
                          onFocus={() => setLabelMenuOpen(true)}
                          onBlur={() => setTimeout(() => setLabelMenuOpen(false), 140)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setLabelMenuOpen(false);
                          }}
                          onChange={(e) => {
                            setLabel(e.target.value);
                            setLabelMenuOpen(true);
                          }}
                        />
                        {labelMenuOpen && (filteredGroupLabels.length > 0 || !hasExactGroupMatch) && (
                          <ul id="org-group-listbox" role="listbox" className="org-combobox-list">
                            {filteredGroupLabels.map((group) => (
                              <li key={group} role="option" aria-selected={label.trim() === group}>
                                <button
                                  type="button"
                                  className="org-combobox-option"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setLabel(group);
                                    setLabelMenuOpen(false);
                                  }}
                                >
                                  <span>{group}</span>
                                  <small>กลุ่มที่มีอยู่แล้ว</small>
                                </button>
                              </li>
                            ))}
                            {!hasExactGroupMatch && label.trim() && (
                              <li role="option" aria-selected={false}>
                                <button
                                  type="button"
                                  className="org-combobox-option is-create"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setLabel(label.trim());
                                    setLabelMenuOpen(false);
                                  }}
                                >
                                  <span>+ สร้างกลุ่มใหม่: “{label.trim()}”</span>
                                </button>
                              </li>
                            )}
                          </ul>
                        )}
                      </div>
                    </label>
                  </div>
                  <label className="org-checkbox-row">
                    <input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} />
                    ตรวจแล้วว่าข้อความนี้ไม่ระบุตัวบุคคลและนำไปนับรวมในกราฟได้
                  </label>
                  <div className="org-form-actions">
                    <button className="org-btn-primary" disabled={busy}>บันทึกการจัดกลุ่ม</button>
                    <button type="button" className="org-btn-ghost" onClick={() => setShowReviewEditor(false)}>
                      ยกเลิก
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </>
      )}

      {view === "draw" && (
        <section className="org-card">
          <div className="org-section-head">
            <div>
              <h2>Lucky Draw Management</h2>
              <p className="org-meta">เก็บชื่อ สาขา และเลขท้าย 4 หลักเฉพาะผู้สมัครใจ แยกออกจากคำตอบแบบสอบถาม</p>
            </div>
            {!closed && (
              <a className="org-btn-link" download href="/api/organizer/draw-export">
                ดาวน์โหลดรายชื่อ CSV
              </a>
            )}
          </div>
          {closed ? (
            <p className="org-muted">ทะเบียนรางวัลปิดแล้วหรือครบกำหนดเก็บ ข้อมูลไม่เปิดให้เข้าถึง</p>
          ) : (
            <>
              <div className="table-scroll" role="region" tabIndex={0} aria-label="ตารางรายชื่อจับรางวัล">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">ชื่อ</th>
                      <th scope="col">สาขา</th>
                      <th scope="col">เลขท้าย</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draw.length === 0 ? (
                      <tr>
                        <td colSpan={3}>ยังไม่มีรายชื่อในหน้านี้</td>
                      </tr>
                    ) : (
                      draw.map((v, i) => (
                        <tr key={i}>
                          <td>{v.name}</td>
                          <td>{v.major}</td>
                          <td>{v.digits}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="org-pagination">
                <button
                  type="button"
                  disabled={busy || page === 1}
                  onClick={() => {
                    const next = Math.max(1, page - 1);
                    setPage(next);
                    void loadDraw(next);
                  }}
                >
                  ← หน้าก่อน
                </button>
                <span>หน้า {page}</span>
                <button
                  type="button"
                  disabled={busy || draw.length < 25}
                  onClick={() => {
                    const next = page + 1;
                    setPage(next);
                    void loadDraw(next);
                  }}
                >
                  หน้าถัดไป →
                </button>
              </div>
              <div className="org-danger-zone">
                <label className="org-checkbox-row">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) => {
                      setVerified(e.target.checked);
                      setPreviewCount(null);
                    }}
                  />
                  ยืนยันว่าแจกของรางวัลและตรวจผู้รับครบแล้ว
                </label>
                <div className="org-form-actions">
                  <button
                    type="button"
                    disabled={busy || !verified}
                    onClick={() =>
                      void action(async () => {
                        const v = await request("draw-completion", {
                          confirm: "prizes-distributed-and-recipients-verified",
                          execute: false,
                        });
                        setPreviewCount(v.count);
                        setMessage("ตรวจล่วงหน้า: จะลบข้อมูลรางวัล " + v.count + " รายการ โดยไม่เปลี่ยนคำตอบวางแผน");
                      })
                    }
                  >
                    ตรวจล่วงหน้าก่อนลบ
                  </button>
                  <button
                    type="button"
                    disabled={busy || !verified || previewCount === null}
                    onClick={() =>
                      void action(async () => {
                        await request("draw-completion", {
                          confirm: "prizes-distributed-and-recipients-verified",
                          execute: true,
                        });
                        setDraw([]);
                        setClosed(true);
                        setMessage("ลบข้อมูลรางวัลแล้ว สถิติการวางแผนคงเดิม");
                      })
                    }
                  >
                    ยืนยันลบทะเบียนรางวัล
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {view === "settings" && role === "admin" && (
        <section className="org-card" aria-label="นโยบายสถานะงานและกำหนดลบ">
          <h2>สถานะงานและกำหนดลบข้อมูล</h2>
          <p className="org-meta">กรอกเวลาไทย (Asia/Bangkok) ที่เกิดขึ้นจริง วันเปิดสำรวจเดิมและวันที่จริงที่บันทึกแล้วแก้เลื่อนเพื่อยืดเวลาไม่ได้</p>
          {policy && (
            <div className="org-policy-summary">
              <p>
                <strong>เปิดสำรวจเดิม:</strong>{" "}
                {policy.surveyOpenedAt
                  ? new Date(policy.surveyOpenedAt).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })
                  : "ยังไม่กำหนด"}
              </p>
              <p>
                <strong>เส้นตายที่ถึงก่อน:</strong>{" "}
                {policy.deletionDeadlineAt
                  ? new Date(policy.deletionDeadlineAt).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })
                  : "ยังไม่กำหนด"}
              </p>
              {policy.postponedIndefinitely && <p className="org-muted">เพดานหกเดือนจากวันเปิดเดิมยังคงอยู่ แม้กลับมาจัดงาน</p>}
            </div>
          )}
          <form
            className="org-policy-form"
            onSubmit={(e) => {
              e.preventDefault();
              void action(async () => {
                const asInstant = (value: string) => new Date(value + "+07:00").toISOString();
                const result = await request("event-policy", {
                  lifecycle,
                  ...(opening && { surveyOpenedAt: asInstant(opening) }),
                  ...(eventEnd && { actualEndsAt: asInstant(eventEnd) }),
                  ...(cancelledAt && { cancellationAnnouncedAt: asInstant(cancelledAt) }),
                });
                setPolicy(result.policy);
                setLifecycle(result.policy.lifecycle);
                setOpening("");
                setEventEnd("");
                setCancelledAt("");
                setMessage("บันทึกสถานะและกำหนดลบแล้ว");
              });
            }}
          >
            <div className="org-form-grid">
              <label>
                สถานะงาน
                <select value={lifecycle} onChange={(e) => setLifecycle(e.target.value)}>
                  <option value="active">เปิดรับข้อมูล</option>
                  <option value="ended">งานสิ้นสุดแล้ว</option>
                  <option value="cancelled">ยกเลิกงาน</option>
                  <option value="postponed_indefinitely">เลื่อนไม่มีกำหนด</option>
                </select>
              </label>
              <label>
                เวลาเปิดสำรวจเดิม (ไทย)
                <input
                  type="datetime-local"
                  step="0.001"
                  disabled={Boolean(policy?.surveyOpenedAt)}
                  value={opening}
                  onChange={(e) => setOpening(e.target.value)}
                />
              </label>
              <label>
                เวลาสิ้นสุดงานจริง (ไทย)
                <input
                  type="datetime-local"
                  step="0.001"
                  disabled={Boolean(policy?.actualEndsAt)}
                  value={eventEnd}
                  onChange={(e) => setEventEnd(e.target.value)}
                />
              </label>
              <label>
                เวลาประกาศยกเลิกจริง (ไทย)
                <input
                  type="datetime-local"
                  step="0.001"
                  disabled={Boolean(policy?.cancellationAnnouncedAt)}
                  value={cancelledAt}
                  onChange={(e) => setCancelledAt(e.target.value)}
                />
              </label>
            </div>
            <button className="org-btn-primary" disabled={busy}>
              บันทึกสถานะและกำหนดลบ
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
