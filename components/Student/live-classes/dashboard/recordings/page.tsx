"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/Student/dashboard-layout";
import {
  Video,
  CalendarDays,
  Clock,
  Loader2,
  X,
  Search,
  ChevronDown,
  PlayCircle,
  Film,
  AlertCircle,
  Filter,
  RotateCcw,
} from "lucide-react";
import { format, parseISO } from "date-fns";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

/* ─── Types ─── */
interface Recording {
  file_id?: string;
  file_name?: string;
  recording_type?: string;
  file_size?: number;
  file_type?: string;
  status?: string;
  firebase_status?: string;
  firebase_url?: string;
  meeting_id?: string;
  recording_start?: string;
  recording_start_time?: string;
  file_created_time?: string;
  created_time?: string;
  date?: string;
  start_time?: string;
}

interface LiveClass {
  id?: string;
  session_id?: string;
  meeting_id?: string;
  title?: string;
  topic?: string;
  course_title?: string;
  course_id?: string;
  course_image?: string;
  instructor?: string;
  duration?: number;
  duration_minutes?: number;
  start_time?: string;
  join_url?: string;
}

interface CourseOption {
  course_id: string;
  course_title: string;
}

/* ─── Design Tokens ─── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap');

  :root {
    --bg:        #f6f7fb;
    --surface:   #ffffff;
    --surface-2: #f0f2f8;
    --border:    #e4e7f0;
    --border-2:  #d0d5e8;
    --ink:       #111827;
    --ink-2:     #374151;
    --ink-3:     #6b7280;
    --ink-4:     #9ca3af;
    --blue:      #3b5bdb;
    --blue-2:    #2f4ac2;
    --blue-light:#eef2ff;
    --blue-mid:  #c5d0fa;
    --green:     #0f9b5a;
    --green-light:#e6f9f0;
    --amber:     #d97706;
    --amber-light:#fef3c7;
    --red:       #dc2626;
    --red-light: #fee2e2;
    --shadow-xs: 0 1px 3px rgba(0,0,0,.06);
    --shadow-sm: 0 2px 10px rgba(0,0,0,.07),0 1px 3px rgba(0,0,0,.04);
    --shadow-md: 0 6px 24px rgba(0,0,0,.09),0 2px 8px rgba(0,0,0,.05);
    --shadow-lg: 0 12px 48px rgba(0,0,0,.12),0 4px 16px rgba(0,0,0,.06);
    --r:         12px;
    --r-sm:      8px;
    --r-xs:      6px;
    --font:      'Sora', sans-serif;
    --mono:      'IBM Plex Mono', monospace;
    --transition: .18s cubic-bezier(.4,0,.2,1);
  }

  .rp * { font-family: var(--font); box-sizing: border-box; }
  .rp {
    min-height: 100vh;
    background: var(--bg);
    padding: 1.5rem;
  }

  /* ── PAGE HEADER ── */
  .rp-header {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--r);
    box-shadow: var(--shadow-sm);
    padding: 1.5rem;
    margin-bottom: 1.25rem;
  }
  .rp-header-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1.125rem;
  }
  .rp-header-icon {
    width: 44px; height: 44px;
    border-radius: var(--r-sm);
    background: var(--blue-light);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .rp-header-text { flex: 1; min-width: 0; }
  .rp-page-title {
    font-size: 1.375rem; font-weight: 800;
    color: var(--ink); line-height: 1.25;
  }
  .rp-page-sub {
    font-size: .875rem; color: var(--ink-3);
    margin-top: .25rem;
  }

  /* ── FILTER BAR ── */
  .rp-filter-bar {
    display: flex; flex-wrap: wrap; align-items: center;
    gap: .625rem;
  }
  .rp-filter-group {
    position: relative; flex: 1; min-width: 160px; max-width: 260px;
  }
  .rp-filter-icon {
    position: absolute; left: .75rem; top: 50%;
    transform: translateY(-50%);
    color: var(--ink-4); pointer-events: none;
    display: flex; align-items: center;
  }
  .rp-select, .rp-date-input {
    width: 100%; height: 38px;
    padding: 0 2.25rem 0 2.25rem;
    border: 1.5px solid var(--border);
    border-radius: var(--r-sm);
    background: var(--surface);
    font-size: .8125rem; font-family: var(--font);
    color: var(--ink-2); font-weight: 500;
    outline: none; appearance: none;
    transition: var(--transition);
    cursor: pointer;
  }
  .rp-select:focus, .rp-date-input:focus {
    border-color: var(--blue);
    box-shadow: 0 0 0 3px rgba(59,91,219,.12);
  }
  .rp-select-arrow {
    position: absolute; right: .75rem; top: 50%;
    transform: translateY(-50%);
    color: var(--ink-4); pointer-events: none;
  }

  .rp-active-filter-pill {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .25rem .625rem .25rem .75rem;
    background: var(--blue-light);
    border: 1px solid var(--blue-mid);
    border-radius: 99px;
    font-size: .75rem; font-weight: 600; color: var(--blue);
  }
  .rp-pill-x {
    display: flex; align-items: center; justify-content: center;
    width: 16px; height: 16px; border-radius: 99px;
    background: var(--blue-mid); border: none; cursor: pointer;
    color: var(--blue); transition: var(--transition);
    padding: 0;
  }
  .rp-pill-x:hover { background: var(--blue); color: #fff; }

  .rp-btn-clear {
    display: inline-flex; align-items: center; gap: .3rem;
    padding: .45rem .875rem; border-radius: 99px;
    border: 1.5px solid var(--border-2);
    background: var(--surface); color: var(--ink-3);
    font-size: .8125rem; font-weight: 600; font-family: var(--font);
    cursor: pointer; transition: var(--transition);
  }
  .rp-btn-clear:hover { border-color: var(--blue); color: var(--blue); background: var(--blue-light); }

  /* ── STATS BAR ── */
  .rp-stats {
    display: flex; gap: .75rem; margin-bottom: 1.25rem; flex-wrap: wrap;
  }
  .rp-stat-chip {
    display: inline-flex; align-items: center; gap: .375rem;
    padding: .4rem .875rem; border-radius: 99px;
    background: var(--surface); border: 1px solid var(--border);
    font-size: .8125rem; font-weight: 600; color: var(--ink-2);
    box-shadow: var(--shadow-xs);
  }
  .rp-stat-chip-dot {
    width: 8px; height: 8px; border-radius: 99px; flex-shrink: 0;
  }

  /* ── LESSON CARD ── */
  .rp-lesson-list { display: flex; flex-direction: column; gap: 1rem; }

  .rp-lesson {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: var(--r);
    box-shadow: var(--shadow-xs);
    overflow: hidden;
    transition: var(--transition);
  }
  .rp-lesson:hover {
    border-color: var(--blue-mid);
    box-shadow: var(--shadow-sm);
  }

  .rp-lesson-head {
    padding: 1.125rem 1.25rem;
    display: flex; align-items: flex-start; gap: 1rem;
    border-bottom: 1px solid var(--border);
    background: linear-gradient(90deg, #f8f9ff 0%, var(--surface) 100%);
  }
  .rp-lesson-num {
    width: 36px; height: 36px; border-radius: var(--r-sm);
    background: var(--blue); color: #fff;
    font-size: .875rem; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .rp-lesson-info { flex: 1; min-width: 0; }
  .rp-lesson-title {
    font-size: 1rem; font-weight: 700; color: var(--ink);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .rp-lesson-instructor {
    font-size: .8125rem; color: var(--ink-3); margin-top: .15rem;
  }
  .rp-lesson-meta {
    display: flex; flex-wrap: wrap; align-items: center;
    gap: .5rem; margin-top: .5rem;
  }
  .rp-meta-chip {
    display: inline-flex; align-items: center; gap: .25rem;
    font-size: .6875rem; font-weight: 600;
    padding: .175rem .5rem; border-radius: 99px;
    background: var(--surface-2); color: var(--ink-3);
    border: 1px solid var(--border);
  }
  .rp-meta-chip.course {
    background: var(--blue-light); color: var(--blue);
    border-color: var(--blue-mid);
  }

  .rp-lesson-body { padding: 1.125rem 1.25rem; }

  /* ── RECORDING GRID ── */
  .rp-rec-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: .75rem;
  }

  .rp-rec-card {
    border: 1.5px solid var(--border);
    border-radius: var(--r-sm);
    background: var(--surface);
    padding: 1rem;
    display: flex; flex-direction: column; gap: .75rem;
    transition: var(--transition);
    position: relative;
    overflow: hidden;
  }
  .rp-rec-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--blue), #818cf8);
    opacity: 0;
    transition: var(--transition);
  }
  .rp-rec-card:hover {
    border-color: var(--blue-mid);
    box-shadow: var(--shadow-sm);
    transform: translateY(-1px);
  }
  .rp-rec-card:hover::before { opacity: 1; }

  .rp-rec-icon-wrap {
    width: 40px; height: 40px; border-radius: var(--r-xs);
    background: var(--blue); display: flex;
    align-items: center; justify-content: center; flex-shrink: 0;
  }
  .rp-rec-name {
    font-size: .875rem; font-weight: 700; color: var(--ink);
    overflow: hidden; text-overflow: ellipsis;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
  }
  .rp-rec-type {
    display: inline-block;
    font-size: .6875rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: .06em; color: var(--blue);
    background: var(--blue-light); padding: .15rem .5rem;
    border-radius: 99px; border: 1px solid var(--blue-mid);
  }
  .rp-rec-actions {
    display: flex; gap: .5rem; margin-top: auto;
    padding-top: .625rem; border-top: 1px solid var(--border);
  }
  .rp-btn-watch {
    flex: 1; display: flex; align-items: center; justify-content: center; gap: .35rem;
    padding: .5rem; border-radius: var(--r-xs); border: none; cursor: pointer;
    font-size: .8125rem; font-weight: 700; font-family: var(--font);
    background: var(--blue); color: #fff; transition: var(--transition);
  }
  .rp-btn-watch:hover { background: var(--blue-2); box-shadow: 0 2px 10px rgba(59,91,219,.3); }

  .rp-processing {
    display: flex; align-items: center; justify-content: center; gap: .5rem;
    padding: .5rem; border-radius: var(--r-xs);
    background: var(--amber-light); border: 1px solid #fde68a;
    font-size: .75rem; font-weight: 600; color: var(--amber);
    margin-top: auto;
  }

  /* ── EMPTY STATES ── */
  .rp-empty {
    text-align: center; padding: 3rem 1.5rem;
    background: var(--surface); border: 1.5px dashed var(--border-2);
    border-radius: var(--r);
  }
  .rp-empty-icon {
    width: 56px; height: 56px; border-radius: 99px;
    background: var(--surface-2); display: flex;
    align-items: center; justify-content: center;
    margin: 0 auto 1rem; color: var(--ink-4);
  }
  .rp-empty-title { font-size: 1rem; font-weight: 700; color: var(--ink-2); margin-bottom: .375rem; }
  .rp-empty-sub   { font-size: .875rem; color: var(--ink-4); max-width: 320px; margin: 0 auto; }

  .rp-no-rec {
    text-align: center; padding: 1.75rem;
    background: var(--surface-2); border-radius: var(--r-sm);
    font-size: .875rem; color: var(--ink-4); font-weight: 500;
    border: 1px dashed var(--border-2);
  }

  /* ── LOADER ── */
  .rp-loader {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 5rem 0; gap: 1rem;
  }
  .rp-spinner {
    width: 40px; height: 40px; border-radius: 99px;
    border: 3px solid var(--border); border-top-color: var(--blue);
    animation: rp-spin .75s linear infinite;
  }
  @keyframes rp-spin { to { transform: rotate(360deg) } }
  .rp-loader-text { font-size: .875rem; color: var(--ink-3); font-weight: 500; }

  /* ── VIDEO MODAL ── */
  .rp-overlay {
    position: fixed; inset: 0; z-index: 60;
    background: rgba(10,14,26,.75);
    backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
    animation: rp-fade-in .2s ease;
  }
  @keyframes rp-fade-in { from { opacity: 0 } to { opacity: 1 } }

  .rp-modal {
    background: var(--surface); border-radius: var(--r);
    box-shadow: var(--shadow-lg); width: 100%; max-width: 900px;
    max-height: 92vh; overflow: hidden;
    display: flex; flex-direction: column;
    animation: rp-slide-up .22s cubic-bezier(.4,0,.2,1);
  }
  @keyframes rp-slide-up { from { transform: translateY(16px); opacity: 0 } to { transform: none; opacity: 1 } }

  .rp-modal-head {
    padding: 1.125rem 1.25rem;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
    flex-shrink: 0;
  }
  .rp-modal-title { font-size: 1.0625rem; font-weight: 800; color: var(--ink); }
  .rp-modal-sub   { font-size: .8125rem; color: var(--ink-3); margin-top: .2rem; }
  .rp-modal-x {
    width: 32px; height: 32px; border-radius: 99px;
    border: none; cursor: pointer; background: var(--surface-2);
    color: var(--ink-3); display: flex;
    align-items: center; justify-content: center;
    transition: var(--transition); flex-shrink: 0;
  }
  .rp-modal-x:hover { background: var(--red-light); color: var(--red); }

  .rp-modal-body { padding: 1.25rem; overflow-y: auto; flex: 1; }
  .rp-video-container {
    border-radius: var(--r-sm); overflow: hidden;
    background: #000; margin-bottom: 1rem;
  }
  .rp-modal-actions { display: flex; gap: .625rem; }
  .rp-btn-modal-close {
    flex: 1; display: flex; align-items: center; justify-content: center;
    padding: .65rem; border-radius: var(--r-sm);
    border: 1.5px solid var(--border-2); cursor: pointer;
    font-size: .875rem; font-weight: 700; font-family: var(--font);
    background: var(--surface); color: var(--ink-2); transition: var(--transition);
  }
  .rp-btn-modal-close:hover { background: var(--surface-2); }

  @media (max-width: 600px) {
    .rp { padding: 1rem; }
    .rp-rec-grid { grid-template-columns: 1fr 1fr; }
    .rp-lesson-title { font-size: .9375rem; }
  }
  @media (max-width: 400px) {
    .rp-rec-grid { grid-template-columns: 1fr; }
  }
`;

/* ─── Helpers ─── */
function getRecordingDate(rec: Recording): number {
  const raw =
    rec.recording_start ||
    rec.recording_start_time ||
    rec.file_created_time ||
    rec.created_time ||
    rec.date ||
    rec.start_time;
  if (!raw) return 0;
  try { return new Date(raw).getTime(); } catch { return 0; }
}

function expandLiveSessions(sessionsOrMeetings: any[]): any[] {
  const out: any[] = [];
  for (const item of sessionsOrMeetings || []) {
    const sessionDates = item.session_dates;
    if (Array.isArray(sessionDates) && sessionDates.length > 0) {
      sessionDates.forEach((dateOrObj: any, idx: number) => {
        const startTime =
          typeof dateOrObj === "string"
            ? dateOrObj
            : dateOrObj?.session_start_time ?? dateOrObj?.start_time ?? item.start_time;
        out.push({
          ...item,
          id: dateOrObj?.id || `${item.meeting_id || item.id}-${startTime}-${idx}`,
          session_id: dateOrObj?.id,
          start_time: startTime,
          join_url: item.join_url,
          meeting_id: item.meeting_id,
        });
      });
    } else if (Array.isArray(item.sessions) && item.sessions.length > 0) {
      item.sessions.forEach((s: any) => {
        out.push({
          ...item,
          id: s.id || item.id,
          session_id: s.id,
          start_time: s.session_start_time || s.start_time || item.start_time,
          join_url: s.join_url || item.join_url,
          meeting_id: s.meeting_id || item.meeting_id,
        });
      });
    } else {
      out.push(item);
    }
  }
  return out;
}

/* ─── Component ─── */
export default function RecordingsPage() {
  const [allClasses, setAllClasses] = useState<LiveClass[]>([]);
  const [recordings, setRecordings] = useState<Record<string, Recording[]>>({});
  const [loadingRecordings, setLoadingRecordings] = useState<Record<string, boolean>>({});
  const [courseOptions, setCourseOptions] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  // Modal
  const [selectedVideo, setSelectedVideo] = useState<Recording | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  /* ── Fetch recordings (bulk) ── */
  const fetchRecordingsBulk = useCallback(
    async (meetingIds: string[], token: string, courseId?: string) => {
      if (!meetingIds.length) return;

      meetingIds.forEach((id) =>
        setLoadingRecordings((prev) => ({ ...prev, [id]: true }))
      );

      try {
        const params = new URLSearchParams();
        params.append("user_email", "admin@mylanguageguru.com");
        const year = new Date().getFullYear();
        params.append("date_from", `${year}-01-01`);
        params.append("date_to", `${year}-12-31`);
        meetingIds.forEach((id) => params.append("meeting_ids", id));
        if (courseId) params.append("course_id", courseId);

        const res = await fetch(
          `${API_BASE_URL}/zoom/zoom/meetings/mp4_with_pass_bulk?${params}`,
          { headers: { Authorization: `Bearer ${token}`, accept: "application/json" } }
        );

        if (!res.ok) { console.warn("Bulk recordings fetch failed"); return; }

        const data = await res.json();
        if (Array.isArray(data.mp4_files)) {
          const byMeeting: Record<string, Recording[]> = {};
          data.mp4_files.forEach((file: Recording) => {
            const mid = file.meeting_id ?? "";
            if (!byMeeting[mid]) byMeeting[mid] = [];
            byMeeting[mid].push(file);
          });
          // Replace recordings state entirely to avoid stale data
          setRecordings(byMeeting);
        }
      } catch (err) {
        console.error("Error fetching bulk recordings:", err);
      } finally {
        meetingIds.forEach((id) =>
          setLoadingRecordings((prev) => ({ ...prev, [id]: false }))
        );
      }
    },
    []
  );

  /* ── Fetch live classes ── */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const token =
          localStorage.getItem("access_token") ||
          localStorage.getItem("authToken");
        if (!token) throw new Error("Authentication required.");

        const res = await fetch(`${API_BASE_URL}/zoom/student/live-sessions`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });

        if (!res.ok) {
          if (res.status === 404) { setAllClasses([]); return; }
          throw new Error(`Failed to fetch live classes: ${res.status}`);
        }

        const data = await res.json();
        const courses: any[] = data.courses || [];

        if (cancelled) return;

        setCourseOptions(
          courses.map((c: any) => ({ course_id: c.course_id, course_title: c.course_title }))
        );

        let classesArray: LiveClass[] = [];
        courses.forEach((course: any) => {
          const expanded = expandLiveSessions(course.live_sessions);
          expanded.forEach((session: any) => {
            classesArray.push({
              ...session,
              course_title: course.course_title,
              course_id: course.course_id,
              course_image: course.course_image,
              title: session.topic || session.title,
              instructor: session.instructor,
              duration: session.duration_minutes || session.duration,
              meeting_id: session.meeting_id,
            });
          });
        });

        // Sort ascending (oldest first)
        classesArray.sort((a, b) => {
          if (!a.start_time && !b.start_time) return 0;
          if (!a.start_time) return 1;
          if (!b.start_time) return -1;
          try {
            return parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime();
          } catch { return 0; }
        });

        setAllClasses(classesArray);

        // Determine which meetings to fetch recordings for
        const targetClasses = selectedCourseId
          ? classesArray.filter((c) => c.course_id === selectedCourseId)
          : classesArray;

        const uniqueIds = [
          ...new Set(targetClasses.map((c) => c.meeting_id).filter(Boolean) as string[]),
        ];

        if (uniqueIds.length > 0) {
          await fetchRecordingsBulk(uniqueIds, token, selectedCourseId || undefined);
        } else {
          setRecordings({});
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load recordings");
          setAllClasses([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [fetchRecordingsBulk, selectedCourseId]);

  /* ── Derived: filtered lesson list ── */
  const filteredLessons = allClasses.filter((lesson) => {
    if (!lesson.start_time) return false;

    let lessonDateStr: string;
    try { lessonDateStr = format(parseISO(lesson.start_time), "yyyy-MM-dd"); }
    catch { return false; }

    // Hide future sessions
    if (lessonDateStr > todayStr) return false;

    // Course filter (handled server-side too, but guard here)
    if (selectedCourseId && lesson.course_id !== selectedCourseId) return false;

    // Date filter
    if (selectedDate && lessonDateStr !== selectedDate) return false;

    return true;
  });

  /* ── Stats ── */
  const totalRecordingCount = Object.values(recordings).reduce(
    (sum, arr) => sum + arr.length, 0
  );
  const lessonsWithRecordings = filteredLessons.filter(
    (l) => l.meeting_id && recordings[l.meeting_id]?.length
  ).length;

  /* ── Handlers ── */
  const clearFilters = () => { setSelectedDate(""); setSelectedCourseId(""); };
  const hasFilters = Boolean(selectedDate || selectedCourseId);

  const openVideo = (video: Recording) => setSelectedVideo(video);
  const closeVideo = () => {
    videoRef.current?.pause();
    setSelectedVideo(null);
  };

  /* ─────────────────────────── RENDER ─────────────────────────── */
  return (
    <DashboardLayout mode="live">
      <style>{STYLES}</style>
      <div className="rp">

        {/* ── PAGE HEADER ── */}
        <div className="rp-header">
          <div className="rp-header-top">
            <div style={{ display: "flex", alignItems: "center", gap: ".875rem" }}>
              <div className="rp-header-icon">
                <Film size={22} style={{ color: "var(--blue)" }} />
              </div>
              <div className="rp-header-text">
                <div className="rp-page-title">Lesson Recordings</div>
                <div className="rp-page-sub">Watch replays from your live sessions</div>
              </div>
            </div>

            {/* Filters — shown once data is loaded */}
            {!loading && allClasses.length > 0 && (
              <div className="rp-filter-bar">
                {/* Course select */}
                <div className="rp-filter-group">
                  <span className="rp-filter-icon"><Filter size={14} /></span>
                  <select
                    className="rp-select"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                  >
                    <option value="">All Courses</option>
                    {courseOptions.map((c) => (
                      <option key={c.course_id} value={c.course_id}>
                        {c.course_title}
                      </option>
                    ))}
                  </select>
                  <span className="rp-select-arrow"><ChevronDown size={14} /></span>
                </div>

                {/* Date picker */}
                <div className="rp-filter-group">
                  <span className="rp-filter-icon"><CalendarDays size={14} /></span>
                  <input
                    type="date"
                    className="rp-date-input"
                    value={selectedDate}
                    max={todayStr}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                  <span className="rp-select-arrow"><ChevronDown size={14} /></span>
                </div>

                {hasFilters && (
                  <button className="rp-btn-clear" onClick={clearFilters}>
                    <RotateCcw size={12} /> Clear
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Active filter pills */}
          {hasFilters && (
            <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginTop: ".5rem" }}>
              {selectedCourseId && (
                <span className="rp-active-filter-pill">
                  {courseOptions.find((c) => c.course_id === selectedCourseId)?.course_title || "Course"}
                  <button className="rp-pill-x" onClick={() => setSelectedCourseId("")}>
                    <X size={9} />
                  </button>
                </span>
              )}
              {selectedDate && (
                <span className="rp-active-filter-pill">
                  {format(new Date(selectedDate + "T00:00:00"), "MMM d, yyyy")}
                  <button className="rp-pill-x" onClick={() => setSelectedDate("")}>
                    <X size={9} />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── BODY ── */}
        {loading ? (
          <div className="rp-loader">
            <div className="rp-spinner" />
            <span className="rp-loader-text">Loading recordings…</span>
          </div>
        ) : error ? (
          <div className="rp-empty">
            <div className="rp-empty-icon">
              <AlertCircle size={26} style={{ color: "var(--red)" }} />
            </div>
            <div className="rp-empty-title">Something went wrong</div>
            <div className="rp-empty-sub">{error}</div>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: "1.25rem", padding: ".55rem 1.5rem", borderRadius: "99px",
                border: "1.5px solid var(--border-2)", background: "var(--surface)",
                cursor: "pointer", fontFamily: "var(--font)", fontWeight: 700,
                fontSize: ".875rem", color: "var(--ink-2)",
              }}
            >
              Try Again
            </button>
          </div>
        ) : allClasses.length === 0 ? (
          <div className="rp-empty">
            <div className="rp-empty-icon"><Video size={26} /></div>
            <div className="rp-empty-title">No recordings yet</div>
            <div className="rp-empty-sub">
              Recordings will appear here after your live sessions are complete.
            </div>
          </div>
        ) : (
          <>
            {/* Stats bar */}
            <div className="rp-stats">
              <span className="rp-stat-chip">
                <span className="rp-stat-chip-dot" style={{ background: "var(--blue)" }} />
                {filteredLessons.length} lesson{filteredLessons.length !== 1 ? "s" : ""}
              </span>
              <span className="rp-stat-chip">
                <span className="rp-stat-chip-dot" style={{ background: "var(--green)" }} />
                {lessonsWithRecordings} with recordings
              </span>
              <span className="rp-stat-chip">
                <span className="rp-stat-chip-dot" style={{ background: "#8b5cf6" }} />
                {totalRecordingCount} total file{totalRecordingCount !== 1 ? "s" : ""}
              </span>
            </div>

            {filteredLessons.length === 0 ? (
              <div className="rp-empty">
                <div className="rp-empty-icon"><Search size={24} /></div>
                <div className="rp-empty-title">No results</div>
                <div className="rp-empty-sub">
                  No sessions match your current filters. Try adjusting or clearing them.
                </div>
                <button
                  onClick={clearFilters}
                  style={{
                    marginTop: "1.25rem", padding: ".55rem 1.5rem", borderRadius: "99px",
                    border: "1.5px solid var(--border-2)", background: "var(--surface)",
                    cursor: "pointer", fontFamily: "var(--font)", fontWeight: 700,
                    fontSize: ".875rem", color: "var(--blue)",
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="rp-lesson-list">
                {filteredLessons.map((lesson) => {
                  const globalNum = allClasses.indexOf(lesson) + 1;
                  const meetingId = lesson.meeting_id ?? "";
                  const isLoading = Boolean(loadingRecordings[meetingId]);
                  const lessonRecs = (recordings[meetingId] || []).slice().sort(
                    (a, b) => getRecordingDate(a) - getRecordingDate(b)
                  );
                  const hasRecs = lessonRecs.length > 0;

                  return (
                    <div
                      key={lesson.session_id || lesson.id || `${meetingId}-${lesson.start_time}`}
                      className="rp-lesson"
                    >
                      {/* Lesson header */}
                      <div className="rp-lesson-head">
                        <div className="rp-lesson-num">{globalNum}</div>
                        <div className="rp-lesson-info">
                          <div className="rp-lesson-title">{lesson.title || "Untitled Session"}</div>
                          {lesson.instructor && (
                            <div className="rp-lesson-instructor">
                              Instructor: {lesson.instructor}
                            </div>
                          )}
                          <div className="rp-lesson-meta">
                            {lesson.course_title && (
                              <span className="rp-meta-chip course">{lesson.course_title}</span>
                            )}
                            {lesson.start_time && (() => {
                              try {
                                const d = parseISO(lesson.start_time);
                                return (
                                  <>
                                    <span className="rp-meta-chip">
                                      <CalendarDays size={10} />
                                      {format(d, "MMM d, yyyy")}
                                    </span>
                                    <span className="rp-meta-chip">
                                      <Clock size={10} />
                                      {format(d, "h:mm a")}
                                    </span>
                                  </>
                                );
                              } catch { return null; }
                            })()}
                            {lesson.duration && (
                              <span className="rp-meta-chip">{lesson.duration} min</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Recordings body */}
                      <div className="rp-lesson-body">
                        {isLoading ? (
                          <div style={{ display: "flex", alignItems: "center", gap: ".625rem", padding: ".5rem 0", color: "var(--ink-3)", fontSize: ".875rem" }}>
                            <div style={{ width: 18, height: 18, borderRadius: "99px", border: "2px solid var(--border)", borderTopColor: "var(--blue)", animation: "rp-spin .75s linear infinite" }} />
                            Loading recordings…
                          </div>
                        ) : hasRecs ? (
                          <div className="rp-rec-grid">
                            {lessonRecs.map((video, vidIdx) => {
                              const isReady =
                                (video.status === "completed" || video.status === "ready") &&
                                video.firebase_status === "ready";
                              return (
                                <div
                                  key={video.file_id || `${meetingId}-${vidIdx}`}
                                  className="rp-rec-card"
                                >
                                  <div style={{ display: "flex", alignItems: "flex-start", gap: ".625rem" }}>
                                    <div className="rp-rec-icon-wrap">
                                      <Video size={18} color="#fff" />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <div className="rp-rec-name">
                                        {video.file_name || `Recording ${vidIdx + 1}`}
                                      </div>
                                      {video.recording_type && (
                                        <span className="rp-rec-type" style={{ marginTop: ".3rem", display: "inline-block" }}>
                                          {video.recording_type.replace(/_/g, " ")}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {isReady ? (
                                    <div className="rp-rec-actions">
                                      <button className="rp-btn-watch" onClick={() => openVideo(video)}>
                                        <PlayCircle size={14} /> Watch
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="rp-processing">
                                      <Loader2 size={13} style={{ animation: "rp-spin .75s linear infinite" }} />
                                      Processing…
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rp-no-rec">No recordings available for this session</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── VIDEO MODAL ── */}
      {selectedVideo && (
        <div className="rp-overlay" onClick={closeVideo}>
          <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rp-modal-head">
              <div>
                <div className="rp-modal-title">
                  {selectedVideo.file_name || "Video Recording"}
                </div>
                {selectedVideo.recording_type && (
                  <div className="rp-modal-sub">
                    {selectedVideo.recording_type.replace(/_/g, " ")}
                  </div>
                )}
              </div>
              <button className="rp-modal-x" onClick={closeVideo}>
                <X size={16} />
              </button>
            </div>
            <div className="rp-modal-body">
              <div className="rp-video-container">
                <video
                  ref={videoRef}
                  src={selectedVideo.firebase_url}
                  controls
                  className="w-full h-auto"
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ display: "block", maxHeight: "60vh" }}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="rp-modal-actions">
                <button className="rp-btn-modal-close" onClick={closeVideo}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}