"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  Play,
  Eye,
  Trophy,
  Target,
  BarChart3,
  Zap,
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

/* ─── Helpers ─── */
const GRADE_MAP = [
  { min: 90, grade: "A",  hex: "#16a34a" },
  { min: 80, grade: "B+", hex: "#2563eb" },
  { min: 70, grade: "B",  hex: "#7c3aed" },
  { min: 60, grade: "C+", hex: "#d97706" },
  { min: 50, grade: "C",  hex: "#ea580c" },
  { min: 0,  grade: "D",  hex: "#dc2626" },
];
const getGrade = (score) => GRADE_MAP.find((g) => score >= g.min) ?? GRADE_MAP.at(-1);

const fmtDate = (d) => {
  if (!d) return "N/A";
  try { return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); }
  catch { return d; }
};

const fmtDur = (min) => {
  if (min == null || isNaN(min) || typeof min !== "number") return "N/A";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};

function normalizeAssessment(api, sub = null) {
  const submitted = api.has_submitted || false;
  const score     = sub ? sub.total_score : null;
  return {
    id:           api.id || "",
    courseId:     api.course_id != null ? String(api.course_id) : "",
    title:        api.title || "Assessment",
    description:  api.description || "",
    level:        api.level || "Medium",
    duration:     fmtDur(api.duration || null),
    questionCount:api.question_count || api.total_score || "—",
    passingScore: api.passing_score ?? 50,
    isCompleted:  submitted,
    hasAttempt:   submitted,
    score,
    grade:        score !== null ? getGrade(score) : null,
    completedAt:  sub?.submitted_at ? fmtDate(sub.submitted_at) : "N/A",
    attemptId:    sub?.submission_id || null,
    isPublished:  api.status === "published" || api.is_published === true,
  };
}

