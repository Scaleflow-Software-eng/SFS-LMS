"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Loader2,
  AlertCircle,
  X,
  BookOpen,
  Clock,
  Play,
  FileText,
  Copy,
  ClipboardList,
  ArrowLeft,
  Layers,
  ListChecks,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Course {
  id: string;
  title: string;
  description?: string;
  language?: string;
  category?: string;
  level?: string;
}

interface Module {
  id: string;
  title: string;
  description?: string;
  order_no?: number;
  lessons?: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  duration?: number;
  video_url?: string;
  order_no?: number;
}

interface CourseDetails {
  id: string;
  title: string;
  description?: string;
  language?: string;
  category?: string;
  level?: string;
  is_published?: boolean;
  status?: string;
  created_at?: string;
  modules?: Module[];
}

interface Assessment {
  id: string;
  title: string;
  description?: string;
  course_id?: string;
  module_id?: string;
  level?: string;
  duration?: number;
  duration_minutes?: number;
  total_score?: number;
  passing_score?: number;
  passing_percentage?: number;
  status?: string;
  is_published?: boolean;
  created_at?: string;
}

// A selected lesson enriched with its source module context
interface SelectedLessonEntry {
  lesson: Lesson;
  sourceModule: Module;
}

export default function CourseDetailsPage() {
  const params = useParams();
  const courseId = typeof params.courseId === "string" ? params.courseId : "";

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadAbortRef = useRef<AbortController | null>(null);
  const retryCountRef = useRef(0);
  const MAX_AUTO_RETRIES = 2;

  // ── Multi-lesson selection state ──────────────────────────────────────────
  // Map of lessonId → { lesson, sourceModule }
  const [selectedLessons, setSelectedLessons] = useState<Record<string, SelectedLessonEntry>>({});
  // Which modules are expanded in the lesson-select panel
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  // ── Multi-lesson duplicate dialog state ───────────────────────────────────
  const [showMultiLessonDialog, setShowMultiLessonDialog] = useState(false);
  // Per target-course: which module to put the lessons in + per-lesson title overrides
  const [multiLessonTargetCourses, setMultiLessonTargetCourses] = useState<string[]>([]);
  const [multiLessonModuleOptions, setMultiLessonModuleOptions] = useState<
    Record<string, Array<{ id: string; title: string }>>
  >({});
  const [multiLessonModuleLoading, setMultiLessonModuleLoading] = useState<Record<string, boolean>>({});
  const [multiLessonModuleChoice, setMultiLessonModuleChoice] = useState<Record<string, string>>({});
  // lessonId → courseId → overridden title
  const [multiLessonTitles, setMultiLessonTitles] = useState<Record<string, Record<string, string>>>({});
  const [duplicatingMultiLesson, setDuplicatingMultiLesson] = useState(false);
  const [duplicateProgress, setDuplicateProgress] = useState<{ done: number; total: number } | null>(null);

  // ── Single-lesson duplicate state (kept for backward compat) ──────────────
  const [showDuplicateLessonDialog, setShowDuplicateLessonDialog] = useState(false);
  const [selectedLessonForDuplicate, setSelectedLessonForDuplicate] = useState<
    (Lesson & { course_title?: string; module_title?: string }) | null
  >(null);
  const [selectedTargetCoursesForLesson, setSelectedTargetCoursesForLesson] = useState<string[]>([]);
  const [targetModulesForLesson, setTargetModulesForLesson] = useState<
    Record<string, { module_id: string; title: string }>
  >({});
  const [moduleOptionsForLesson, setModuleOptionsForLesson] = useState<
    Record<string, Array<{ id: string; title: string }>>
  >({});
  const [moduleLoadingForLesson, setModuleLoadingForLesson] = useState<Record<string, boolean>>({});
  const [duplicatingLesson, setDuplicatingLesson] = useState(false);

  // ── Duplicate module state ────────────────────────────────────────────────
  const [showDuplicateModuleDialog, setShowDuplicateModuleDialog] = useState(false);
  const [selectedModuleForDuplicate, setSelectedModuleForDuplicate] = useState<Module | null>(null);
  const [selectedTargetCoursesForModule, setSelectedTargetCoursesForModule] = useState<string[]>([]);
  const [duplicatingModule, setDuplicatingModule] = useState(false);

  // ── Duplicate assignment state ────────────────────────────────────────────
  const [showDuplicateAssignmentDialog, setShowDuplicateAssignmentDialog] = useState(false);
  const [selectedAssignmentForDuplicate, setSelectedAssignmentForDuplicate] = useState<Assessment | null>(null);
  const [selectedTargetCoursesForAssignment, setSelectedTargetCoursesForAssignment] = useState<string[]>([]);
  const [duplicateAssignmentTitle, setDuplicateAssignmentTitle] = useState("");
  const [duplicatingAssignment, setDuplicatingAssignment] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────
  // Data loading
  // ─────────────────────────────────────────────────────────────────────────
  const loadCourse = async (signal?: AbortSignal, isRetry = false) => {
    if (!courseId) { setLoading(false); return; }
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required");

      const [courseRes, modulesRes, coursesRes, assessRes] = await Promise.all([
        fetch(`${API_BASE_URL}/courses/${courseId}`, {
          signal,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch(`${API_BASE_URL}/courses/${courseId}/modules`, {
          signal,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch(`${API_BASE_URL}/courses`, {
          signal,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch(`${API_BASE_URL}/assessments`, {
          signal,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
      ]);

      if (signal?.aborted) return;
      if (!courseRes.ok) throw new Error(`Failed to load course: ${courseRes.status}`);
      const courseData = await courseRes.json();
      const courseObj = courseData.course || courseData;

      let modules: Module[] = [];
      if (modulesRes.ok) {
        const modulesData = await modulesRes.json();
        modules = modulesData.modules || modulesData || [];

        const withLessons = await Promise.all(
          modules.map(async (mod: Module) => {
            try {
              const lRes = await fetch(
                `${API_BASE_URL}/courses/modules/${mod.id}/lessons`,
                { signal, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
              );
              if (lRes.ok) {
                const d = await lRes.json();
                const lessonsArray = Array.isArray(d.lessons) ? d.lessons : d.lessons ? [d.lessons] : [];
                mod.lessons = [...lessonsArray].sort((a, b) => {
                  const aOrder = typeof a.order_no === "number" ? a.order_no : 0;
                  const bOrder = typeof b.order_no === "number" ? b.order_no : 0;
                  if (aOrder !== bOrder) return aOrder - bOrder;
                  return (a.title || "").localeCompare(b.title || "");
                });
              } else mod.lessons = [];
            } catch { mod.lessons = []; }
            return mod;
          })
        );

        modules = [...withLessons].sort((a, b) => {
          const aOrder = typeof a.order_no === "number" ? a.order_no : 0;
          const bOrder = typeof b.order_no === "number" ? b.order_no : 0;
          if (aOrder !== bOrder) return aOrder - bOrder;
          return (a.title || "").localeCompare(b.title || "");
        });
      }

      if (signal?.aborted) return;

      let coursesList: Course[] = [];
      if (coursesRes.ok) {
        const d = await coursesRes.json();
        coursesList = d.courses ?? d.data ?? (Array.isArray(d) ? d : []);
      }

      let assessList: Assessment[] = [];
      if (assessRes.ok) {
        const d = await assessRes.json();
        const list = d.assessments ?? d.data ?? d.results ?? (Array.isArray(d) ? d : []);
        assessList = Array.isArray(list) ? list : [];
      }

      setCourse({ ...courseObj, modules });
      setCourses(coursesList);
      setAssessments(assessList);
      retryCountRef.current = 0;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      const isLastRetry = isRetry && retryCountRef.current >= MAX_AUTO_RETRIES;
      if (!isLastRetry && retryCountRef.current < MAX_AUTO_RETRIES) {
        retryCountRef.current += 1;
        const delay = retryCountRef.current === 1 ? 400 : 1000;
        window.setTimeout(() => { setLoading(true); setError(null); loadCourse(undefined, true); }, delay);
        return;
      }
      setError(err instanceof Error ? err.message : "Failed to load course");
      setCourse(null);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    if (!courseId) { setLoading(false); return; }
    retryCountRef.current = 0;
    const controller = new AbortController();
    loadAbortRef.current = controller;
    const tid = window.setTimeout(() => { loadCourse(controller.signal); }, 0);
    return () => {
      clearTimeout(tid);
      if (loadAbortRef.current === controller) { controller.abort(); loadAbortRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  // Fetch modules for single-lesson duplicate dialog
  useEffect(() => {
    if (!selectedLessonForDuplicate || selectedTargetCoursesForLesson.length === 0) {
      setTargetModulesForLesson({});
      setModuleOptionsForLesson({});
      setModuleLoadingForLesson({});
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) return;

    const fetchAll = async () => {
      const newOptions: Record<string, Array<{ id: string; title: string }>> = {};
      const newTargets: Record<string, { module_id: string; title: string }> = {};

      for (const cid of selectedTargetCoursesForLesson) {
        setModuleLoadingForLesson((p) => ({ ...p, [cid]: true }));
        const res = await fetch(`${API_BASE_URL}/courses/${cid}/modules`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        let opts: Array<{ id: string; title: string }> = [];
        if (res.ok) {
          const data = await res.json();
          const arr = Array.isArray(data) ? data : (data.modules || data.data || []);
          opts = arr.map((m: Module) => ({ id: m.id, title: m.title || "Untitled Module" }));
        }
        newOptions[cid] = opts;
        newTargets[cid] =
          targetModulesForLesson[cid] ||
          { module_id: opts[0]?.id || "__create_new__", title: selectedLessonForDuplicate?.title || "" };
        setModuleLoadingForLesson((p) => ({ ...p, [cid]: false }));
      }
      setTargetModulesForLesson((p) => {
        const merged = { ...p, ...newTargets };
        const out: Record<string, { module_id: string; title: string }> = {};
        selectedTargetCoursesForLesson.forEach((cid) => { if (merged[cid]) out[cid] = merged[cid]; });
        return out;
      });
      setModuleOptionsForLesson(newOptions);
    };
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTargetCoursesForLesson, selectedLessonForDuplicate?.id]);

  // Fetch modules for multi-lesson duplicate dialog when target courses change
  useEffect(() => {
    if (multiLessonTargetCourses.length === 0) {
      setMultiLessonModuleOptions({});
      setMultiLessonModuleChoice({});
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) return;

    const fetchAll = async () => {
      for (const cid of multiLessonTargetCourses) {
        if (multiLessonModuleOptions[cid]) continue; // already fetched
        setMultiLessonModuleLoading((p) => ({ ...p, [cid]: true }));
        const res = await fetch(`${API_BASE_URL}/courses/${cid}/modules`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        let opts: Array<{ id: string; title: string }> = [];
        if (res.ok) {
          const data = await res.json();
          const arr = Array.isArray(data) ? data : (data.modules || data.data || []);
          opts = arr.map((m: Module) => ({ id: m.id, title: m.title || "Untitled Module" }));
        }
        setMultiLessonModuleOptions((p) => ({ ...p, [cid]: opts }));
        setMultiLessonModuleChoice((p) => ({ ...p, [cid]: p[cid] || opts[0]?.id || "__create_new__" }));
        setMultiLessonModuleLoading((p) => ({ ...p, [cid]: false }));
      }
    };
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [multiLessonTargetCourses]);

  // ─────────────────────────────────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────────────────────────────────
  const courseModuleIds = new Set((course?.modules ?? []).map((m) => String(m.id)));
  const courseAssessments = course?.id
    ? assessments.filter((a) => {
        if (a.course_id != null && String(a.course_id) === String(course.id)) return true;
        if (a.module_id != null && courseModuleIds.has(String(a.module_id))) return true;
        return false;
      })
    : [];

  const selectedLessonIds = Object.keys(selectedLessons);
  const selectedLessonCount = selectedLessonIds.length;

  const toggleLessonSelection = (lesson: Lesson, sourceModule: Module) => {
    setSelectedLessons((prev) => {
      const next = { ...prev };
      if (next[lesson.id]) {
        delete next[lesson.id];
      } else {
        next[lesson.id] = { lesson, sourceModule };
      }
      return next;
    });
  };

  const toggleModuleExpand = (moduleId: string) => {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const toggleAllLessonsInModule = (module: Module) => {
    if (!module.lessons?.length) return;
    const allSelected = module.lessons.every((l) => selectedLessons[l.id]);
    setSelectedLessons((prev) => {
      const next = { ...prev };
      if (allSelected) {
        module.lessons!.forEach((l) => delete next[l.id]);
      } else {
        module.lessons!.forEach((l) => { next[l.id] = { lesson: l, sourceModule: module }; });
      }
      return next;
    });
  };

  const clearAllSelections = () => setSelectedLessons({});

  // ─────────────────────────────────────────────────────────────────────────
  // Multi-lesson duplicate submit
  // Uses the existing single-lesson API called sequentially for each lesson × course
  // ─────────────────────────────────────────────────────────────────────────
  const handleMultiLessonDuplicateSubmit = async () => {
    if (selectedLessonCount === 0 || multiLessonTargetCourses.length === 0) {
      setError("Please select at least one lesson and one target course");
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) { setError("No access token. Please login again."); return; }

    setDuplicatingMultiLesson(true);
    setError(null);

    // Build task list: every (lesson, course) pair
    const tasks: Array<{ lessonId: string; courseId: string }> = [];
    for (const lid of selectedLessonIds) {
      for (const cid of multiLessonTargetCourses) {
        tasks.push({ lessonId: lid, courseId: cid });
      }
    }

    setDuplicateProgress({ done: 0, total: tasks.length });

    let failedCount = 0;
    const failedDetails: string[] = [];

    for (const task of tasks) {
      try {
        let moduleId = multiLessonModuleChoice[task.courseId];

        // Create a new module if needed
        if (!moduleId || moduleId === "__create_new__") {
          const createRes = await fetch(`${API_BASE_URL}/courses/${task.courseId}/modules`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              title: "New Module",
              description: "Created for duplicated lessons",
              order_no: 1,
            }),
          });
          if (!createRes.ok) throw new Error("Failed to create module");
          const newMod = await createRes.json();
          moduleId = newMod.id || newMod.module?.id || newMod.data?.id;
          // Cache the created module ID so all subsequent lessons for same course go to same module
          setMultiLessonModuleChoice((p) => ({ ...p, [task.courseId]: moduleId }));
        }

        const dupUrl = new URL(`${API_BASE_URL}/courses/lessons/${task.lessonId}/duplicate`);
        dupUrl.searchParams.set("destination_module_id", moduleId);
        const dupRes = await fetch(dupUrl.toString(), {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (!dupRes.ok) {
          failedCount++;
          const lessonTitle = selectedLessons[task.lessonId]?.lesson.title ?? task.lessonId;
          const courseName = courses.find((c) => c.id === task.courseId)?.title ?? task.courseId;
          failedDetails.push(`"${lessonTitle}" → ${courseName}`);
        }
      } catch (err: unknown) {
        failedCount++;
        const lessonTitle = selectedLessons[task.lessonId]?.lesson.title ?? task.lessonId;
        failedDetails.push(`"${lessonTitle}": ${err instanceof Error ? err.message : "Unknown error"}`);
      }

      setDuplicateProgress((p) => p ? { ...p, done: p.done + 1 } : null);
    }

    setDuplicatingMultiLesson(false);
    setDuplicateProgress(null);

    if (failedCount === 0) {
      setShowMultiLessonDialog(false);
      setSelectedLessons({});
      setMultiLessonTargetCourses([]);
      setMultiLessonModuleOptions({});
      setMultiLessonModuleChoice({});
      await loadCourse();
    } else {
      setError(
        `${failedCount} duplication(s) failed: ${failedDetails.slice(0, 3).join("; ")}${failedDetails.length > 3 ? "…" : ""}`
      );
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Single-lesson duplicate (unchanged)
  // ─────────────────────────────────────────────────────────────────────────
  const openDuplicateLessonDialog = (lesson: Lesson, sourceModule: Module) => {
    setSelectedLessonForDuplicate({ ...lesson, course_title: course?.title, module_title: sourceModule?.title });
    setSelectedTargetCoursesForLesson([]);
    setTargetModulesForLesson({});
    setModuleOptionsForLesson({});
    setModuleLoadingForLesson({});
    setShowDuplicateLessonDialog(true);
  };

  const validateTargetEntriesForLesson = () => {
    if (selectedTargetCoursesForLesson.length === 0) return false;
    for (const cid of selectedTargetCoursesForLesson) {
      if (moduleLoadingForLesson[cid]) return false;
      const info = targetModulesForLesson[cid];
      if (!info?.module_id || !info?.title?.trim()) return false;
    }
    return true;
  };

  const handleDuplicateLessonSubmit = async () => {
    if (!selectedLessonForDuplicate || selectedTargetCoursesForLesson.length === 0) {
      setError("Please select at least one target course");
      return;
    }
    const validated: Record<string, { module_id: string; title: string }> = {};
    for (const cid of selectedTargetCoursesForLesson) {
      const info =
        targetModulesForLesson[cid] ||
        { module_id: moduleOptionsForLesson[cid]?.[0]?.id || "__create_new__", title: selectedLessonForDuplicate.title || "" };
      if (!info.title?.trim()) { setError("Lesson title is required for each target course"); return; }
      validated[cid] = { module_id: info.module_id || "__create_new__", title: info.title.trim() };
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) { setError("No access token. Please login again."); return; }
    setDuplicatingLesson(true);
    setError(null);
    try {
      await Promise.all(
        selectedTargetCoursesForLesson.map(async (cid) => {
          let usedModuleId = validated[cid].module_id;
          if (usedModuleId === "__create_new__" || !usedModuleId) {
            const createRes = await fetch(`${API_BASE_URL}/courses/${cid}/modules`, {
              method: "POST",
              headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
              body: JSON.stringify({ title: "New module", description: "Created for duplicated lesson", order_no: 1 }),
            });
            if (!createRes.ok) throw new Error("Failed to create module");
            const newMod = await createRes.json();
            usedModuleId = newMod.id || newMod.module?.id || newMod.data?.id;
          }
          const dupUrl = new URL(`${API_BASE_URL}/courses/lessons/${selectedLessonForDuplicate.id}/duplicate`);
          dupUrl.searchParams.set("destination_module_id", usedModuleId);
          const dupRes = await fetch(dupUrl.toString(), {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          });
          if (!dupRes.ok) throw new Error("Failed to duplicate lesson");
        })
      );
      setShowDuplicateLessonDialog(false);
      setSelectedLessonForDuplicate(null);
      setSelectedTargetCoursesForLesson([]);
      setTargetModulesForLesson({});
      await loadCourse();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Duplicate failed");
    } finally {
      setDuplicatingLesson(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Module duplicate (unchanged)
  // ─────────────────────────────────────────────────────────────────────────
  const openDuplicateModuleDialog = (mod: Module) => {
    setSelectedModuleForDuplicate(mod);
    setSelectedTargetCoursesForModule([]);
    setShowDuplicateModuleDialog(true);
  };

  const duplicateModuleManually = async (cid: string): Promise<
    | { success: true; courseId: string; moduleId: string; lessonsDuplicated: number; totalLessons: number }
    | { success: false; courseId: string; error: string }
  > => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token || !selectedModuleForDuplicate)
      return { success: false, courseId: cid, error: "Not authorized or no module" };
    try {
      const lessonsRes = await fetch(`${API_BASE_URL}/courses/modules/${selectedModuleForDuplicate.id}/lessons`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      let sourceLessons: Lesson[] = [];
      if (lessonsRes.ok) {
        const data = await lessonsRes.json();
        sourceLessons = Array.isArray(data) ? data : data.lessons || data.data || [];
      }
      const createRes = await fetch(`${API_BASE_URL}/courses/${cid}/modules`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          title: selectedModuleForDuplicate.title,
          description: selectedModuleForDuplicate.description || "",
          order_no: selectedModuleForDuplicate.order_no || 1,
        }),
      });
      if (!createRes.ok) throw new Error("Failed to create module");
      const newMod = await createRes.json();
      const newModuleId = newMod.id || newMod.module?.id || newMod.data?.id;
      if (!newModuleId) throw new Error("Failed to get new module ID");
      let duplicated = 0;
      for (const lesson of sourceLessons) {
        const dupUrl = new URL(`${API_BASE_URL}/courses/lessons/${lesson.id}/duplicate`);
        dupUrl.searchParams.set("destination_module_id", newModuleId);
        const dr = await fetch(dupUrl.toString(), {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (dr.ok) duplicated++;
      }
      return { success: true, courseId: cid, moduleId: newModuleId, lessonsDuplicated: duplicated, totalLessons: sourceLessons.length };
    } catch (err: unknown) {
      return { success: false, courseId: cid, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  const handleDuplicateModuleSubmit = async () => {
    if (!selectedModuleForDuplicate || selectedTargetCoursesForModule.length === 0) {
      setError("Please select at least one target course");
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) { setError("No access token. Please login again."); return; }
    setDuplicatingModule(true);
    setError(null);
    try {
      const results = await Promise.all(
        selectedTargetCoursesForModule.map(async (cid) => {
          try {
            const dupUrl = new URL(`${API_BASE_URL}/courses/modules/${selectedModuleForDuplicate.id}/duplicate`);
            dupUrl.searchParams.set("destination_course_id", cid);
            const res = await fetch(dupUrl.toString(), {
              method: "POST",
              headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            });
            if (res.ok) {
              const data = await res.json();
              const mod = data.module || data.data || data;
              return {
                success: true, courseId: cid, moduleId: mod?.id ?? mod?.module_id,
                lessonsDuplicated: data.lessons_duplicated ?? selectedModuleForDuplicate.lessons?.length ?? 0,
                totalLessons: selectedModuleForDuplicate.lessons?.length ?? 0,
              };
            }
            if (res.status === 404 || res.status === 405) return await duplicateModuleManually(cid);
            const errData = await res.json().catch(() => ({}));
            throw new Error(typeof errData.detail === "string" ? errData.detail : "Failed to duplicate module");
          } catch (err: unknown) {
            return { success: false, courseId: cid, error: err instanceof Error ? err.message : "Unknown error" };
          }
        })
      );
      const successful = results.filter((r) => r?.success === true);
      const failed = results.filter(
        (r): r is { success: false; courseId: string; error: string } => r != null && !r.success && "error" in r
      );
      if (successful.length > 0) {
        setShowDuplicateModuleDialog(false);
        setSelectedModuleForDuplicate(null);
        setSelectedTargetCoursesForModule([]);
        await loadCourse();
      }
      if (failed.length > 0)
        setError(failed.map((f) => f.error).filter(Boolean).join("; ") || "Some duplicates failed.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setDuplicatingModule(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Assignment duplicate (unchanged)
  // ─────────────────────────────────────────────────────────────────────────
  const openDuplicateAssignmentDialog = (assessment: Assessment) => {
    setSelectedAssignmentForDuplicate(assessment);
    setDuplicateAssignmentTitle(`Copy of ${assessment.title}`);
    setSelectedTargetCoursesForAssignment([]);
    setShowDuplicateAssignmentDialog(true);
  };

  const handleDuplicateAssignmentSubmit = async () => {
    if (!selectedAssignmentForDuplicate || selectedTargetCoursesForAssignment.length === 0) {
      setError("Please select at least one target course");
      return;
    }
    const title = duplicateAssignmentTitle?.trim() || `Copy of ${selectedAssignmentForDuplicate.title}`;
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) { setError("No access token. Please login again."); return; }
    setDuplicatingAssignment(true);
    setError(null);
    try {
      let failed = 0;
      for (const cid of selectedTargetCoursesForAssignment) {
        const res = await fetch(`${API_BASE_URL}/assessments/${selectedAssignmentForDuplicate.id}/duplicate`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ target_course_id: cid, new_title: title }),
        });
        if (!res.ok) failed++;
      }
      if (failed === 0) {
        setShowDuplicateAssignmentDialog(false);
        setSelectedAssignmentForDuplicate(null);
        setSelectedTargetCoursesForAssignment([]);
        setDuplicateAssignmentTitle("");
        await loadCourse();
      } else {
        setError(`Failed to duplicate to ${failed} course(s). Please try again.`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setDuplicatingAssignment(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Loading / error states
  // ─────────────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-indigo-600" />
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error && !course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-200 dark:border-red-800">
          <CardContent className="pt-6">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <p className="text-center font-medium text-gray-900 dark:text-white">Could not load course</p>
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">{error}</p>
            <div className="flex gap-3 justify-center mt-6">
              <Button variant="outline" asChild>
                <Link href="/admin/dashboard/createCourses">Back to courses</Link>
              </Button>
              <Button variant="default" onClick={() => { retryCountRef.current = 0; loadCourse(); }}>Try again</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!course) return null;

  const moduleCount = course.modules?.length ?? 0;
  const lessonCount = course.modules?.reduce((acc, m) => acc + (m.lessons?.length ?? 0), 0) ?? 0;
  const assignmentCount = courseAssessments.length;
  const statusLabel =
    course.is_published === true || course.status === "published" || course.status === "Published"
      ? "Published"
      : "Draft";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">

        {/* Back */}
        <div className="flex items-center gap-2 text-sm">
          <Button variant="ghost" size="sm" className="gap-1.5 -ml-2" asChild>
            <Link href="/admin/dashboard/createCourses">
              <ArrowLeft className="w-4 h-4" />
              All courses
            </Link>
          </Button>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-4 py-3 text-amber-800 dark:text-amber-200">
            <span className="text-sm truncate flex-1">{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Course hero */}
        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500/90 dark:from-indigo-800 dark:via-purple-800 dark:to-pink-900/80">
          <CardContent className="p-6 sm:p-8 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {course.category && (
                <Badge variant="secondary" className="bg-white/20 text-white border-0 hover:bg-white/30">
                  {course.category}
                </Badge>
              )}
              <Badge
                variant="secondary"
                className={statusLabel === "Published" ? "bg-emerald-500/30 text-white border-0" : "bg-white/20 text-white border-0"}
              >
                {statusLabel}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{course.title || "Untitled Course"}</h1>
            {course.description && (
              <p className="mt-2 text-white/90 text-sm sm:text-base max-w-2xl line-clamp-3">{course.description}</p>
            )}
            <div className="mt-6 flex flex-wrap gap-6">
              {[
                { icon: Layers, label: "Modules", value: moduleCount },
                { icon: BookOpen, label: "Lessons", value: lessonCount },
                { icon: ClipboardList, label: "Assignments", value: assignmentCount },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="rounded-lg bg-white/15 p-2"><Icon className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs text-white/80 uppercase tracking-wider">{label}</p>
                    <p className="text-lg font-semibold">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── Modules & Lessons ──────────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              Modules &amp; lessons
            </h2>

            {/* Floating action bar when lessons are selected */}
            {selectedLessonCount > 0 && (
              <div className="flex items-center gap-2 bg-indigo-600 text-white rounded-lg px-3 py-1.5 shadow-lg">
                <span className="text-sm font-medium">{selectedLessonCount} lesson{selectedLessonCount !== 1 ? "s" : ""} selected</span>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-7 text-xs bg-white text-indigo-700 hover:bg-indigo-50"
                  onClick={() => {
                    setMultiLessonTargetCourses([]);
                    setMultiLessonModuleOptions({});
                    setMultiLessonModuleChoice({});
                    setShowMultiLessonDialog(true);
                  }}
                >
                  <Copy className="w-3 h-3 mr-1" />
                  Duplicate selected
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-white hover:text-white hover:bg-indigo-700"
                  onClick={clearAllSelections}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {course.modules && course.modules.length > 0 ? (
            <div className="space-y-4">
              {course.modules.map((module, moduleIndex) => {
                const moduleAllSelected = !!module.lessons?.length && module.lessons.every((l) => selectedLessons[l.id]);
                const moduleSomeSelected = !!module.lessons?.length && module.lessons.some((l) => selectedLessons[l.id]);
                const isExpanded = expandedModules[module.id] !== false; // default expanded

                return (
                  <Card
                    key={module.id}
                    className="overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <CardHeader className="pb-3 bg-gray-50/80 dark:bg-gray-800/50">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Module-level select-all checkbox */}
                          <button
                            onClick={() => toggleAllLessonsInModule(module)}
                            className="flex-shrink-0 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                            title={moduleAllSelected ? "Deselect all in module" : "Select all in module"}
                          >
                            {moduleAllSelected ? (
                              <CheckSquare className="w-5 h-5" />
                            ) : moduleSomeSelected ? (
                              <CheckSquare className="w-5 h-5 opacity-50" />
                            ) : (
                              <Square className="w-5 h-5 text-gray-400" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <CardTitle className="text-base flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                              {`Module ${moduleIndex + 1}: `}{module.title}
                            </CardTitle>
                            {module.description && (
                              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                {module.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleModuleExpand(module.id)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => openDuplicateModuleDialog(module)}
                            className="bg-indigo-600 hover:bg-indigo-700"
                          >
                            <Copy className="w-4 h-4 mr-1.5" />
                            Duplicate module
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    {isExpanded && (
                      <CardContent className="pt-0">
                        {module.lessons && module.lessons.length > 0 ? (
                          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                            {module.lessons.map((lesson, index) => {
                              const isChecked = !!selectedLessons[lesson.id];
                              return (
                                <li
                                  key={lesson.id}
                                  className={`flex items-center justify-between gap-3 py-3 first:pt-0 rounded-md transition-colors ${
                                    isChecked ? "bg-indigo-50/60 dark:bg-indigo-900/20" : ""
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0 flex-1">
                                    {/* Lesson checkbox */}
                                    <button
                                      onClick={() => toggleLessonSelection(lesson, module)}
                                      className={`flex-shrink-0 transition-colors ${
                                        isChecked
                                          ? "text-indigo-600 dark:text-indigo-400"
                                          : "text-gray-400 hover:text-indigo-500"
                                      }`}
                                      title={isChecked ? "Deselect lesson" : "Select lesson"}
                                    >
                                      {isChecked ? (
                                        <CheckSquare className="w-4 h-4" />
                                      ) : (
                                        <Square className="w-4 h-4" />
                                      )}
                                    </button>

                                    <span className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-xs font-medium text-indigo-700 dark:text-indigo-300 flex-shrink-0">
                                      {index + 1}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="font-medium text-gray-900 dark:text-white truncate">{lesson.title}</p>
                                      {lesson.description && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                                          {lesson.description}
                                        </p>
                                      )}
                                      <div className="flex items-center gap-3 mt-1">
                                        {lesson.duration != null && lesson.duration > 0 && (
                                          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                            <Clock className="w-3 h-3" />{lesson.duration} min
                                          </span>
                                        )}
                                        {lesson.video_url && (
                                          <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                                            <Play className="w-3 h-3" />Video
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openDuplicateLessonDialog(lesson, module)}
                                    title="Duplicate lesson"
                                    className="flex-shrink-0"
                                  >
                                    <Copy className="w-4 h-4 mr-1" />
                                    Duplicate
                                  </Button>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
                            No lessons in this module
                          </p>
                        )}
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-gray-200 dark:border-gray-700">
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No modules yet</p>
                <p className="text-xs text-gray-500 mt-1">This course has no modules or lessons to duplicate</p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Assignments */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <ListChecks className="w-5 h-5 text-indigo-600" />
            Assignments
          </h2>
          {courseAssessments.length > 0 ? (
            <Card className="border border-gray-200 dark:border-gray-700">
              <CardContent className="p-0">
                <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                  {courseAssessments.map((assessment) => (
                    <li key={assessment.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{assessment.title}</p>
                        {assessment.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                            {assessment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          {assessment.level && <Badge variant="outline" className="text-xs">{assessment.level}</Badge>}
                          {(assessment.duration != null || assessment.duration_minutes != null) && (
                            <span className="text-xs text-gray-500">
                              {assessment.duration ?? assessment.duration_minutes} min
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDuplicateAssignmentDialog(assessment)}
                        className="flex-shrink-0"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Duplicate
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-4">No assignments in this course</p>
          )}
        </section>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* Multi-Lesson Duplicate Dialog                                     */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Dialog open={showMultiLessonDialog} onOpenChange={setShowMultiLessonDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5" />
              Duplicate {selectedLessonCount} Lesson{selectedLessonCount !== 1 ? "s" : ""}
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Choose target courses. All selected lessons will be duplicated into the chosen module of each course.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Selected lessons summary */}
            <div>
              <Label className="text-gray-900 dark:text-white mb-2 block">
                Selected lessons ({selectedLessonCount})
              </Label>
              <div className="max-h-36 overflow-y-auto rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-700/40 p-3 space-y-1">
                {selectedLessonIds.map((lid) => {
                  const entry = selectedLessons[lid];
                  return (
                    <div key={lid} className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                      <span className="truncate">{entry.lesson.title}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        ({entry.sourceModule.title})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Target courses + module picker */}
            <div>
              <Label className="text-gray-900 dark:text-white mb-2 block">
                Target courses &amp; destination module
              </Label>
              <div className="space-y-3 max-h-72 overflow-y-auto border dark:border-gray-600 rounded-lg p-3 bg-gray-50 dark:bg-gray-700/30">
                {courses.filter((c) => c.id !== course.id).map((c) => {
                  const isChecked = multiLessonTargetCourses.includes(c.id);
                  const isLoading = multiLessonModuleLoading[c.id];
                  const opts = multiLessonModuleOptions[c.id] ?? [];

                  return (
                    <div
                      key={c.id}
                      className={`rounded-lg border p-3 transition-all ${
                        isChecked
                          ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-700"
                          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
                      }`}
                    >
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setMultiLessonTargetCourses((p) => [...p, c.id]);
                            } else {
                              setMultiLessonTargetCourses((p) => p.filter((id) => id !== c.id));
                              setMultiLessonModuleChoice((p) => { const n = { ...p }; delete n[c.id]; return n; });
                            }
                          }}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span className="font-medium text-gray-900 dark:text-white">{c.title}</span>
                        {c.category && <Badge variant="secondary" className="text-xs ml-auto">{c.category}</Badge>}
                      </label>

                      {isChecked && (
                        <div className="mt-3 pl-7">
                          <Label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">
                            Destination module
                          </Label>
                          {isLoading ? (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Loader2 className="w-3 h-3 animate-spin" /> Loading modules…
                            </div>
                          ) : (
                            <Select
                              value={multiLessonModuleChoice[c.id] ?? "__create_new__"}
                              onValueChange={(val) =>
                                setMultiLessonModuleChoice((p) => ({ ...p, [c.id]: val }))
                              }
                            >
                              <SelectTrigger className="bg-white dark:bg-gray-800 h-8 text-sm">
                                <SelectValue placeholder="Choose module…" />
                              </SelectTrigger>
                              <SelectContent className="bg-white dark:bg-gray-800">
                                {opts.map((mod) => (
                                  <SelectItem key={mod.id} value={mod.id} className="bg-white dark:bg-gray-800">
                                    {mod.title}
                                  </SelectItem>
                                ))}
                                <SelectItem value="__create_new__" className="bg-white dark:bg-gray-800">
                                  + Create new module
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {courses.filter((c) => c.id !== course.id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No other courses available</p>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {duplicatingMultiLesson && duplicateProgress && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Duplicating…</span>
                  <span>{duplicateProgress.done} / {duplicateProgress.total}</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${(duplicateProgress.done / duplicateProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="bg-white dark:bg-gray-800">
            <Button
              variant="outline"
              onClick={() => {
                setShowMultiLessonDialog(false);
                setMultiLessonTargetCourses([]);
                setMultiLessonModuleOptions({});
                setMultiLessonModuleChoice({});
              }}
              disabled={duplicatingMultiLesson}
            >
              Cancel
            </Button>
            <Button
              onClick={handleMultiLessonDuplicateSubmit}
              disabled={
                duplicatingMultiLesson ||
                multiLessonTargetCourses.length === 0 ||
                multiLessonTargetCourses.some((cid) => multiLessonModuleLoading[cid])
              }
              className="gap-2 bg-indigo-600 hover:bg-indigo-700"
            >
              {duplicatingMultiLesson ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Duplicating…
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Duplicate {selectedLessonCount} lesson{selectedLessonCount !== 1 ? "s" : ""} to {multiLessonTargetCourses.length || "…"} course{multiLessonTargetCourses.length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* Single-Lesson Duplicate Dialog (unchanged)                        */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Dialog open={showDuplicateLessonDialog} onOpenChange={setShowDuplicateLessonDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="flex items-center gap-2 bg-white dark:bg-gray-800">
              <Copy className="w-5 h-5" />Duplicate Lesson
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Select courses to duplicate &quot;{selectedLessonForDuplicate?.title ?? ""}&quot; into.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-gray-900 dark:text-white">Source</Label>
              <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-600">
                <p className="font-semibold text-gray-900 dark:text-white">{selectedLessonForDuplicate?.title}</p>
                {selectedLessonForDuplicate?.course_title && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    From: {selectedLessonForDuplicate.course_title} → {selectedLessonForDuplicate.module_title}
                  </p>
                )}
              </div>
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Target courses &amp; module</Label>
              <div className="space-y-4 max-h-96 overflow-y-auto border dark:border-gray-600 rounded-lg p-4 mt-2">
                {courses.filter((c) => c.id !== course.id).map((c) => {
                  const isChecked = selectedTargetCoursesForLesson.includes(c.id);
                  return (
                    <div key={c.id} className="flex flex-col sm:flex-row items-start gap-2 py-2 border-b border-dashed dark:border-gray-600 last:border-0">
                      <label className="flex items-center space-x-3 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedTargetCoursesForLesson((p) => [...p, c.id]);
                              setTargetModulesForLesson((p) => ({
                                ...p,
                                [c.id]: { module_id: "__create_new__", title: selectedLessonForDuplicate?.title || "" },
                              }));
                            } else {
                              setSelectedTargetCoursesForLesson((p) => p.filter((id) => id !== c.id));
                              setTargetModulesForLesson((p) => { const next = { ...p }; delete next[c.id]; return next; });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="font-medium text-gray-900 dark:text-white">{c.title}</span>
                      </label>
                      {isChecked && (
                        <div className="flex-1 flex flex-col sm:flex-row gap-2 w-full">
                          <div className="w-full sm:w-56">
                            <Label className="text-xs text-gray-600 dark:text-gray-400">Module</Label>
                            <Select
                              value={targetModulesForLesson[c.id]?.module_id ?? "__create_new__"}
                              onValueChange={(val) =>
                                setTargetModulesForLesson((p) => ({
                                  ...p,
                                  [c.id]: { ...(p[c.id] || { title: "" }), module_id: val },
                                }))
                              }
                              disabled={moduleLoadingForLesson[c.id]}
                            >
                              <SelectTrigger className="bg-white dark:bg-gray-800">
                                <SelectValue placeholder="Module" />
                              </SelectTrigger>
                              <SelectContent className="bg-white dark:bg-gray-800">
                                {moduleOptionsForLesson[c.id]?.map((mod) => (
                                  <SelectItem key={mod.id} value={mod.id} className="bg-white dark:bg-gray-800">{mod.title}</SelectItem>
                                ))}
                                <SelectItem value="__create_new__" className="bg-white dark:bg-gray-800">+ New module</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="w-full sm:w-56">
                            <Label className="text-xs text-gray-600 dark:text-gray-400">Lesson title</Label>
                            <Input
                              value={targetModulesForLesson[c.id]?.title ?? selectedLessonForDuplicate?.title ?? ""}
                              onChange={(e) =>
                                setTargetModulesForLesson((p) => ({
                                  ...p,
                                  [c.id]: { ...(p[c.id] || { module_id: "__create_new__" }), title: e.target.value },
                                }))
                              }
                              className="bg-white dark:bg-gray-800"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {courses.filter((c) => c.id !== course.id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No other courses available</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-800">
            <Button variant="outline" onClick={() => { setShowDuplicateLessonDialog(false); setSelectedLessonForDuplicate(null); setSelectedTargetCoursesForLesson([]); setTargetModulesForLesson({}); }}>
              Cancel
            </Button>
            <Button
              onClick={handleDuplicateLessonSubmit}
              disabled={duplicatingLesson || selectedTargetCoursesForLesson.length === 0 || !validateTargetEntriesForLesson()}
              className="gap-2"
            >
              {duplicatingLesson ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Duplicating...</>
              ) : (
                <><Copy className="w-4 h-4" />Duplicate to {selectedTargetCoursesForLesson.length} course(s)</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* Duplicate Module Dialog (unchanged)                               */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Dialog open={showDuplicateModuleDialog} onOpenChange={setShowDuplicateModuleDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="flex items-center gap-2 bg-white dark:bg-gray-800">
              <Copy className="w-5 h-5" />Duplicate Module
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Select courses to duplicate &quot;{selectedModuleForDuplicate?.title ?? ""}&quot; into.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50 border dark:border-gray-600">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Source</Label>
              <p className="font-semibold text-gray-900 dark:text-white mt-1">{selectedModuleForDuplicate?.title}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Course: {course.title}</p>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 block">Target courses</Label>
              <div className="space-y-2 max-h-[400px] overflow-y-auto border dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/30">
                {courses.filter((c) => c.id !== course.id).map((c) => {
                  const isChecked = selectedTargetCoursesForModule.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        isChecked
                          ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-700"
                          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedTargetCoursesForModule((p) => [...p, c.id]);
                          else setSelectedTargetCoursesForModule((p) => p.filter((id) => id !== c.id));
                        }}
                        className="w-5 h-5 text-indigo-600 rounded"
                      />
                      <span className="font-medium text-gray-900 dark:text-white">{c.title}</span>
                    </label>
                  );
                })}
                {courses.filter((c) => c.id !== course.id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-6">No other courses available</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-800">
            <Button variant="outline" onClick={() => { setShowDuplicateModuleDialog(false); setSelectedModuleForDuplicate(null); setSelectedTargetCoursesForModule([]); }} disabled={duplicatingModule}>
              Cancel
            </Button>
            <Button onClick={handleDuplicateModuleSubmit} disabled={duplicatingModule || selectedTargetCoursesForModule.length === 0} className="gap-2 bg-indigo-600 hover:bg-indigo-700">
              {duplicatingModule ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Duplicating...</>
              ) : (
                <><Copy className="w-4 h-4" />Duplicate to {selectedTargetCoursesForModule.length} course(s)</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* Duplicate Assignment Dialog (unchanged)                           */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Dialog open={showDuplicateAssignmentDialog} onOpenChange={setShowDuplicateAssignmentDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="flex items-center gap-2 bg-white dark:bg-gray-800">
              <ClipboardList className="w-5 h-5" />Duplicate Assignment
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Copy this assignment to one or more courses. Set a new title for the copy.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-gray-900 dark:text-white">Source</Label>
              <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-600">
                <p className="font-semibold text-gray-900 dark:text-white">{selectedAssignmentForDuplicate?.title}</p>
                {selectedAssignmentForDuplicate?.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{selectedAssignmentForDuplicate.description}</p>
                )}
              </div>
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">New title (for all copies)</Label>
              <Input value={duplicateAssignmentTitle} onChange={(e) => setDuplicateAssignmentTitle(e.target.value)} placeholder="Copy of assignment title" className="mt-1 bg-white dark:bg-gray-800" />
            </div>
            <div>
              <Label className="text-gray-900 dark:text-white">Target courses</Label>
              <div className="space-y-2 max-h-64 overflow-y-auto border dark:border-gray-600 rounded-lg p-3 mt-2 bg-gray-50 dark:bg-gray-700/30">
                {courses.filter((c) => c.id !== course.id).map((c) => {
                  const isChecked = selectedTargetCoursesForAssignment.includes(c.id);
                  return (
                    <label key={c.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer ${isChecked ? "bg-indigo-50 dark:bg-indigo-900/20" : ""}`}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedTargetCoursesForAssignment((p) => [...p, c.id]);
                          else setSelectedTargetCoursesForAssignment((p) => p.filter((id) => id !== c.id));
                        }}
                        className="w-4 h-4 text-indigo-600 rounded"
                      />
                      <span className="font-medium text-gray-900 dark:text-white">{c.title || "Untitled"}</span>
                      {c.category && <Badge variant="secondary" className="text-xs">{c.category}</Badge>}
                    </label>
                  );
                })}
                {courses.filter((c) => c.id !== course.id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No other courses available</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-800">
            <Button variant="outline" onClick={() => { setShowDuplicateAssignmentDialog(false); setSelectedAssignmentForDuplicate(null); setSelectedTargetCoursesForAssignment([]); setDuplicateAssignmentTitle(""); }}>
              Cancel
            </Button>
            <Button
              onClick={handleDuplicateAssignmentSubmit}
              disabled={duplicatingAssignment || selectedTargetCoursesForAssignment.length === 0 || !duplicateAssignmentTitle?.trim()}
              className="gap-2"
            >
              {duplicatingAssignment ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Duplicating...</>
              ) : (
                <><Copy className="w-4 h-4" />Duplicate to {selectedTargetCoursesForAssignment.length} course(s)</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}