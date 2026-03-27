"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  FileText,
  AlertCircle,
  ExternalLink,
  BookOpen,
  File,
  RefreshCw,
  Shield,
  Play,
  Headphones,
  FileImage,
  Video,
  Music,
  Filter,
  ChevronDown,
  ChevronUp,
  Grid3x3,
  List,
  Layers,
  CheckCircle2,
  Circle,
  X,
} from "lucide-react";

// --- Modal Component ---
function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-700">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition z-10"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const API_ENDPOINTS = {
  resources: `${API_BASE_URL}/courses/student/enrolled-resources`,
  enrollments: `${API_BASE_URL}/enrollments/me`,
  markResourceComplete: (resourceId) =>
    `${API_BASE_URL}/resources/${resourceId}/complete`,
  markLessonComplete: (lessonId) =>
    `${API_BASE_URL}/lessons/${lessonId}/complete`,
  markModuleComplete: (moduleId) =>
    `${API_BASE_URL}/modules/${moduleId}/complete`,
  markCourseComplete: (courseId) =>
    `${API_BASE_URL}/courses/${courseId}/complete`,
  getCompletionStatus: `${API_BASE_URL}/resources/completion-status`,
  markResourceCompleted: `${API_BASE_URL}/courses/resources/mark-completed`,
  getCompletedResources: (courseId) =>
    courseId
      ? `${API_BASE_URL}/courses/resources/completed?course_id=${courseId}`
      : `${API_BASE_URL}/courses/resources/completed`,
  checkResourceCompletion: (lessonId, resourceName) =>
    `${API_BASE_URL}/courses/resources/check-completion/${lessonId}/${encodeURIComponent(
      resourceName
    )}`,
};