/* ─── Design System ─── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap');

  :root {
    --bg:         #f4f6fb;
    --surface:    #ffffff;
    --surface-2:  #f1f4fa;
    --border:     #e4e8f2;
    --border-2:   #cdd4e8;
    --ink:        #0f172a;
    --ink-2:      #334155;
    --ink-3:      #64748b;
    --ink-4:      #94a3b8;
    --blue:       #2563eb;
    --blue-d:     #1d4ed8;
    --blue-s:     #eff6ff;
    --blue-sm:    #bfdbfe;
    --green:      #16a34a;
    --green-s:    #f0fdf4;
    --green-sm:   #bbf7d0;
    --orange:     #ea580c;
    --orange-s:   #fff7ed;
    --orange-sm:  #fed7aa;
    --violet:     #7c3aed;
    --violet-s:   #f5f3ff;
    --violet-sm:  #ddd6fe;
    --red:        #dc2626;
    --red-s:      #fef2f2;
    --shadow-xs:  0 1px 3px rgba(0,0,0,.05);
    --shadow-sm:  0 2px 10px rgba(0,0,0,.07),0 1px 3px rgba(0,0,0,.04);
    --shadow-md:  0 6px 24px rgba(0,0,0,.09),0 2px 8px rgba(0,0,0,.05);
    --r:          14px;
    --r-sm:       9px;
    --r-xs:       6px;
    --font:       'Plus Jakarta Sans', sans-serif;
    --mono:       'JetBrains Mono', monospace;
    --ease:       cubic-bezier(.4,0,.2,1);
  }

  .ap * { font-family: var(--font); box-sizing: border-box; }
  .ap {
    padding: 0 0 4rem;
    background: var(--bg);
    min-height: 100vh;
  }

  /* ── STATS ── */
  .ap-stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: .875rem;
    margin-bottom: 2rem;
  }
  @media(min-width:640px) { .ap-stats { grid-template-columns: repeat(4,1fr); } }

  .ap-stat {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: var(--r);
    padding: 1.125rem 1.125rem 1rem;
    box-shadow: var(--shadow-xs);
    display: flex; flex-direction: column; gap: .2rem;
    position: relative; overflow: hidden;
    transition: box-shadow .18s var(--ease), transform .18s var(--ease);
    cursor: default;
  }
  .ap-stat:hover { box-shadow: var(--shadow-sm); transform: translateY(-1px); }

  .ap-stat-bar {
    position: absolute; top: 0; left: 0; right: 0;
    height: 3.5px; border-radius: 99px 99px 0 0;
  }
  .ap-stat-icon {
    width: 36px; height: 36px; border-radius: var(--r-xs);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; margin-bottom: .5rem;
  }
  .ap-stat-label {
    font-size: .6875rem; font-weight: 700;
    letter-spacing: .07em; text-transform: uppercase; color: var(--ink-4);
  }
  .ap-stat-num  { font-size: 2rem; font-weight: 800; line-height: 1; color: var(--ink); }
  .ap-stat-sub  { font-size: .75rem; color: var(--ink-4); margin-top: .15rem; }

  /* ── SECTION ── */
  .ap-section       { margin-bottom: 2.5rem; }
  .ap-section-head  {
    display: flex; align-items: center; gap: .625rem;
    margin-bottom: 1.125rem;
  }
  .ap-section-icon  {
    width: 32px; height: 32px; border-radius: var(--r-xs);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .ap-section-title  { font-size: 1.0625rem; font-weight: 800; color: var(--ink); flex: 1; }
  .ap-section-badge  {
    font-size: .75rem; font-weight: 700;
    padding: .2rem .625rem; border-radius: 99px; flex-shrink: 0;
  }

  /* ── CARD GRID ── */
  .ap-grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
  @media(min-width:640px)  { .ap-grid { grid-template-columns: repeat(2,1fr); } }
  @media(min-width:1000px) { .ap-grid { grid-template-columns: repeat(3,1fr); } }

  /* ── CARD ── */
  .ap-card {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: var(--r);
    box-shadow: var(--shadow-xs);
    display: flex; flex-direction: column;
    overflow: hidden;
    transition: box-shadow .18s var(--ease), transform .18s var(--ease), border-color .18s var(--ease);
  }
  .ap-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
    border-color: var(--border-2);
  }

  .ap-card-stripe { height: 4px; flex-shrink: 0; }

  .ap-card-body {
    padding: 1.125rem 1.125rem .875rem;
    flex: 1; display: flex; flex-direction: column; gap: .625rem;
  }

  .ap-card-row {
    display: flex; align-items: flex-start;
    justify-content: space-between; gap: .625rem;
  }
  .ap-card-title {
    font-size: .9375rem; font-weight: 700;
    color: var(--ink); line-height: 1.4; flex: 1;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }
  .ap-diff-pill {
    font-size: .625rem; font-weight: 800; letter-spacing: .07em;
    text-transform: uppercase; padding: .2rem .5rem;
    border-radius: 99px; border: 1.5px solid; flex-shrink: 0;
    white-space: nowrap;
  }

  .ap-card-desc {
    font-size: .8125rem; color: var(--ink-3); line-height: 1.55;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .ap-meta-row { display: flex; flex-wrap: wrap; gap: .375rem; }
  .ap-chip {
    display: inline-flex; align-items: center; gap: .25rem;
    font-size: .6875rem; font-weight: 600; padding: .2rem .5rem;
    border-radius: 99px; background: var(--surface-2);
    color: var(--ink-3); border: 1px solid var(--border); white-space: nowrap;
  }
  .ap-chip.blue   { background: var(--blue-s);   color: var(--blue);   border-color: var(--blue-sm); }
  .ap-chip.green  { background: var(--green-s);  color: var(--green);  border-color: var(--green-sm); }
  .ap-chip.orange { background: var(--orange-s); color: var(--orange); border-color: var(--orange-sm); }
  .ap-chip.violet { background: var(--violet-s); color: var(--violet); border-color: var(--violet-sm); }

  /* score ring */
  .ap-score-ring {
    width: 44px; height: 44px; border-radius: 99px;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    border: 2.5px solid; flex-shrink: 0; line-height: 1;
  }
  .ap-score-grade { font-family: var(--mono); font-size: .8125rem; font-weight: 700; }
  .ap-score-pct   { font-size: .5625rem; font-weight: 600; opacity: .7; margin-top: .05rem; }

  /* card footer */
  .ap-card-foot {
    padding: .875rem 1.125rem;
    border-top: 1px solid var(--border);
    background: var(--surface-2);
  }
  .ap-btn {
    width: 100%; display: flex; align-items: center;
    justify-content: center; gap: .375rem;
    padding: .65rem; border-radius: var(--r-sm); border: none; cursor: pointer;
    font-size: .875rem; font-weight: 700; font-family: var(--font);
    transition: .15s var(--ease);
  }
  .ap-btn.start {
    background: linear-gradient(130deg,#f97316,#ef4444);
    color: #fff; box-shadow: 0 2px 10px rgba(249,115,22,.28);
  }
  .ap-btn.start:hover { filter: brightness(1.07); box-shadow: 0 4px 18px rgba(249,115,22,.4); }
  .ap-btn.view {
    background: linear-gradient(130deg,var(--blue),var(--violet));
    color: #fff; box-shadow: 0 2px 10px rgba(37,99,235,.22);
  }
  .ap-btn.view:hover { filter: brightness(1.07); box-shadow: 0 4px 18px rgba(37,99,235,.38); }

  /* ── DIVIDER ── */
  .ap-divider { height: 1px; background: var(--border); margin: 2rem 0; }

  /* ── EMPTY ── */
  .ap-empty {
    background: var(--surface); border: 1.5px dashed var(--border-2);
    border-radius: var(--r); padding: 2.5rem 1.5rem; text-align: center;
  }
  .ap-empty-icon {
    width: 52px; height: 52px; border-radius: 99px;
    background: var(--surface-2); display: flex;
    align-items: center; justify-content: center;
    margin: 0 auto 1rem; color: var(--ink-4);
  }
  .ap-empty-title { font-size: .9375rem; font-weight: 700; color: var(--ink-2); margin-bottom: .375rem; }
  .ap-empty-sub   { font-size: .8125rem; color: var(--ink-4); max-width: 280px; margin: 0 auto; }

  /* ── LOADER ── */
  .ap-loader {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    min-height: 360px; gap: 1rem;
  }
  .ap-spinner {
    width: 44px; height: 44px; border-radius: 99px;
    border: 3px solid var(--border); border-top-color: var(--blue);
    animation: ap-spin .75s linear infinite;
  }
  @keyframes ap-spin { to { transform: rotate(360deg) } }
  .ap-loader-label { font-size: .9375rem; font-weight: 600; color: var(--ink-3); }

  /* ── ERROR ── */
  .ap-error {
    display: flex; align-items: center;
    justify-content: center; min-height: 360px;
  }
  .ap-error-box {
    background: var(--surface); border: 1.5px solid #fca5a5;
    border-radius: var(--r); padding: 2.5rem 2rem;
    text-align: center; max-width: 380px; box-shadow: var(--shadow-sm);
  }
  .ap-error-title { font-size: 1.0625rem; font-weight: 800; color: var(--ink); margin: .875rem 0 .5rem; }
  .ap-error-sub   { font-size: .875rem; color: var(--ink-3); margin-bottom: 1.25rem; line-height: 1.55; }
  .ap-btn-retry {
    padding: .6rem 1.75rem; border-radius: 99px; border: none; cursor: pointer;
    font-size: .875rem; font-weight: 700; font-family: var(--font);
    background: var(--red); color: #fff; transition: .15s var(--ease);
  }
  .ap-btn-retry:hover { filter: brightness(1.1); }

  @media(max-width:480px) { .ap-stat-num { font-size: 1.625rem; } }
`;

/* ─── Difficulty pill config ─── */
const DIFF_STYLE = {
  Hard:   { bg: "#fef2f2", color: "#dc2626", border: "#fca5a5" },
  Medium: { bg: "#fffbeb", color: "#d97706", border: "#fcd34d" },
  Easy:   { bg: "#f0fdf4", color: "#16a34a", border: "#86efac" },
};

/* ─── Animated counter ─── */
function Counter({ to, suffix = "" }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (to === 0) { setVal(0); return; }
    let cur = 0;
    const tick = () => {
      cur += Math.ceil((to - cur) / 6);
      if (cur >= to) { setVal(to); return; }
      setVal(cur);
      requestAnimationFrame(tick);
    };
    tick();
  }, [to]);
  return <>{val}{suffix}</>;
}

/* ─── Main Component ─── */
export function AssignmentsPage() {
  const [assignments, setAssignments] = useState({ upcoming: [], inProgress: [], completed: [] });
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  useEffect(() => { fetchAssignments(); }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true); setError(null);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required. Please login again.");

      const headers = { accept: "application/json", Authorization: `Bearer ${token}` };

      // 1) Fetch student's enrolled course IDs (only show assessments for enrolled courses)
      let enrolledCourseIds = new Set();
      try {
        const enrRes = await fetch(`${API_BASE_URL}/enrollments/me`, { headers });
        if (enrRes.ok) {
          const enrData = await enrRes.json();
          const enrollments = Array.isArray(enrData) ? enrData : enrData.enrollments || enrData.data || [];
          enrollments.forEach((e) => {
            const course = e.courses || e.course || {};
            const cid = course.id ?? e.course_id ?? e.courseId;
            if (cid) enrolledCourseIds.add(String(cid));
          });
        }
      } catch (e) { console.error("Enrollments fetch failed:", e); }

      const res = await fetch(`${API_BASE_URL}/assessments`, { headers });
      if (!res.ok) throw new Error(`Failed to fetch assessments: ${res.status}`);
      const data = await res.json();

      const raw = Array.isArray(data.assessments) ? data.assessments
                : Array.isArray(data.data)        ? data.data
                : [];

      // 2) Fetch submissions, keyed by assessment_id (latest win)
      let subMap = {};
      try {
        const subRes = await fetch(`${API_BASE_URL}/assessments/my-submissions`, { headers });
        if (subRes.ok) {
          const subData = await subRes.json();
          const subs = Array.isArray(subData)             ? subData
                     : Array.isArray(subData.submissions) ? subData.submissions
                     : Array.isArray(subData.data)        ? subData.data
                     : [];
          subs.forEach((s) => {
            const aid = s.assessment_id;
            if (!subMap[aid] || new Date(s.submitted_at) > new Date(subMap[aid].submitted_at)) {
              subMap[aid] = s;
            }
          });
        }
      } catch (e) { console.error("Submissions fetch failed:", e); }

      const normalized = raw.map((a) => normalizeAssessment(a, subMap[a.id] || null));

      // 3) Only show assessments for enrolled courses AND (published OR already attempted)
      const visible = normalized.filter((a) => {
        const isEnrolled = !a.courseId || enrolledCourseIds.has(a.courseId);
        if (!isEnrolled) return false;
        return a.isPublished || (a.hasAttempt && !a.isPublished);
      });

      const cats = { upcoming: [], inProgress: [], completed: [] };
      visible.forEach((a) => (a.isCompleted ? cats.completed : cats.upcoming).push(a));
      setAssignments(cats);
    } catch (err) {
      setError(err.message || "Failed to fetch assessments");
      setAssignments({ upcoming: [], inProgress: [], completed: [] });
    } finally {
      setLoading(false);
    }
  };

  const avgScore = () => {
    const scores = assignments.completed.map((a) => a.score).filter((s) => s != null);
    if (!scores.length) return 0;
    return Math.round(scores.reduce((s, v) => s + v, 0) / scores.length);
  };

  /* ── Loading ── */
  if (loading) return (
    <div><style>{STYLES}</style>
      <div className="ap-loader">
        <div className="ap-spinner" />
        <span className="ap-loader-label">Loading assignments…</span>
      </div>
    </div>
  );

  /* ── Error ── */
  if (error) return (
    <div><style>{STYLES}</style>
      <div className="ap-error">
        <div className="ap-error-box">
          <AlertCircle size={36} style={{ color: "#dc2626", margin: "0 auto" }} />
          <div className="ap-error-title">Couldn't load assignments</div>
          <div className="ap-error-sub">{error}</div>
          <button className="ap-btn-retry" onClick={fetchAssignments}>Try Again</button>
        </div>
      </div>
    </div>
  );

  const total  = assignments.upcoming.length + assignments.completed.length;
  const avg    = avgScore();
  const avgGrd = avg > 0 ? getGrade(avg) : null;

  const STATS = [
    {
      label: "Upcoming",   val: assignments.upcoming.length,
      sub: "Not yet started",
      icon: <Zap size={17} style={{ color: "#ea580c" }} />, iconBg: "#fff7ed",
      bar: "linear-gradient(90deg,#f97316,#ef4444)",
    },
    {
      label: "In Progress", val: assignments.inProgress.length,
      sub: "Started, not done",
      icon: <Clock size={17} style={{ color: "#2563eb" }} />, iconBg: "#eff6ff",
      bar: "linear-gradient(90deg,#3b82f6,#8b5cf6)",
    },
    {
      label: "Completed",  val: assignments.completed.length,
      sub: `of ${total} total`,
      icon: <CheckCircle2 size={17} style={{ color: "#16a34a" }} />, iconBg: "#f0fdf4",
      bar: "linear-gradient(90deg,#22c55e,#10b981)",
    },
    {
      label: "Avg Score",  val: avg, suffix: "%",
      sub: avgGrd ? `Grade ${avgGrd.grade}` : "No data yet",
      icon: <Trophy size={17} style={{ color: "#7c3aed" }} />, iconBg: "#f5f3ff",
      bar: "linear-gradient(90deg,#8b5cf6,#ec4899)",
    },
  ];

  return (
    <div className="ap">
      <style>{STYLES}</style>

      {/* ── STATS ── */}
      <div className="ap-stats">
        {STATS.map((s) => (
          <div key={s.label} className="ap-stat">
            <div className="ap-stat-bar" style={{ background: s.bar }} />
            <div className="ap-stat-icon" style={{ background: s.iconBg }}>{s.icon}</div>
            <div className="ap-stat-label">{s.label}</div>
            <div className="ap-stat-num"><Counter to={s.val} suffix={s.suffix || ""} /></div>
            <div className="ap-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── UPCOMING ── */}
      <div className="ap-section">
        <div className="ap-section-head">
          <div className="ap-section-icon" style={{ background: "#fff7ed" }}>
            <Calendar size={16} style={{ color: "#ea580c" }} />
          </div>
          <span className="ap-section-title">Upcoming Assignments</span>
          <span className="ap-section-badge" style={{ background: "#fff7ed", color: "#ea580c" }}>
            {assignments.upcoming.length}
          </span>
        </div>

        {assignments.upcoming.length === 0 ? (
          <div className="ap-empty">
            <div className="ap-empty-icon"><Calendar size={22} /></div>
            <div className="ap-empty-title">All caught up!</div>
            <div className="ap-empty-sub">No upcoming assignments. New ones will appear here when assigned.</div>
          </div>
        ) : (
          <div className="ap-grid">
            {assignments.upcoming.map((a) => {
              const diff = DIFF_STYLE[a.level] || DIFF_STYLE.Medium;
              return (
                <div key={a.id} className="ap-card">
                  <div className="ap-card-stripe" style={{ background: "linear-gradient(90deg,#f97316,#ef4444)" }} />
                  <div className="ap-card-body">
                    <div className="ap-card-row">
                      <div className="ap-card-title">{a.title}</div>
                      <span className="ap-diff-pill" style={{ background: diff.bg, color: diff.color, borderColor: diff.border }}>
                        {a.level}
                      </span>
                    </div>

                    {a.description && <div className="ap-card-desc">{a.description}</div>}

                    <div className="ap-meta-row">
                      {a.duration !== "N/A" && (
                        <span className="ap-chip orange"><Clock size={10} />{a.duration}</span>
                      )}
                      {a.questionCount !== "—" && (
                        <span className="ap-chip"><FileText size={10} />{a.questionCount} Qs</span>
                      )}
                      {/* <span className="ap-chip">
                        <Target size={10} />Pass: {a.passingScore}%
                      </span> */}
                    </div>
                  </div>

                  <div className="ap-card-foot">
                    <button
                      className="ap-btn start"
                      onClick={() => a.id && (window.location.href = `/student/dashboard/assessment/${a.id}`)}
                    >
                      <Play size={14} /> Start Assessment
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="ap-divider" />

      {/* ── COMPLETED ── */}
      <div className="ap-section">
        <div className="ap-section-head">
          <div className="ap-section-icon" style={{ background: "#f0fdf4" }}>
            <CheckCircle2 size={16} style={{ color: "#16a34a" }} />
          </div>
          <span className="ap-section-title">Completed</span>
          <span className="ap-section-badge" style={{ background: "#f0fdf4", color: "#16a34a" }}>
            {assignments.completed.length}
          </span>
        </div>

        {assignments.completed.length === 0 ? (
          <div className="ap-empty">
            <div className="ap-empty-icon"><CheckCircle2 size={22} /></div>
            <div className="ap-empty-title">Nothing completed yet</div>
            <div className="ap-empty-sub">Finished assessments will show up here with your scores.</div>
          </div>
        ) : (
          <div className="ap-grid">
            {assignments.completed.map((a) => {
              const scoreNum  = a.score ?? 0;
              const gradeInfo = a.grade || getGrade(scoreNum);
              const alphaHex  = `${gradeInfo.hex}18`;
              const borderHex = `${gradeInfo.hex}55`;
              return (
                <div key={a.id} className="ap-card">
                  <div className="ap-card-stripe" style={{ background: "linear-gradient(90deg,#22c55e,#10b981)" }} />
                  <div className="ap-card-body">
                    <div className="ap-card-row">
                      <div className="ap-card-title">{a.title}</div>
                    </div>

                    {a.description && <div className="ap-card-desc">{a.description}</div>}

                    <div className="ap-meta-row">
                      {a.duration !== "N/A" && (
                        <span className="ap-chip blue"><Clock size={10} />{a.duration}</span>
                      )}
                      {a.completedAt !== "N/A" && (
                        <span className="ap-chip green"><CheckCircle2 size={10} />{a.completedAt}</span>
                      )}
                    </div>
                  </div>

                  <div className="ap-card-foot">
                    <button
                      className="ap-btn view"
                      onClick={() =>
                        a.attemptId &&
                        (window.location.href = `/student/dashboard/checkAssessmentResult?submission_id=${a.attemptId}`)
                      }
                    >
                      <Eye size={14} /> View Results
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}