"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, XCircle, Users, Filter, BookOpen, BarChart3, User, Layers, FileText } from "lucide-react";

// Data model for teacher courses/resources
interface Course {
  id: string;
  name: string;
}
interface ResourceStat {
  resource_name: string;
  lesson_id: string;
  module_id?: string;
  module_name?: string;
  lesson_name?: string;
  total_completions: number;
  completion_percentage: number;
  students_completed: (string | Student)[];
}
interface Student {
  id?: string;
  name?: string;
  email?: string;
  [key: string]: any;
}
interface CourseResourceStats {
  course_id: string;
  total_students_enrolled: number;
  resources: ResourceStat[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

function formatPercent(p: number | undefined) {
  if (typeof p !== "number" || Number.isNaN(p)) return "-";
  return `${Math.round(p)}%`;
}

/** Get display label for a student (always name or email; never raw IDs). */
function studentDisplayLabel(item: string | Student): string {
  if (item && typeof item === "object") {
    const name =
      item.full_name
      ?? (typeof item.first_name === "string" || typeof item.last_name === "string"
            ? [item.first_name, item.last_name].filter(Boolean).join(" ").trim()
            : undefined)
      ?? item.display_name
      ?? item.name;
    if (name && typeof name === "string" && name.trim()) return name.trim();
    const email = item.email ?? item.email_address;
    if (email && typeof email === "string" && email.trim()) return email.trim();
  }
  // Never show raw IDs (e.g. UUID strings from API)
  return "—";
}

/**
 * Extract ALL possible ID strings from an enrollment object so we can register
 * the student under every key the stats API might reference.
 */
function extractAllIds(enr: any): string[] {
  const ids = new Set<string>();
  const add = (v: any) => {
    if (v != null) {
      const s = String(v).trim();
      if (s) ids.add(s);
    }
  };
  // Top-level ID fields
  add(enr?.id);
  add(enr?.user_id);
  add(enr?.student_id);
  add(enr?.profile_id);
  add(enr?.enrollee_id);

  // Nested user / profile objects
  const nested = [enr?.user, enr?.profile, enr?.profiles, enr?.student];
  for (const obj of nested) {
    if (obj && typeof obj === "object") {
      add(obj.id);
      add(obj._id);
      add(obj.uuid);
      add(obj.user_id);
      add(obj.student_id);
    } else if (typeof obj === "string") {
      add(obj);
    }
  }
  return Array.from(ids);
}

/**
 * Extract ALL possible ID strings from an item in students_completed so we can
 * look it up against the enrollment map.
 */
function extractAllIdsFromCompletionItem(item: string | Student): string[] {
  if (typeof item === "string") {
    const s = item.trim();
    return s ? [s] : [];
  }
  if (typeof item === "number") return [String(item)];
  if (!item || typeof item !== "object") return [];

  const ids = new Set<string>();
  const add = (v: any) => {
    if (v != null) {
      const s = String(v).trim();
      if (s) ids.add(s);
    }
  };
  add(item.id);
  add(item._id);
  add(item.uuid);
  add(item.user_id);
  add(item.student_id);
  add(item.profile_id);
  add(item.enrollee_id);

  const nested = [item.user, item.profile, item.profiles, item.student];
  for (const obj of nested) {
    if (obj && typeof obj === "object") {
      add(obj.id);
      add(obj._id);
      add(obj.uuid);
      add(obj.user_id);
      add(obj.student_id);
    } else if (typeof obj === "string") {
      add(obj);
    }
  }
  return Array.from(ids);
}

/** Build student name exactly like EnrolledStudentsPage: first_name || "Unknown", last_name || "". */
function getStudentNameFromEnrollment(enrollment: any): string {
  const profile = enrollment?.profiles ?? enrollment?.profile ?? enrollment?.user ?? enrollment;
  const first = (profile?.first_name ?? profile?.firstName ?? "Unknown").toString().trim() || "Unknown";
  const last = (profile?.last_name ?? profile?.lastName ?? "").toString().trim();
  return [first, last].filter(Boolean).join(" ").trim();
}

function getDisplayNameFromEnrollmentOrStudent(obj: any): { name?: string; email?: string } {
  if (!obj || typeof obj !== "object") return {};
  const profile = obj.profiles ?? obj.profile ?? obj.user ?? obj.student ?? obj;
  const first = (profile?.first_name ?? profile?.firstName ?? obj?.first_name ?? "").toString().trim();
  const last = (profile?.last_name ?? profile?.lastName ?? obj?.last_name ?? "").toString().trim();
  const name =
    [first, last].filter(Boolean).join(" ").trim() ||
    (profile?.full_name ?? profile?.name ?? profile?.display_name ?? obj?.name ?? "").toString().trim() ||
    undefined;
  const email =
    (profile?.email ?? profile?.email_address ?? obj?.email ?? obj?.email_address ?? "").toString().trim() || undefined;
  return { name: name || undefined, email };
}

/** Resolve a completion-list item to a display label using the enrollment maps. */
function resolveStudentLabel(
  item: string | Student,
  studentIdToInfo: Record<string, { name?: string; email?: string }>,
  studentEmailToInfo: Record<string, { name?: string; email?: string }>
): string {
  // 1. If the item itself carries a usable name/email, use it directly.
  if (item && typeof item === "object") {
    const profile = (item as any).profiles ?? (item as any).profile ?? (item as any).user ?? item;
    const first = ((profile as any)?.first_name ?? (item as any).first_name ?? "").toString().trim();
    const last = ((profile as any)?.last_name ?? (item as any).last_name ?? "").toString().trim();
    const directName =
      (item as any).full_name?.toString().trim() ||
      [first, last].filter(Boolean).join(" ").trim() ||
      (item as any).display_name?.toString().trim() ||
      (item as any).name?.toString().trim() ||
      (profile as any)?.full_name?.toString().trim() ||
      (profile as any)?.name?.toString().trim();
    // Only trust a name if it is NOT a raw UUID (heuristic: contains a space or isn't 36 chars of hex+dashes)
    const looksLikeUuid = /^[0-9a-f-]{32,}$/i.test(directName ?? "");
    if (directName && !looksLikeUuid) return directName;

    const directEmail = ((item as any).email ?? (item as any).email_address ?? "").toString().trim();
    if (directEmail) {
      // Try email → name lookup first
      const byEmail = studentEmailToInfo[directEmail.toLowerCase()];
      if (byEmail?.name) return byEmail.name;
      return directEmail;
    }
  }

  // 2. Collect every possible ID and look each one up in the enrollment maps.
  const ids = extractAllIdsFromCompletionItem(item);
  for (const id of ids) {
    const info = studentIdToInfo[id];
    if (info?.name && info.name !== "Unknown") return info.name;
    if (info?.email) {
      // Try email cross-lookup too
      const byEmail = studentEmailToInfo[info.email.toLowerCase()];
      if (byEmail?.name && byEmail.name !== "Unknown") return byEmail.name;
      return info.email;
    }
  }

  // 3. Try email-keyed lookup as a last resort
  if (item && typeof item === "object") {
    const emailKey = ((item as any).email ?? (item as any).email_address ?? "").toString().trim().toLowerCase();
    if (emailKey) {
      const byEmail = studentEmailToInfo[emailKey];
      if (byEmail?.name) return byEmail.name;
      if (byEmail?.email) return byEmail.email;
    }
  }

  return "—";
}

export default function TeacherCourseResourceStat() {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<CourseResourceStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [studentFilter, setStudentFilter] = useState<string>("");
  const [moduleFilter, setModuleFilter] = useState<string>("");
  const [lessonFilter, setLessonFilter] = useState<string>("");

  // Fetch only teacher's courses
  useEffect(() => {
    async function fetchCourses() {
      setLoading(true);
      setError(null);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
            : null;
        if (!token) {
          setError("You must be logged in.");
          setLoading(false);
          return;
        }
        let res = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
          method: "GET",
          headers: { Accept: "application/json", Authorization: `Bearer ${token}` }
        });
        if (!res.ok && res.status === 404) {
          res = await fetch(`${API_BASE_URL}/teachers/courses`, {
            method: "GET",
            headers: { Accept: "application/json", Authorization: `Bearer ${token}` }
          });
        }
        if (!res.ok) throw new Error("Failed to fetch your courses.");
        const data = await res.json();
        let courseArr: any[] = [];
        if (Array.isArray(data)) courseArr = data;
        else if (Array.isArray(data.courses)) courseArr = data.courses;
        else if (Array.isArray(data.data)) courseArr = data.data;

        const normalized: Course[] = [];
        const seen = new Set<string>();
        for (const c of courseArr) {
          const id = c.id?.toString() ?? c.course_id?.toString() ?? "";
          if (id && !seen.has(id)) {
            const courseName =
              c.full_name ?? c.title ?? c.name ?? c.course_name ?? "Untitled Course";
            normalized.push({
              id,
              name: typeof courseName === "string" && courseName.trim() ? courseName.trim() : "Untitled Course"
            });
            seen.add(id);
          }
        }
        setCourses(normalized);
        if (normalized.length > 0 && !selectedCourseId) {
          setSelectedCourseId(normalized[0].id);
        }
      } catch (err: any) {
        setError(`Error fetching your courses: ${err?.message || ""}`);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch resource stats + enrich students from enrollments
  useEffect(() => {
    async function fetchStats() {
      if (!selectedCourseId) {
        setStats(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
            : null;
        if (!token) {
          setError("You must be logged in to view resource completion stats.");
          setLoading(false);
          return;
        }
        const headers: Record<string, string> = {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        };

        // ── 1. Resolve module/lesson names ────────────────────────────────────
        const lessonIdToInfo: Record<string, { lessonName: string; moduleName: string }> = {};
        const moduleIdToName: Record<string, string> = {};
        try {
          const modRes = await fetch(
            `${API_BASE_URL}/courses/${selectedCourseId}/modules`,
            { method: "GET", headers }
          );
          if (modRes.ok) {
            const modData = await modRes.json();
            const modules = Array.isArray(modData) ? modData : modData.modules ?? modData.data ?? [];
            for (const mod of modules) {
              const modId = mod.id?.toString() ?? "";
              const modTitle = mod.full_name ?? mod.title ?? mod.name ?? "Untitled Module";
              if (modId) moduleIdToName[modId] = typeof modTitle === "string" && modTitle.trim() ? modTitle.trim() : "Untitled Module";
              try {
                const lesRes = await fetch(
                  `${API_BASE_URL}/courses/modules/${mod.id}/lessons`,
                  { method: "GET", headers }
                );
                if (lesRes.ok) {
                  const lesData = await lesRes.json();
                  const lessons = Array.isArray(lesData) ? lesData : lesData.lessons ?? lesData.data ?? [];
                  for (const les of lessons) {
                    const lesId = les.id?.toString() ?? "";
                    const lesTitle = les.full_name ?? les.title ?? les.name ?? "Untitled Lesson";
                    if (lesId) {
                      lessonIdToInfo[lesId] = {
                        lessonName: typeof lesTitle === "string" && lesTitle.trim() ? lesTitle.trim() : "Untitled Lesson",
                        moduleName: typeof modTitle === "string" && modTitle.trim() ? modTitle.trim() : "Untitled Module"
                      };
                    }
                  }
                }
              } catch { /* skip */ }
            }
          }
        } catch { /* non-fatal */ }

        // ── 2. Fetch resource-completion-stats ───────────────────────────────
        const statsUrls = [
          `${API_BASE_URL}/teachers/course/${selectedCourseId}/resource-completion-stats`,
          `${API_BASE_URL}/courses/course/${selectedCourseId}/resource-completion-stats`,
          `${API_BASE_URL}/api/v1/courses/course/${selectedCourseId}/resource-completion-stats`,
        ];
        let res: Response | null = null;
        for (const url of statsUrls) {
          res = await fetch(url, { method: "GET", headers });
          if (res.ok) break;
        }
        if (!res || !res.ok) {
          let msg = `Failed to load stats: ${res?.status ?? "network"}`;
          try {
            if (res) {
              const maybeJson = await res.json();
              if (maybeJson?.message) msg += " - " + maybeJson.message;
            }
          } catch {}
          throw new Error(msg);
        }
        const statsData = await res.json();
        const rawResources = statsData.resources ?? statsData.data?.resources ?? statsData.data ?? [];
        const resourcesArray = Array.isArray(rawResources) ? rawResources : [];

        // ── 3. Build student lookup maps keyed by EVERY possible ID ──────────
        //
        // KEY FIX: we register each enrollment under ALL ID variants so that
        // whatever UUID the stats API returns in students_completed will match.
        //
        const studentIdToInfo: Record<string, { name?: string; email?: string }> = {};
        const studentEmailToInfo: Record<string, { name?: string; email?: string }> = {};

        function registerStudent(ids: string[], name: string | undefined, email: string | undefined) {
          for (const id of ids) {
            if (!id) continue;
            const existing = studentIdToInfo[id] ?? {};
            if (name && name !== "Unknown") existing.name = name;
            if (email) existing.email = email;
            studentIdToInfo[id] = existing;
          }
          if (email && typeof email === "string" && email.trim()) {
            const key = email.trim().toLowerCase();
            const existing = studentEmailToInfo[key] ?? {};
            if (name && name !== "Unknown") existing.name = name;
            existing.email = email;
            studentEmailToInfo[key] = existing;
          }
        }

        async function ingestEnrollments(enrollmentsRaw: any) {
          const enrollments = Array.isArray(enrollmentsRaw) ? enrollmentsRaw : [];
          enrollments.forEach((enr: any) => {
            const profile = enr.profiles ?? enr.profile ?? enr.user ?? enr;
            const name = getStudentNameFromEnrollment(enr);
            const email = (profile?.email ?? profile?.email_address ?? enr?.email ?? "").toString().trim() || undefined;
            if (!name && !email) return;
            // Extract every ID variant and register all of them
            const allIds = extractAllIds(enr);
            registerStudent(allIds, name, email);
          });
        }

        // Source A: /teacher/course/:id/enrollments
        try {
          const enrollRes = await fetch(
            `${API_BASE_URL}/teacher/course/${selectedCourseId}/enrollments`,
            { method: "GET", headers }
          );
          if (enrollRes.ok) {
            const enrollData = await enrollRes.json();
            await ingestEnrollments(enrollData.enrollments ?? enrollData.data ?? enrollData);
          }
        } catch { /* try next */ }

        // Source B: /teacher/courses/:id/students
        try {
          const studentsRes = await fetch(
            `${API_BASE_URL}/teacher/courses/${selectedCourseId}/students`,
            { method: "GET", headers }
          );
          if (studentsRes.ok) {
            const studentsData = await studentsRes.json();
            const list = Array.isArray(studentsData)
              ? studentsData
              : studentsData.students ?? studentsData.data ?? [];
            list.forEach((s: any) => {
              const { name, email } = getDisplayNameFromEnrollmentOrStudent(s);
              const allIds = extractAllIds(s);
              registerStudent(allIds, name, email);
            });
          }
        } catch { /* try next */ }

        // Source C: /teacher/my-courses/enrollments (filter by course)
        try {
          const enrollRes = await fetch(
            `${API_BASE_URL}/teacher/my-courses/enrollments`,
            { method: "GET", headers }
          );
          if (enrollRes.ok) {
            const enrollData = await enrollRes.json();
            const all = Array.isArray(enrollData.enrollments ?? enrollData.data ?? enrollData)
              ? (enrollData.enrollments ?? enrollData.data ?? enrollData)
              : [];
            const forThisCourse = all.filter((enr: any) => {
              const cid = enr.course_id ?? enr.course?.id;
              return cid?.toString() === selectedCourseId;
            });
            await ingestEnrollments(forThisCourse);
          }
        } catch { /* non-fatal */ }

        // ── 4. Normalise resources and resolve student names ─────────────────
        const normalizedResources: ResourceStat[] = [];
        const seen = new Set<string>();

        resourcesArray.forEach((r: any) => {
          const k = `${r.lesson_id ?? ""}::${r.resource_name ?? ""}`;
          if (seen.has(k)) return;
          seen.add(k);

          const rawCompleted: any[] = Array.isArray(r.students_completed)
            ? r.students_completed
            : Array.isArray(r.student_ids)
              ? r.student_ids
              : Array.isArray(r.completed_by)
                ? r.completed_by
                : [];

          // Resolve every item to a { name, ... } Student object using the lookup maps
          const studentsCompleted: Student[] = rawCompleted.map((item: any) => {
            const label = resolveStudentLabel(item, studentIdToInfo, studentEmailToInfo);
            const ids = extractAllIdsFromCompletionItem(item);
            const primaryId = ids[0] ?? undefined;
            const email =
              (item && typeof item === "object"
                ? (item.email ?? item.email_address ?? studentIdToInfo[primaryId ?? ""]?.email ?? "")
                : studentIdToInfo[primaryId ?? ""]?.email ?? ""
              )?.toString().trim() || undefined;

            return {
              id: primaryId,
              name: label !== "—" ? label : undefined,
              email,
            } as Student;
          });

          const lessonId = r.lesson_id ?? r.module_id ?? "";
          const moduleId = r.module_id ?? "";
          const lessonInfo = lessonId ? lessonIdToInfo[lessonId] : null;
          const moduleNameFromApi = r.module_name ?? r.module_title ?? "";
          const lessonNameFromApi = r.lesson_name ?? r.lesson_title ?? "";
          const moduleName =
            (typeof moduleNameFromApi === "string" && moduleNameFromApi.trim() ? moduleNameFromApi.trim() : undefined)
            ?? (moduleId ? moduleIdToName[moduleId] : null)
            ?? (lessonInfo?.moduleName ?? "");
          const lessonName =
            (typeof lessonNameFromApi === "string" && lessonNameFromApi.trim() ? lessonNameFromApi.trim() : undefined)
            ?? (lessonInfo?.lessonName ?? "");

          normalizedResources.push({
            resource_name: r.resource_name ?? r.name ?? "Resource",
            lesson_id: lessonId,
            module_id: moduleId || undefined,
            module_name: moduleName || undefined,
            lesson_name: lessonName || undefined,
            total_completions: typeof r.total_completions === "number"
              ? r.total_completions
              : studentsCompleted.length,
            completion_percentage: typeof r.completion_percentage === "number" ? r.completion_percentage : 0,
            students_completed: studentsCompleted,
          });
        });

        setStats({
          course_id: statsData.course_id ?? selectedCourseId,
          total_students_enrolled: statsData.total_students_enrolled ?? statsData.total_students ?? 0,
          resources: normalizedResources,
        });
      } catch (err: any) {
        setStats(null);
        setError(err?.message || "Failed to load stats. Try refreshing or check your backend API.");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [selectedCourseId]);

  // Unique student names from current stats (for filter dropdown)
  const uniqueStudentNames = useMemo(() => {
    if (!stats?.resources?.length) return [];
    const set = new Set<string>();
    stats.resources.forEach((r) => {
      (r.students_completed ?? []).forEach((s) => {
        const label = studentDisplayLabel(s);
        if (label && label !== "—") set.add(label.trim());
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stats]);

  // Unique modules and lessons
  const uniqueModules = useMemo(() => {
    if (!stats?.resources?.length) return [];
    const set = new Set<string>();
    stats.resources.forEach((r) => {
      const name = (r.module_name ?? r.module_id ?? "").toString().trim() || "—";
      set.add(name);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stats]);

  const uniqueLessons = useMemo(() => {
    if (!stats?.resources?.length) return [];
    const set = new Set<string>();
    stats.resources.forEach((r) => {
      const name = (r.lesson_name ?? r.lesson_id ?? "").toString().trim() || "—";
      set.add(name);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stats]);

  // Filter resources
  const filteredResources = useMemo(() => {
    if (!stats?.resources?.length) return [];
    return stats.resources.filter((r) => {
      if (studentFilter && studentFilter !== "all") {
        const hasStudent = (r.students_completed ?? []).some((s) => studentDisplayLabel(s) === studentFilter);
        if (!hasStudent) return false;
      }
      if (moduleFilter && moduleFilter !== "all") {
        const moduleName = (r.module_name ?? r.module_id ?? "").toString().trim() || "—";
        if (moduleName !== moduleFilter) return false;
      }
      if (lessonFilter && lessonFilter !== "all") {
        const lessonName = (r.lesson_name ?? r.lesson_id ?? "").toString().trim() || "—";
        if (lessonName !== lessonFilter) return false;
      }
      return true;
    });
  }, [stats, studentFilter, moduleFilter, lessonFilter]);

  // Reset filters when course changes
  useEffect(() => {
    setStudentFilter("");
    setModuleFilter("");
    setLessonFilter("");
  }, [selectedCourseId]);

  const selectedCourseName = courses.find(
    (c) => c.id === stats?.course_id || c.id === selectedCourseId
  )?.name ?? "—";

  if (!loading && courses.length === 0) {
    return (
      <div className="w-full min-h-[320px] flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 px-4 py-12">
        <BookOpen className="w-14 h-14 text-slate-300 dark:text-slate-600 mb-4" />
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">No course found</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-sm">
          You don&apos;t have any courses yet. Create or get assigned to a course to see resource stats here.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Course selector */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <BookOpen className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          <span className="text-sm font-medium">Course</span>
        </div>
        <select
          value={selectedCourseId ?? ""}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="min-w-[220px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Loading resource stats...</p>
        </div>
      ) : error ? (
        <Card className="rounded-2xl border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 overflow-hidden">
          <CardContent className="p-8 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center mb-4">
              <XCircle className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">Something went wrong</h3>
            <p className="text-sm text-red-700 dark:text-red-300 max-w-md break-words">{error}</p>
          </CardContent>
        </Card>
      ) : !selectedCourseId ? (
        <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 overflow-hidden">
          <CardContent className="p-12 text-center">
            <BarChart3 className="w-14 h-14 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Select a course</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Choose a course from the dropdown above to view resource completion statistics.
            </p>
          </CardContent>
        </Card>
      ) : !stats || !stats.resources.length ? (
        <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 overflow-hidden">
          <CardContent className="p-12 text-center">
            <BarChart3 className="w-14 h-14 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">No resource data</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">No resource statistics found for this course.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary bar + filters */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-3 shadow-sm">
            <Badge variant="secondary" className="text-sm font-semibold px-3 py-1.5 bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200 border-0">
              {selectedCourseName}
            </Badge>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{stats.total_students_enrolled}</span> students enrolled
            </span>
            <div className="flex flex-wrap items-center gap-3 ml-auto">
              {uniqueModules.length > 0 && (
                <label className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">Module</span>
                  <select
                    value={moduleFilter || "all"}
                    onChange={(e) => setModuleFilter(e.target.value === "all" ? "" : e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 min-w-[160px]"
                  >
                    <option value="all">All modules</option>
                    {uniqueModules.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </label>
              )}
              {uniqueLessons.length > 0 && (
                <label className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">Lesson</span>
                  <select
                    value={lessonFilter || "all"}
                    onChange={(e) => setLessonFilter(e.target.value === "all" ? "" : e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 min-w-[160px]"
                  >
                    <option value="all">All lessons</option>
                    {uniqueLessons.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </label>
              )}
              {uniqueStudentNames.length > 0 && (
                <label className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">Student</span>
                  <select
                    value={studentFilter || "all"}
                    onChange={(e) => setStudentFilter(e.target.value === "all" ? "" : e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 min-w-[180px]"
                  >
                    <option value="all">All students</option>
                    {uniqueStudentNames.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>

          <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 overflow-hidden shadow-sm">
            <CardContent className="p-0">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-500" />
                  Resource completion overview
                </h2>
              </div>
              {filteredResources.length === 0 ? (
                <div className="py-16 text-center">
                  {(studentFilter || moduleFilter || lessonFilter) ? (
                    <>
                      <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No resources match the selected filters</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Try &quot;All modules&quot;, &quot;All lessons&quot;, or &quot;All students&quot;.</p>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No resource data to display.</p>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider">Resource</th>
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider min-w-[120px]">Module</th>
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider min-w-[100px]">Lesson</th>
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-center w-24">Completions</th>
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-center w-28">Completion %</th>
                          <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider min-w-[200px]">Students completed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {filteredResources.map((resource, idx) => {
                          const students = resource.students_completed ?? [];
                          const labels = students
                            .map(studentDisplayLabel)
                            .filter((l) => typeof l === "string" && l.length > 0 && l !== "—");
                          const pct = resource.completion_percentage;
                          const pctColor =
                            typeof pct === "number"
                              ? pct >= 70
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800"
                                : pct >= 40
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 border-amber-200 dark:border-amber-800"
                                  : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600"
                              : "";
                          return (
                            <tr
                              key={idx}
                              className="bg-white dark:bg-slate-800/30 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                                {resource.resource_name}
                              </td>
                              <td className="px-4 py-3 text-sm text-indigo-700 dark:text-indigo-300">
                                {resource.module_name || "—"}
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                                {resource.lesson_name || "—"}
                              </td>
                              <td className="px-4 py-3 text-center text-sm font-medium text-slate-800 dark:text-slate-200">
                                {resource.total_completions}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <Badge variant="outline" className={`text-xs font-semibold border ${pctColor}`}>
                                  {formatPercent(resource.completion_percentage)}
                                </Badge>
                              </td>
                              <td className="px-4 py-3 align-top">
                                {labels.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.5 min-w-[200px]">
                                    {labels.map((l, i) => (
                                      <span
                                        key={i}
                                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 px-2 py-0.5 text-xs font-medium"
                                      >
                                        <User className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" />
                                        {l}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-slate-400 dark:text-slate-500 text-sm">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}