export function ResourcesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all-courses");
  const [selectedType, setSelectedType] = useState("all-types");
  const [selectedLevel, setSelectedLevel] = useState("all-levels");
  const [viewMode, setViewMode] = useState("grouped");
  const [expandedCourses, setExpandedCourses] = useState(new Set());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [completionStatus, setCompletionStatus] = useState({
    resources: {},
    lessons: {},
    modules: {},
    courses: {},
  });
  const [markingComplete, setMarkingComplete] = useState({});
  const [completedResources, setCompletedResources] = useState({});
  const [modalResource, setModalResource] = useState(null);
  const [playingAudioKey, setPlayingAudioKey] = useState(null);
  const [audioTime, setAudioTime] = useState(0);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => { setClientReady(true); }, []);
  useEffect(() => { if (clientReady) { fetchEnrollmentsAndResources(); } }, [clientReady]);

  const fetchEnrollmentsAndResources = async () => {
    try {
      setLoading(true);
      setError(null);

      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;

      if (!accessToken) throw new Error("Authentication required. Please login again.");

      let enrolledCourseIdsList = [];
      let enrolledCoursesList = [];

      try {
        const enrollmentsResponse = await fetch(API_ENDPOINTS.enrollments, {
          headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        });

        if (enrollmentsResponse.ok) {
          let enrollmentsData;
          try { enrollmentsData = await enrollmentsResponse.json(); } catch (jsonError) { console.warn("Error parsing enrollments JSON:", jsonError); }

          if (enrollmentsData) {
            let enrollmentsArray = [];
            if (Array.isArray(enrollmentsData)) enrollmentsArray = enrollmentsData;
            else if (enrollmentsData.enrollments && Array.isArray(enrollmentsData.enrollments)) enrollmentsArray = enrollmentsData.enrollments;
            else if (enrollmentsData.data && Array.isArray(enrollmentsData.data)) enrollmentsArray = enrollmentsData.data;

            enrolledCourseIdsList = enrollmentsArray
              .map((enrollment) => { const course = enrollment.courses || enrollment.course || {}; return course.id || enrollment.course_id; })
              .filter(Boolean);

            enrolledCoursesList = enrollmentsArray
              .map((enrollment) => { const course = enrollment.courses || enrollment.course || {}; return { id: course.id || enrollment.course_id, name: course.title || course.name || "Untitled Course" }; })
              .filter((course) => course.id && course.name);
          }
        } else if (enrollmentsResponse.status >= 500) {
          console.warn("Server error fetching enrollments, continuing anyway");
        }
      } catch (enrollErr) { console.warn("Error fetching enrollments (non-critical):", enrollErr); }

      setEnrolledCourseIds(enrolledCourseIdsList);
      setEnrolledCourses(enrolledCoursesList);
      await fetchResources(enrolledCourseIdsList);
    } catch (err) {
      console.error("Error fetching enrollments:", err);
      setError(err.message || "Failed to load resources");
      setResources([]);
      setLoading(false);
    }
  };

  const fetchResources = async (courseIds = []) => {
    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;

      if (!accessToken) throw new Error("Authentication required. Please login again.");

      let response = await fetch(API_ENDPOINTS.resources, {
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      });

      if (!response.ok) {
        if (response.status === 404) { setResources([]); setCourses([]); setLoading(false); return; }
        if (response.status >= 500) {
          let errorMessage = "Server error. Please try again.";
          try { const errorData = await response.json().catch(() => ({})); errorMessage = errorData.detail || errorData.message || errorMessage; } catch (e) {}
          console.error(`Server error (${response.status}):`, errorMessage);
          setResources([]); setCourses([]); setLoading(false); return;
        }
        if (response.status === 401) throw new Error("Authentication required. Please login again.");
        throw new Error(`Failed to fetch resources: ${response.status}`);
      }

      let data;
      try { data = await response.json(); } catch (jsonError) { console.error("Error parsing JSON response:", jsonError); setResources([]); setCourses([]); setLoading(false); return; }

      let flattenedResources = [];
      let coursesList = [];

      if (data.courses_with_resources && Array.isArray(data.courses_with_resources)) {
        data.courses_with_resources.forEach((course) => {
          coursesList.push({ id: course.id, name: course.title, description: course.description, thumbnail_url: course.thumbnail_url });
          if (course.modules && Array.isArray(course.modules)) {
            course.modules.forEach((module) => {
              if (module.lessons && Array.isArray(module.lessons)) {
                module.lessons.forEach((lesson) => {
                  if (lesson.resources && Array.isArray(lesson.resources)) {
                    lesson.resources.forEach((resource) => {
                      flattenedResources.push({
                        id: resource.id || `${course.id}-${module.id}-${lesson.id}-${resource.name}`,
                        resourceId: resource.id, name: resource.name, url: resource.url,
                        size: resource.size, type: resource.type, uploaded_at: resource.uploaded_at,
                        course_id: course.id, course_name: course.title, course_description: course.description,
                        course_thumbnail: course.thumbnail_url, module_id: module.id, module_name: module.title,
                        module_description: module.description, lesson_id: lesson.id, lesson_title: lesson.title,
                        lesson_description: lesson.description,
                        resource_count: lesson.resources_count || lesson.resources.length,
                        resource_description: resource.resource_description,
                      });
                    });
                  }
                });
              }
            });
          }
        });
      }

      setResources(flattenedResources);
      setCourses(coursesList);
      fetchCompletionStatus(flattenedResources).catch((err) => { console.warn("Error fetching completion status (non-critical):", err); });
    } catch (err) {
      console.error("Error fetching resources:", err);
      setError(err.message || "Failed to load resources");
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletionStatus = async (resourcesList = []) => {
    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;
      if (!accessToken) return;
      try {
        const storedStatus = localStorage.getItem("resource_completion_status");
        if (storedStatus) {
          try { const parsed = JSON.parse(storedStatus); setCompletionStatus(parsed); } catch (e) { console.warn("Error parsing stored completion status:", e); localStorage.removeItem("resource_completion_status"); }
        }
      } catch (storageErr) { console.warn("Error accessing localStorage:", storageErr); }
      fetchCompletedResources().catch((err) => { console.warn("Error fetching completed resources (non-critical):", err); });
    } catch (err) { console.warn("Error fetching completion status (non-critical):", err); }
  };

  const markResourceAsCompleted = async (lessonId, courseId, resourceName) => {
    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;
      if (!accessToken) { setError("Authentication required. Please login again."); return false; }

      const key = `${lessonId}-${resourceName}`;
      setMarkingComplete((prev) => ({ ...prev, [key]: true }));

      const url = new URL(API_ENDPOINTS.markResourceCompleted);
      url.searchParams.append("lesson_id", lessonId);
      url.searchParams.append("course_id", courseId);
      url.searchParams.append("resource_name", resourceName);

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to mark resource as completed: ${response.status}`);
      }

      const data = await response.json();
      setCompletedResources((prev) => ({ ...prev, [key]: true }));
      await fetchCompletedResources();
      return true;
    } catch (err) {
      console.error("Error marking resource as completed:", err);
      setError(err.message);
      return false;
    } finally {
      const key = `${lessonId}-${resourceName}`;
      setMarkingComplete((prev) => ({ ...prev, [key]: false }));
    }
  };

  const fetchCompletedResources = async (courseId = null) => {
    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;
      if (!accessToken) return;

      const url = courseId ? API_ENDPOINTS.getCompletedResources(courseId) : API_ENDPOINTS.getCompletedResources(null);
      const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } });

      if (!response.ok) {
        if (response.status === 404) { setCompletedResources({}); return; }
        if (response.status >= 500) { console.warn("Server error fetching completed resources (non-critical)"); return; }
        setCompletedResources({});
        return;
      }

      let data;
      try { data = await response.json(); } catch (jsonError) { console.warn("Error parsing completed resources JSON:", jsonError); return; }

      const completed = {};
      if (data.completed_resources && Array.isArray(data.completed_resources)) {
        data.completed_resources.forEach((item) => { const key = `${item.lesson_id}-${item.resource_name}`; completed[key] = true; });
      }
      setCompletedResources(completed);
    } catch (err) { console.warn("Error fetching completed resources (non-critical):", err); }
  };

  const checkResourceCompletion = async (lessonId, resourceName) => {
    try {
      const accessToken =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null;
      if (!accessToken) return false;
      const response = await fetch(API_ENDPOINTS.checkResourceCompletion(lessonId, resourceName), {
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error(`Failed to check resource completion: ${response.status}`);
      const data = await response.json();
      return data.is_completed || false;
    } catch (err) { console.error("Error checking resource completion:", err); return false; }
  };

  const filteredResources = useMemo(() => {
    let filtered = [...resources];
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (resource) =>
          resource.name?.toLowerCase().includes(query) ||
          resource.course_name?.toLowerCase().includes(query) ||
          resource.module_name?.toLowerCase().includes(query) ||
          resource.lesson_title?.toLowerCase().includes(query) ||
          resource.lesson_description?.toLowerCase().includes(query)
      );
    }
    if (selectedCourse !== "all-courses") {
      filtered = filtered.filter((resource) => {
        const courseName = resource.course_name || "";
        return courseName.toLowerCase() === selectedCourse.toLowerCase();
      });
    }
    if (selectedType !== "all-types") {
      filtered = filtered.filter((resource) => {
        const resourceType = resource.type?.toLowerCase() || "";
        if (selectedType === "pdf") return resourceType.includes("pdf");
        else if (selectedType === "audio" || selectedType === "mp3") return resourceType.includes("audio") || resourceType === "mp3" || resource.name?.toLowerCase().endsWith(".mp3");
        else if (selectedType === "video" || selectedType === "mp4") return resourceType.includes("video") || resourceType === "mp4" || resource.name?.toLowerCase().endsWith(".mp4");
        return resourceType.includes(selectedType.toLowerCase());
      });
    }
    if (selectedLevel !== "all-levels") {
      filtered = filtered.filter((resource) => {
        const moduleName = resource.module_name?.toLowerCase() || "";
        return moduleName.includes(selectedLevel.toLowerCase());
      });
    }
    return filtered;
  }, [resources, searchQuery, selectedCourse, selectedType, selectedLevel]);

  const groupedResources = useMemo(() => {
    const grouped = {};
    filteredResources.forEach((resource) => {
      const courseKey = resource.course_id;
      if (!grouped[courseKey]) {
        grouped[courseKey] = {
          course: { id: resource.course_id, name: resource.course_name, description: resource.course_description, thumbnail: resource.course_thumbnail },
          modules: {},
        };
      }
      const moduleKey = resource.module_id;
      if (!grouped[courseKey].modules[moduleKey]) {
        grouped[courseKey].modules[moduleKey] = { id: resource.module_id, name: resource.module_name, description: resource.module_description, resources: [] };
      }
      grouped[courseKey].modules[moduleKey].resources.push(resource);
    });
    return grouped;
  }, [filteredResources]);

  const resourceCompletionStats = useMemo(() => {
    const total = resources.length;
    const completed = resources.filter((r) => {
      const key = `${r.lesson_id}-${r.name}`;
      return completedResources[key] === true || completionStatus.resources[r.id] === true;
    }).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [resources, completionStatus, completedResources]);

  const moduleResourceStats = useMemo(() => {
    const stats = {};
    Object.values(groupedResources).forEach(courseGroup => {
      Object.entries(courseGroup.modules).forEach(([moduleId, moduleData]) => {
        const items = moduleData.resources;
        const total = items.length;
        const completed = items.filter(r => {
          const key = `${r.lesson_id}-${r.name}`;
          return completedResources[key] === true || completionStatus.resources[r.id] === true;
        }).length;
        stats[moduleId] = { total, completed, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
      });
    });
    return stats;
  }, [groupedResources, completedResources, completionStatus]);

  const pdfCompletionStats = useMemo(() => {
    const total = resources.filter(r => r.type && r.type.toLowerCase().includes("pdf")).length;
    const completed = resources.filter(r => {
      if (r.type && r.type.toLowerCase().includes("pdf")) {
        const key = `${r.lesson_id}-${r.name}`;
        return completedResources[key] === true || completionStatus.resources[r.id] === true;
      }
      return false;
    }).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [resources, completionStatus, completedResources]);

  const stats = useMemo(() => {
    const uniqueCourses = new Set(filteredResources.map((r) => r.course_id)).size;
    const uniqueModules = new Set(filteredResources.map((r) => r.module_id)).size;
    const pdfCount = filteredResources.filter((r) => r.type?.includes("pdf")).length;
    const videoCount = filteredResources.filter((r) => r.type?.includes("video")).length;
    const audioCount = filteredResources.filter((r) => r.type?.includes("audio")).length;
    return { totalResources: filteredResources.length, courses: uniqueCourses, modules: uniqueModules, pdfs: pdfCount, videos: videoCount, audio: audioCount };
  }, [filteredResources]);

  const completionStats = useMemo(() => {
    const totalResources = resources.length;
    const completedResourcesCount = Object.keys(completionStatus.resources || {}).filter((id) => completionStatus.resources[id] === true).length;
    const totalCourses = new Set(resources.map((r) => r.course_id)).size;
    const completedCourses = Object.keys(completionStatus.courses || {}).filter((id) => completionStatus.courses[id] === true).length;
    return {
      totalResources, completedResources: completedResourcesCount, totalCourses, completedCourses,
      progressPercentage: totalResources > 0 ? Math.round((completedResourcesCount / totalResources) * 100) : 0,
    };
  }, [resources, completionStatus]);

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const getFileIcon = (type) => {
    if (type?.includes("pdf")) return FileText;
    if (type?.includes("image")) return FileImage;
    if (type?.includes("video")) return Video;
    if (type?.includes("audio")) return Music;
    return File;
  };

  const handleViewInNewTab = (resource) => {
    if (!resource.url) { alert("Resource URL not available"); return; }
    window.open(resource.url, "_blank", "noopener,noreferrer");
  };

  const toggleCourse = (courseId) => {
    const newExpanded = new Set(expandedCourses);
    if (newExpanded.has(courseId)) newExpanded.delete(courseId);
    else newExpanded.add(courseId);
    setExpandedCourses(newExpanded);
  };

  const handleMarkResourceComplete = async (resource, afterSuccess) => {
    const key = `${resource.lesson_id}-${resource.name}`;
    setMarkingComplete((prev) => ({ ...prev, [key]: true }));
    try {
      const success = await markResourceAsCompleted(resource.lesson_id, resource.course_id, resource.name);
      if (success) {
        const newCompletionStatus = { ...completionStatus };
        newCompletionStatus.resources[resource.id] = true;
        setCompletionStatus(newCompletionStatus);
        const lessonResources = resources.filter((r) => r.lesson_id === resource.lesson_id);
        const allLessonResourcesComplete = lessonResources.every((r) => {
          const resourceKey = `${r.lesson_id}-${r.name}`;
          return completedResources[resourceKey] === true || newCompletionStatus.resources[r.id] === true;
        });
        if (allLessonResourcesComplete && lessonResources.length > 0) { newCompletionStatus.lessons[resource.lesson_id] = true; setCompletionStatus(newCompletionStatus); }
        if (afterSuccess && typeof afterSuccess === "function") afterSuccess();
      }
    } catch (err) {
      console.error("Error marking resource complete:", err);
      setError(err.message || "Failed to mark resource as complete");
    } finally {
      const key = `${resource.lesson_id}-${resource.name}`;
      setMarkingComplete((prev) => ({ ...prev, [key]: false }));
    }
  };

  // ─── Resource Card ──────────────────────────────────────────────────────────
  const ResourceCard = ({ resource }) => {
    const FileIcon = getFileIcon(resource.type);
    const isPdf  = resource.type?.includes("pdf");
    const isImage = resource.type?.includes("image");
    const isVideo = resource.type?.includes("video");
    const isAudio = resource.type?.includes("audio");
    const key = `${resource.lesson_id}-${resource.name}`;
    const isCompleted = completedResources[key] === true || completionStatus.resources[resource.id] === true;

    const iconGradient = isPdf
      ? "from-red-500 to-red-600"
      : isImage ? "from-teal-500 to-teal-600"
      : isVideo ? "from-purple-500 to-purple-600"
      : isAudio ? "from-orange-500 to-orange-600"
      : "from-blue-500 to-indigo-600";

    return (
      <button
        onClick={() => setModalResource(resource)}
        className={`group w-full text-left rounded-xl border-2 bg-white dark:bg-slate-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
          isCompleted
            ? "border-emerald-300 dark:border-emerald-600 ring-1 ring-emerald-100 dark:ring-emerald-900/50"
            : "border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600"
        }`}
        aria-label={`View details for resource "${resource.name}"`}
      >
        <div className="p-4">
          {/* Icon row */}
          <div className="flex items-start justify-between mb-3">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${iconGradient} flex items-center justify-center shadow-sm flex-shrink-0`}>
              <FileIcon className="w-5 h-5 text-white" />
            </div>
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-slate-200 dark:border-slate-600 group-hover:border-emerald-400 transition-colors flex-shrink-0" />
            )}
          </div>

          {/* Name */}
          <p className="font-semibold text-sm text-slate-800 dark:text-white line-clamp-2 leading-snug mb-3 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
            {resource.name}
          </p>

          {/* Meta footer */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/50 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Layers className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{resource.module_name}</span>
            </div>
            {resource.size && (
              <span className="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0">{formatFileSize(resource.size)}</span>
            )}
          </div>
        </div>
      </button>
    );
  };

  // ─── Resource Detail Modal ──────────────────────────────────────────────────
  const ResourceModal = () => {
    if (!modalResource) return null;
    const resource = modalResource;
    const FileIcon = getFileIcon(resource.type);
    const isPdf  = resource.type?.includes("pdf");
    const isImage = resource.type?.includes("image");
    const isVideo = resource.type?.includes("video");
    const isAudio = resource.type?.includes("audio");
    const key = `${resource.lesson_id}-${resource.name}`;
    const isCompleted = completedResources[key] === true || completionStatus.resources[resource.id] === true;
    const isMarking = markingComplete[key] === true;

    const [audioStarted, setAudioStarted] = useState(false);
    const [audioCurrentTime, setAudioCurrentTime] = useState(0);
    const [audioDuration, setAudioDuration] = useState(0);
    const [audioPlaying, setAudioPlaying] = useState(false);

    const audioElementId = "audio-" + Buffer.from((resource.lesson_id || "") + (resource.name || "")).toString("base64");

    const onModalClose = () => { setAudioPlaying(false); setAudioStarted(false); if (!isMarking) setModalResource(null); };

    const iconGradient = isPdf
      ? "from-red-500 to-red-600"
      : isImage ? "from-teal-500 to-teal-600"
      : isVideo ? "from-purple-500 to-purple-600"
      : isAudio ? "from-orange-500 to-orange-600"
      : "from-blue-500 to-indigo-600";

    const openBtnClass = isPdf
      ? "bg-red-500 hover:bg-red-600"
      : isImage ? "bg-teal-500 hover:bg-teal-600"
      : isVideo ? "bg-purple-500 hover:bg-purple-600"
      : isAudio ? "bg-orange-500 hover:bg-orange-600"
      : "bg-blue-500 hover:bg-blue-600";

    function handleAudioPlay() {
      const el = document.getElementById(audioElementId);
      if (el) { el.currentTime = audioCurrentTime || 0; el.play(); setAudioPlaying(true); setAudioStarted(true); }
    }
    function handleAudioPause() {
      const el = document.getElementById(audioElementId);
      if (el) { el.pause(); setAudioPlaying(false); }
    }
    function handleAudioEnded() { setAudioPlaying(false); setAudioStarted(false); setAudioCurrentTime(0); }
    function handleAudioProgress(e) { setAudioCurrentTime(e.target.currentTime || 0); setAudioDuration(e.target.duration || 0); }
    function handleAudioSeek(e) {
      const el = document.getElementById(audioElementId);
      if (el) { el.currentTime = parseFloat(e.target.value); setAudioCurrentTime(parseFloat(e.target.value)); }
    }

    const DescriptionSection = () => {
      if (resource.resource_description) {
        return (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">About this resource</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{resource.resource_description}</p>
          </div>
        );
      } else if (resource.lesson_description) {
        return (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Lesson info</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{resource.lesson_description}</p>
          </div>
        );
      }
      return <p className="text-sm text-slate-400 dark:text-slate-500 italic">No description available.</p>;
    };

    return (
      <Modal isOpen={!!modalResource} onClose={onModalClose}>
        {/* Top colour strip */}
        <div className={`h-1 w-full rounded-t-2xl bg-gradient-to-r ${iconGradient}`} />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-4 mb-4">
            <div className={`w-13 h-13 min-w-[3.25rem] min-h-[3.25rem] rounded-xl bg-gradient-to-br ${iconGradient} flex items-center justify-center shadow-md relative flex-shrink-0`}>
              <FileIcon className="w-6 h-6 text-white" />
              {isCompleted && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow ring-2 ring-white dark:ring-slate-900">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {isCompleted && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Completed
                  </span>
                )}
              </div>
              <h2 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{resource.name}</h2>
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[140px]">{resource.course_name}</span>
                <span className="opacity-40">/</span>
                <Layers className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                <span className="truncate max-w-[110px]">{resource.module_name}</span>
                {resource.size && (<><span className="opacity-40">·</span><span>{formatFileSize(resource.size)}</span></>)}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 mb-4" />

          {/* Audio player */}
          {isAudio && resource.url && (
            <div className="mb-4 p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
              <audio id={audioElementId} src={resource.url} controls={false}
                onTimeUpdate={handleAudioProgress} onEnded={handleAudioEnded} preload="auto" style={{ display: "none" }} />
              <div className="flex items-center gap-3">
                <Button size="sm" onClick={audioPlaying ? handleAudioPause : handleAudioPlay}
                  className="w-10 h-10 p-0 rounded-full bg-orange-500 hover:bg-orange-600 text-white flex-shrink-0 shadow">
                  {audioPlaying
                    ? <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14"><rect x="3" y="3" width="3.5" height="10" rx="1" /><rect x="9.5" y="3" width="3.5" height="10" rx="1" /></svg>
                    : <Play className="w-4 h-4" />}
                </Button>
                <div className="flex-1">
                  <input type="range" min={0} max={audioDuration || 1} value={audioCurrentTime} onChange={handleAudioSeek}
                    className="w-full accent-orange-500 h-1.5" />
                  <div className="flex justify-between text-xs text-orange-600 dark:text-orange-400 mt-1">
                    <span>{new Date(audioCurrentTime * 1000).toISOString().substr(14, 5)}</span>
                    <span>{audioDuration ? new Date(audioDuration * 1000).toISOString().substr(14, 5) : "00:00"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-5">
            <DescriptionSection />
          </div>

          {resource.uploaded_at && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
              Added {new Date(resource.uploaded_at).toLocaleDateString()}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={() => handleViewInNewTab(resource)} disabled={isMarking}
              className={`flex-1 gap-2 h-11 font-semibold text-white border-0 ${openBtnClass}`}>
              {isVideo ? <><Play className="w-4 h-4" />Watch</> : isPdf ? <><ExternalLink className="w-4 h-4" />Open PDF</> : <><ExternalLink className="w-4 h-4" />Open</>}
            </Button>
            <Button
              onClick={() => handleMarkResourceComplete(resource, () => setModalResource(null))}
              disabled={isCompleted || isMarking}
              className={`flex-1 gap-2 h-11 font-semibold border-0 ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 cursor-default hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              }`}>
              {isMarking ? <><RefreshCw className="w-4 h-4 animate-spin" />Saving…</>
               : isCompleted ? <><CheckCircle2 className="w-4 h-4" />Completed</>
               : <><Circle className="w-4 h-4" />Mark Complete</>}
            </Button>
          </div>
        </div>
      </Modal>
    );
  };

  // ─── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 rounded-full border-4 border-t-emerald-500 animate-spin" />
            <BookOpen className="absolute inset-0 m-auto w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300">Loading your resources…</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">This won't take long</p>
          </div>
        </div>
      </div>
    );
  }

  // ─── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <Card className="max-w-sm w-full border border-slate-200 dark:border-slate-700 shadow-xl">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-red-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Could not load resources</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
            </div>
            <Button onClick={fetchEnrollmentsAndResources} className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white h-10">
              <RefreshCw className="w-4 h-4" /> Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Main Render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-blue-500 to-indigo-600 flex items-center justify-center shadow-md flex-shrink-0">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Resources</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">All your course materials in one place</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
            {enrolledCourseIds.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {enrolledCourseIds.length} {enrolledCourseIds.length === 1 ? "Course" : "Courses"}
              </div>
            )}
            {completionStats.totalResources > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {resourceCompletionStats.completed}/{resourceCompletionStats.total} done
              </div>
            )}
          </div>
        </div>

        {/* ── Progress Bar ── */}
        {completionStats.totalResources > 0 && (
          <Card className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Overall Progress</span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{resourceCompletionStats.percent}%</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${resourceCompletionStats.percent}%` }} />
              </div>
              {pdfCompletionStats.total > 0 && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-red-500" /> PDF Progress
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {pdfCompletionStats.completed}/{pdfCompletionStats.total} ({pdfCompletionStats.percent}%)
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ── Filters ── */}
        <Card className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3 items-center">
              {/* Search */}
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search resources, modules, lessons…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-10 bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 rounded-lg text-sm focus-visible:ring-emerald-500"
                />
              </div>

              {/* Course */}
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="h-10 w-44 bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 rounded-lg text-sm">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <SelectValue placeholder="All Courses" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-800">
                  <SelectItem value="all-courses">All Courses</SelectItem>
                  {(courses.length > 0 ? courses : enrolledCourses).map((course) => (
                    <SelectItem key={course.id || course.name} value={course.name}>{course.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Type */}
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="h-10 w-36 bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 rounded-lg text-sm">
                  <div className="flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <SelectValue placeholder="All Types" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-800">
                  <SelectItem value="all-types">All Types</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                </SelectContent>
              </Select>

              {/* Level */}
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="h-10 w-36 bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 rounded-lg text-sm">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-800">
                  <SelectItem value="all-levels">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>

              {/* View toggle */}
              <div className="flex items-center gap-1 ml-auto bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
                <button onClick={() => setViewMode("grouped")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    viewMode === "grouped" ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}>
                  <List className="w-3.5 h-3.5" /> Grouped
                </button>
                <button onClick={() => setViewMode("grid")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    viewMode === "grid" ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}>
                  <Grid3x3 className="w-3.5 h-3.5" /> Grid
                </button>
              </div>

              {/* Clear */}
              {(searchQuery || selectedCourse !== "all-courses" || selectedType !== "all-types" || selectedLevel !== "all-levels") && (
                <button
                  onClick={() => { setSearchQuery(""); setSelectedCourse("all-courses"); setSelectedType("all-types"); setSelectedLevel("all-levels"); }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors border border-slate-200 dark:border-slate-600"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Content ── */}
        {filteredResources.length > 0 ? (
          viewMode === "grouped" ? (
            /* Grouped view */
            <div className="space-y-4">
              {Object.entries(groupedResources).map(([courseId, courseData]) => {
                const isExpanded = expandedCourses.has(courseId);
                const moduleCount = Object.keys(courseData.modules).length;
                const resourceCount = Object.values(courseData.modules).reduce((acc, m) => acc + m.resources.length, 0);
                const totalDone = Object.entries(courseData.modules).reduce((acc, [mid, m]) => {
                  return acc + m.resources.filter(r => {
                    const k = `${r.lesson_id}-${r.name}`;
                    return completedResources[k] === true || completionStatus.resources[r.id] === true;
                  }).length;
                }, 0);
                const coursePct = resourceCount > 0 ? Math.round((totalDone / resourceCount) * 100) : 0;

                return (
                  <Card key={courseId} className="border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden bg-white dark:bg-slate-800">
                    {/* Course header */}
                    <button className="w-full text-left group block" onClick={() => toggleCourse(courseId)}>
                      <div className="relative h-20 bg-gradient-to-br from-emerald-500 via-blue-500 to-indigo-600 overflow-hidden">
                        {courseData.course.thumbnail && (
                          <>
                            <img src={courseData.course.thumbnail} alt={courseData.course.name} className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/80 via-blue-600/70 to-indigo-700/80" />
                          </>
                        )}
                        <div className="absolute inset-0 px-5 flex items-center gap-4">
                          {courseData.course.thumbnail && (
                            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 border-2 border-white/40 shadow">
                              <img src={courseData.course.thumbnail} alt="" className="w-full h-full object-cover" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h2 className="font-bold text-white text-base line-clamp-1">{courseData.course.name}</h2>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-white/70">{moduleCount} {moduleCount === 1 ? "module" : "modules"}</span>
                              <span className="text-white/40">·</span>
                              <span className="text-xs text-white/70">{resourceCount} resources</span>
                              {completionStatus.courses[courseId] === true && (
                                <span className="text-xs font-semibold text-emerald-100 bg-emerald-500/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Complete
                                </span>
                              )}
                            </div>
                          </div>
                          {/* Progress ring */}
                          <div className="relative w-10 h-10 flex-shrink-0">
                            <svg viewBox="0 0 40 40" className="w-10 h-10 -rotate-90">
                              <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3.5" />
                              <circle cx="20" cy="20" r="15" fill="none" stroke="white" strokeWidth="3.5"
                                strokeDasharray={`${2 * Math.PI * 15}`}
                                strokeDashoffset={`${2 * Math.PI * 15 * (1 - coursePct / 100)}`}
                                strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-white font-bold" style={{ fontSize: "9px" }}>{coursePct}%</span>
                            </div>
                          </div>
                          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors flex-shrink-0">
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-white" /> : <ChevronDown className="w-4 h-4 text-white" />}
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20">
                          <div className="h-full bg-white/70 transition-all duration-700" style={{ width: `${coursePct}%` }} />
                        </div>
                      </div>
                    </button>

                    {/* Modules */}
                    {isExpanded && (
                      <CardContent className="p-0">
                        {Object.entries(courseData.modules).map(([moduleId, moduleData], modIdx) => {
                          const moduleStat = moduleResourceStats[moduleId] || { total: 0, completed: 0, percent: 0 };
                          const allModDone = moduleStat.completed === moduleStat.total && moduleStat.total > 0;

                          return (
                            <div key={moduleId} className={`${modIdx > 0 ? "border-t border-slate-100 dark:border-slate-700/50" : ""}`}>
                              {/* Module header */}
                              <div className="flex items-center gap-3 px-5 py-3 bg-slate-50/50 dark:bg-slate-800/50">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                                  allModDone ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                                }`}>
                                  {allModDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : modIdx + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{moduleData.name}</span>
                                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                                      {moduleStat.completed}/{moduleStat.total}
                                    </span>
                                    {allModDone && (
                                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">Done</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="flex-1 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden max-w-[120px]">
                                      <div className={`h-full rounded-full transition-all duration-500 ${allModDone ? "bg-emerald-500" : "bg-blue-500"}`}
                                        style={{ width: `${moduleStat.percent}%` }} />
                                    </div>
                                    <span className="text-xs text-slate-400 dark:text-slate-500">{moduleStat.percent}%</span>
                                  </div>
                                </div>
                              </div>

                              {/* Resources grid */}
                              <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                {moduleData.resources.map((resource) => (
                                  <ResourceCard key={resource.id} resource={resource} />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          ) : (
            /* Grid view */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">All Resources</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{filteredResources.length} {filteredResources.length === 1 ? "resource" : "resources"}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-700">
                  {resourceCompletionStats.completed}/{resourceCompletionStats.total} done ({resourceCompletionStats.percent}%)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredResources.map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </div>
          )
        ) : (
          /* Empty state */
          <Card className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <CardContent className="py-20 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">No Resources Found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                {searchQuery || selectedCourse !== "all-courses" || selectedType !== "all-types"
                  ? "Try adjusting your filters to find what you're looking for"
                  : enrolledCourseIds.length === 0
                  ? "Enrol in a course to access learning materials"
                  : "Resources will appear here once they're added to your courses"}
              </p>
              {(searchQuery || selectedCourse !== "all-courses" || selectedType !== "all-types" || selectedLevel !== "all-levels") && (
                <Button variant="outline" className="mt-5"
                  onClick={() => { setSearchQuery(""); setSelectedCourse("all-courses"); setSelectedType("all-types"); setSelectedLevel("all-levels"); }}>
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal */}
      <ResourceModal />
    </div>
  );
}