"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  UploadCloud,
  Copy,
  BookOpen,
  Search,
  Filter,
  Edit,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Video,
  Play,
  RefreshCw,
  Plus,
  FolderOpen,
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Course {
  id: string;
  title: string;
  description?: string;
}

interface Module {
  id: string;
  title: string;
  description?: string;
  course_id: string;
  course_title?: string;
  order_no?: number;
  lesson_count?: number;
}

interface Lesson {
  id: string;
  title: string;
  description?: string;
  duration?: number;
  video_url?: string;
  order_no?: number;
  course_id: string;
  course_title?: string;
  module_id?: string;
  module_title?: string;
  type?: string;
  resources?: any;
}

export default function ResourcesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"modules" | "lessons">("modules");
  
  // Lesson duplication state
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedTargetCourses, setSelectedTargetCourses] = useState<string[]>([]);
  const [duplicating, setDuplicating] = useState(false);
  
  // Module duplication state
  const [showDuplicateModuleDialog, setShowDuplicateModuleDialog] = useState(false);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [selectedTargetCoursesForModule, setSelectedTargetCoursesForModule] = useState<string[]>([]);
  const [duplicatingModule, setDuplicatingModule] = useState(false);
  
  const [successMessage, setSuccessMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // New dialog state for target module and title (for each target course)
  const [targetModules, setTargetModules] = useState<Record<string, { module_id: string, title: string }>>({});
  const [moduleLoading, setModuleLoading] = useState<Record<string, boolean>>({});
  const [moduleOptions, setModuleOptions] = useState<Record<string, Array<{ id: string, title: string }>>>({});

  // Create lesson state
  const [showCreateLessonDialog, setShowCreateLessonDialog] = useState(false);
  const [selectedCourseForCreate, setSelectedCourseForCreate] = useState<string>("");
  const [selectedModuleForCreate, setSelectedModuleForCreate] = useState<string>("");
  const [availableModulesForCreate, setAvailableModulesForCreate] = useState<Array<{ id: string, title: string }>>([]);
  const [loadingModulesForCreate, setLoadingModulesForCreate] = useState(false);
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    description: "",
    duration: 0,
    video_url: "",
    order_no: 1,
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      fetchModules();
      fetchLessons();
    }
  }, [courses]);

  // When target courses are selected or selectedLesson changes, fetch module options for each
  useEffect(() => {
    if (!selectedLesson) {
      setTargetModules({});
      setModuleOptions({});
      setModuleLoading({});
      return;
    }

    const fetchAllModules = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      let newModuleLoading = { ...moduleLoading };
      let newModuleOptions = { ...moduleOptions };
      let newTargetModules = { ...targetModules };

      for (const courseId of selectedTargetCourses) {
        newModuleLoading[courseId] = true;
        setModuleLoading({ ...newModuleLoading }); // flush state for spinner if desired

        // Fetch modules for this course
        const modulesResponse = await fetch(
          `${API_BASE_URL}/courses/${courseId}/modules`,
          {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (modulesResponse.status === 401) {
          console.warn(`Unauthorized access when fetching modules for course ${courseId}`);
          return;
        }
        let options: Array<{ id: string; title: string }> = [];
        if (modulesResponse.ok) {
          const modulesData = await modulesResponse.json();
          const modulesArr = Array.isArray(modulesData) ? modulesData : (modulesData.modules || modulesData.data || []);
          options = modulesArr.map((module: any) => ({
            id: module.id,
            title: module.title || module.name || "Untitled Module",
          }));
        }
        newModuleOptions[courseId] = options;
        // Default: select first module, or "__create_new__" if not present
        if (!newTargetModules[courseId]) {
          // Set default values if not already set
          newTargetModules[courseId] = {
            module_id: options.length > 0 ? options[0].id : "__create_new__",
            title: selectedLesson.title || "",
          };
        } else {
          // If previously selected, update module_id if it's still "__create_new__" and we have modules
          if (newTargetModules[courseId].module_id === "__create_new__" && options.length > 0) {
            newTargetModules[courseId] = {
              ...newTargetModules[courseId],
              module_id: options[0].id,
            };
          } else if (!newTargetModules[courseId].module_id || newTargetModules[courseId].module_id === "") {
            // If module_id is empty, set it to first available or "__create_new__"
            newTargetModules[courseId] = {
              ...newTargetModules[courseId],
              module_id: options.length > 0 ? options[0].id : "__create_new__",
            };
          }
          // Ensure title is set if missing
          if (!newTargetModules[courseId].title || newTargetModules[courseId].title.trim() === "") {
            newTargetModules[courseId] = {
              ...newTargetModules[courseId],
              title: selectedLesson.title || "",
            };
          }
        }

        newModuleLoading[courseId] = false;
        setModuleLoading({ ...newModuleLoading });
        setModuleOptions({ ...newModuleOptions });
        setTargetModules({ ...newTargetModules });
      }
      // Remove any deleted courses from map
      const filteredTargetModules: Record<string, { module_id: string, title: string }> = {};
      const filteredModuleOptions: Record<string, Array<{ id: string, title: string }>> = {};
      const filteredModuleLoading: Record<string, boolean> = {};
      for (const courseId of selectedTargetCourses) {
        if (newTargetModules[courseId]) filteredTargetModules[courseId] = newTargetModules[courseId];
        if (newModuleOptions[courseId]) filteredModuleOptions[courseId] = newModuleOptions[courseId];
        if (newModuleLoading[courseId] !== undefined) filteredModuleLoading[courseId] = newModuleLoading[courseId];
      }
      setTargetModules(filteredTargetModules);
      setModuleOptions(filteredModuleOptions);
      setModuleLoading(filteredModuleLoading);
    };

    if (selectedTargetCourses.length > 0 && selectedLesson) {
      fetchAllModules();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTargetCourses, selectedLesson]);

  const fetchModules = async () => {
    if (courses.length === 0) return;
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }
      const allModules: Module[] = [];
      for (const course of courses) {
        try {
          const modulesResponse = await fetch(
            `${API_BASE_URL}/courses/${course.id}/modules`,
            {
              method: "GET",
              headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (modulesResponse.status === 401) {
            console.warn(`Unauthorized access when fetching modules for course ${course.id}`);
            continue;
          }
          if (modulesResponse.ok) {
            const modulesData = await modulesResponse.json();
            const modulesArr = Array.isArray(modulesData)
              ? modulesData
              : modulesData.modules || modulesData.data || [];
            
            // Fetch lesson count for each module
            for (const courseModule of modulesArr) {
              try {
                const lessonsResponse = await fetch(
                  `${API_BASE_URL}/courses/modules/${courseModule.id}/lessons`,
                  {
                    method: "GET",
                    headers: {
                      "Authorization": `Bearer ${token}`,
                      "Content-Type": "application/json",
                    },
                  }
                );
                let lessonCount = 0;
                if (lessonsResponse.ok) {
                  const lessonsData = await lessonsResponse.json();
                  const moduleLessons = Array.isArray(lessonsData)
                    ? lessonsData
                    : lessonsData.lessons || lessonsData.data || [];
                  lessonCount = moduleLessons.length;
                }
                
                allModules.push({
                  ...courseModule,
                  course_id: course.id,
                  course_title: course.title,
                  lesson_count: lessonCount,
                });
              } catch (err) {
                console.error(`Error fetching lessons for module ${courseModule.id}:`, err);
                allModules.push({
                  ...courseModule,
                  course_id: course.id,
                  course_title: course.title,
                  lesson_count: 0,
                });
              }
            }
          }
        } catch (err) {
          console.error(`Error fetching modules for course ${course.id}:`, err);
        }
      }

      setModules(allModules);
      setError("");
    } catch (err) {
      console.error("Error fetching modules:", err);
      setError("Failed to fetch modules. Please try again.");
    }
  };

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // Handle 401 Unauthorized specifically
      if (response.status === 401) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: "Unauthorized access" };
        }
        setError(errorData.message || "Unauthorized access. Please login again.");
        return;
      }

      const data = await response.json();

      if (response.ok) {
        // Handle API response structure: { courses: [...] } or just array
        const coursesArray = data.courses || data || [];
        setCourses(
          Array.isArray(coursesArray) 
            ? coursesArray.map((course: any) => ({
                id: course.id,
                title: course.title || course.name || "Untitled Course",
                description: course.description,
              }))
            : []
        );
        setError("");
        setLoading(false);
      } else {
        if (data.message) {
          setError(data.message);
        } else if (typeof data.detail === 'string') {
          setError(data.detail);
        } else {
          setError("Failed to fetch courses");
        }
        console.error("Failed to fetch courses:", response.status, data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError(`Error: ${error.message || "Failed to fetch courses"}`);
      }
    }
  };

  const fetchLessons = useCallback(async () => {
    if (courses.length === 0) return;
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        setLoading(false);
        return;
      }
      const allLessons: Lesson[] = [];
      for (const course of courses) {
        try {
          const modulesResponse = await fetch(
            `${API_BASE_URL}/courses/${course.id}/modules`,
            {
              method: "GET",
              headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (modulesResponse.status === 401) {
            console.warn(`Unauthorized access when fetching modules for course ${course.id}`);
            continue;
          }
          if (modulesResponse.ok) {
            const modulesData = await modulesResponse.json();
            const modules = Array.isArray(modulesData)
              ? modulesData
              : modulesData.modules || modulesData.data || [];
            for (const courseModule of modules) {
              try {
                const lessonsResponse = await fetch(
                  `${API_BASE_URL}/courses/modules/${courseModule.id}/lessons`,
                  {
                    method: "GET",
                    headers: {
                      "Authorization": `Bearer ${token}`,
                      "Content-Type": "application/json",
                    },
                  }
                );

                if (lessonsResponse.status === 401) {
                  console.warn(`Unauthorized access when fetching lessons for module ${courseModule.id}`);
                  continue;
                }
                if (lessonsResponse.ok) {
                  const lessonsData = await lessonsResponse.json();
                  const moduleLessons = Array.isArray(lessonsData)
                    ? lessonsData
                    : lessonsData.lessons || lessonsData.data || [];
                  allLessons.push(
                    ...moduleLessons.map((lesson: any) => ({
                      ...lesson,
                      course_id: course.id,
                      course_title: course.title,
                      module_id: courseModule.id,
                      module_title: courseModule.title || courseModule.name || "Untitled Module",
                    }))
                  );
                } else {
                  const errorData = await lessonsResponse.json().catch(() => ({}));
                  console.warn(`Failed to fetch lessons for module ${courseModule.id}:`, errorData);
                }
              } catch (err) {
                console.error(`Error fetching lessons for module ${courseModule.id}:`, err);
              }
            }
          }
        } catch (err) {
          console.error(`Error fetching modules for course ${course.id}:`, err);
        }
      }

      setLessons(allLessons);
      setError("");
    } catch (err) {
      console.error("Error fetching lessons:", err);
      setError("Failed to fetch lessons. Please try again.");
    }
  }, [API_BASE_URL, courses]);

  // Removed - now handled in the useEffect above

  const handleDuplicateLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setSelectedTargetCourses([]);
    setTargetModules({});
    setModuleOptions({});
    setModuleLoading({});
    setShowDuplicateDialog(true);
  };

  const handleDuplicateModule = (module: Module) => {
    setSelectedModule(module);
    setSelectedTargetCoursesForModule([]);
    setShowDuplicateModuleDialog(true);
  };

  const handleDuplicateModuleSubmit = async () => {
    if (!selectedModule || selectedTargetCoursesForModule.length === 0) {
      setError("Please select at least one target course");
      return;
    }

    try {
      setDuplicatingModule(true);
      setError("");
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      // Duplicate module to each selected course using module_id and course_id
      const duplicatePromises = selectedTargetCoursesForModule.map(async (courseId) => {
        try {
          // Try using dedicated duplicate endpoint first: POST /courses/modules/{module_id}/duplicate?destination_course_id={course_id}
          const duplicateUrl = new URL(
            `${API_BASE_URL}/courses/modules/${selectedModule.id}/duplicate`
          );
          duplicateUrl.searchParams.append("destination_course_id", courseId);

          const duplicateResponse = await fetch(duplicateUrl.toString(), {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });

          if (duplicateResponse.ok) {
            const responseData = await duplicateResponse.json();
            const duplicatedModule = responseData.module || responseData.data || responseData;
            const lessonCount = responseData.lessons_duplicated || responseData.lesson_count || selectedModule.lesson_count || 0;

            return {
              success: true,
              courseId,
              moduleId: duplicatedModule.id || duplicatedModule.module_id,
              lessonsDuplicated: lessonCount,
              totalLessons: selectedModule.lesson_count || 0,
            };
          }

          // Fallback: If dedicated endpoint doesn't exist, use manual approach
          const errorData = await duplicateResponse.json().catch(() => ({}));
          
          // If it's a 404 or method not allowed, use fallback approach
          if (duplicateResponse.status === 404 || duplicateResponse.status === 405) {
            return await duplicateModuleManually(courseId, token);
          }

          // Otherwise, it's a real error
          let errorMessage = "Failed to duplicate module";
          if (errorData.detail) {
            if (Array.isArray(errorData.detail)) {
              errorMessage = errorData.detail
                .map((err: any) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
                .join(", ");
            } else if (typeof errorData.detail === "string") {
              errorMessage = errorData.detail;
            }
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
          throw new Error(errorMessage);
        } catch (err: any) {
          console.error(`Error duplicating module for course ${courseId}:`, err);
          return {
            success: false,
            courseId,
            error: err.message || "Unknown error",
          };
        }
      });

      const results = await Promise.all(duplicatePromises);
      const successful = results.filter((r): r is { success: true; courseId: string; moduleId: string; lessonsDuplicated: number; totalLessons: number } => r.success);
      const failed = results.filter((r): r is { success: false; courseId: string; error: string } => !r.success);

      if (successful.length > 0) {
        const totalLessonsDuplicated = successful.reduce((sum, r) => sum + r.lessonsDuplicated, 0);
        setSuccessMessage(
          `Successfully duplicated module "${selectedModule.title}" to ${successful.length} course(s)${totalLessonsDuplicated > 0 ? ` with ${totalLessonsDuplicated} lesson(s)` : ""}`
        );
        if (failed.length > 0) {
          setError(`Failed to duplicate to ${failed.length} course(s). Please check the console for details.`);
        }
        setShowDuplicateModuleDialog(false);
        setSelectedModule(null);
        setSelectedTargetCoursesForModule([]);
        setTimeout(() => {
          fetchModules();
          fetchLessons();
        }, 1000);
      } else {
        const errorMessages = failed
          .map(f => f.error)
          .filter((msg): msg is string => msg !== null && msg !== undefined);
        const courseNames = failed.map(f => {
          const course = courses.find(c => c.id === f.courseId);
          return course?.title || f.courseId;
        });
        setError(
          `Failed to duplicate module to ${failed.length} course(s): ${courseNames.join(", ")}. Errors: ${errorMessages.join("; ") || "Please try again."}`
        );
      }
    } catch (err: any) {
      console.error("Error duplicating module:", err);
      setError(`Error: ${err.message || "Network error. Please check your connection and try again."}`);
    } finally {
      setDuplicatingModule(false);
    }
  };

  // Fallback function for manual module duplication
  const duplicateModuleManually = async (courseId: string, token: string) => {
    // Fetch all lessons in the source module
    const sourceLessonsResponse = await fetch(
      `${API_BASE_URL}/courses/modules/${selectedModule!.id}/lessons`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    let sourceLessons: any[] = [];
    if (sourceLessonsResponse.ok) {
      const lessonsData = await sourceLessonsResponse.json();
      sourceLessons = Array.isArray(lessonsData)
        ? lessonsData
        : lessonsData.lessons || lessonsData.data || [];
    }

    // Create the module in the target course
    const createModuleResponse = await fetch(
      `${API_BASE_URL}/courses/${courseId}/modules`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: selectedModule!.title,
          description: selectedModule!.description || "",
          order_no: selectedModule!.order_no || 1,
        }),
      }
    );

    if (!createModuleResponse.ok) {
      const errorData = await createModuleResponse.json().catch(() => ({}));
      let errorMessage = "Failed to create module";
      if (errorData.detail) {
        if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail
            .map((err: any) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
            .join(", ");
        } else if (typeof errorData.detail === "string") {
          errorMessage = errorData.detail;
        }
      } else if (errorData.message) {
        errorMessage = errorData.message;
      }
      throw new Error(errorMessage);
    }

    const newModule = await createModuleResponse.json();
    const newModuleId = newModule.id || newModule.module?.id || newModule.data?.id;

    if (!newModuleId) {
      throw new Error("Failed to get new module ID");
    }

    // Duplicate all lessons from the source module to the new module
    const lessonDuplicatePromises = sourceLessons.map(async (lesson) => {
      try {
        const duplicateUrl = new URL(
          `${API_BASE_URL}/courses/lessons/${lesson.id}/duplicate`
        );
        duplicateUrl.searchParams.append("destination_module_id", newModuleId);

        const duplicateResponse = await fetch(duplicateUrl.toString(), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });

        if (!duplicateResponse.ok) {
          const errorData = await duplicateResponse.json().catch(() => ({}));
          console.warn(`Failed to duplicate lesson ${lesson.id}:`, errorData);
          return { success: false, lessonId: lesson.id };
        }

        return { success: true, lessonId: lesson.id };
      } catch (err) {
        console.error(`Error duplicating lesson ${lesson.id}:`, err);
        return { success: false, lessonId: lesson.id };
      }
    });

    const lessonResults = await Promise.all(lessonDuplicatePromises);
    const successfulLessons = lessonResults.filter(r => r.success).length;

    return {
      success: true,
      courseId,
      moduleId: newModuleId,
      lessonsDuplicated: successfulLessons,
      totalLessons: sourceLessons.length,
    };
  };

  const handleCreateLesson = () => {
    setLessonForm({
      title: "",
      description: "",
      duration: 0,
      video_url: "",
      order_no: 1,
    });
    setSelectedCourseForCreate("");
    setSelectedModuleForCreate("");
    setAvailableModulesForCreate([]);
    setShowCreateLessonDialog(true);
  };

  // Fetch modules when course is selected for creating lesson
  useEffect(() => {
    const fetchModulesForCreate = async () => {
      if (!selectedCourseForCreate) {
        setAvailableModulesForCreate([]);
        setSelectedModuleForCreate("");
        return;
      }

      try {
        setLoadingModulesForCreate(true);
        const token = localStorage.getItem("access_token");
        if (!token) {
          setError("No access token found. Please login again.");
          return;
        }

        const modulesResponse = await fetch(
          `${API_BASE_URL}/courses/${selectedCourseForCreate}/modules`,
          {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (modulesResponse.status === 401) {
          setError("Unauthorized access. Please login again.");
          return;
        }

        if (modulesResponse.ok) {
          const modulesData = await modulesResponse.json();
          const modulesArr = Array.isArray(modulesData) 
            ? modulesData 
            : (modulesData.modules || modulesData.data || []);
          const formattedModules = modulesArr.map((module: any) => ({
            id: module.id,
            title: module.title || module.name || "Untitled Module",
          }));
          setAvailableModulesForCreate(formattedModules);
          // Auto-select first module if available
          if (formattedModules.length > 0 && !selectedModuleForCreate) {
            setSelectedModuleForCreate(formattedModules[0].id);
          }
        } else {
          const errorData = await modulesResponse.json().catch(() => ({}));
          setError(errorData.message || "Failed to fetch modules");
        }
      } catch (err) {
        console.error("Error fetching modules:", err);
        setError("Failed to fetch modules. Please try again.");
      } finally {
        setLoadingModulesForCreate(false);
      }
    };

    fetchModulesForCreate();
  }, [selectedCourseForCreate, selectedModuleForCreate]);

  const handleCreateLessonSubmit = async () => {
    if (!selectedCourseForCreate || !selectedModuleForCreate) {
      setError("Please select a course and module");
      return;
    }

    if (!lessonForm.title || !lessonForm.title.trim()) {
      setError("Please enter a lesson title");
      return;
    }

    try {
      setCreatingLesson(true);
      setError("");
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const lessonPayload = {
        module_id: selectedModuleForCreate,
        title: lessonForm.title.trim(),
        description: lessonForm.description || "",
        duration: lessonForm.duration || 0,
        video_url: lessonForm.video_url || "https://example.com/",
        order_no: lessonForm.order_no || 1,
        resources: {},
      };

      console.log("Creating lesson:", lessonPayload);

      const createLessonResponse = await fetch(
        `${API_BASE_URL}/courses/lessons`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(lessonPayload),
        }
      );

      const responseData = await createLessonResponse.json();

      if (!createLessonResponse.ok) {
        console.error("Failed to create lesson:", responseData);
        
        // Handle validation errors
        let errorMessage = "Failed to create lesson";
        if (responseData.detail) {
          if (Array.isArray(responseData.detail)) {
            errorMessage = responseData.detail
              .map((err: any) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
              .join(", ");
          } else if (typeof responseData.detail === "string") {
            errorMessage = responseData.detail;
          } else if (responseData.detail.message) {
            errorMessage = responseData.detail.message;
          }
        } else if (responseData.message) {
          errorMessage = responseData.message;
        }
        
        setError(errorMessage);
        return;
      }

      setSuccessMessage("Lesson created successfully!");
      setShowCreateLessonDialog(false);
      setLessonForm({
        title: "",
        description: "",
        duration: 0,
        video_url: "",
        order_no: 1,
      });
      setSelectedCourseForCreate("");
      setSelectedModuleForCreate("");
      setAvailableModulesForCreate([]);
      
      // Refresh lessons
      setTimeout(() => {
        fetchLessons();
      }, 1000);
    } catch (err: any) {
      console.error("Error creating lesson:", err);
      setError(`Error: ${err.message || "Network error. Please check your connection and try again."}`);
    } finally {
      setCreatingLesson(false);
    }
  };

  // Validation helper: Check if all required fields per target are present
  function validateTargetEntries() {
    if (selectedTargetCourses.length === 0) return false;
    
    for (const courseId of selectedTargetCourses) {
      const info = targetModules[courseId];
      // Check if modules are still loading for this course
      if (moduleLoading[courseId]) {
        return false; // Wait for modules to load
      }
      // If info doesn't exist, check if we can use defaults
      if (!info) {
        // If modules are available, we can use the first one as default
        const availableModules = moduleOptions[courseId] || [];
        if (availableModules.length === 0 && !selectedLesson?.title) {
          return false; // Need at least a title
        }
        // If we have modules or a title, we can proceed (will use defaults in handleDuplicate)
        continue;
      }
      // Validate that module_id is set (can be "__create_new__" or a valid module ID)
      if (!info.module_id || info.module_id === "") {
        return false;
      }
      // Validate that title is set
      if (!info.title || info.title.trim().length === 0) {
        return false;
      }
    }
    return true;
  }

  const handleDuplicate = async () => {
    if (!selectedLesson || selectedTargetCourses.length === 0) {
      setError("Please select at least one target course");
      return;
    }

    // Ensure all selected courses have valid module_id and title
    const validatedTargets: Record<string, { module_id: string; title: string }> = {};
    for (const courseId of selectedTargetCourses) {
      let info = targetModules[courseId];
      
      // If info doesn't exist or is incomplete, set defaults
      if (!info) {
        const defaultModuleId = moduleOptions[courseId]?.[0]?.id || "__create_new__";
        const defaultTitle = selectedLesson.title || "";
        info = {
          module_id: defaultModuleId,
          title: defaultTitle,
        };
        validatedTargets[courseId] = info;
      } else {
        // Ensure module_id and title are set
        const moduleId = info.module_id || moduleOptions[courseId]?.[0]?.id || "__create_new__";
        const title = info.title?.trim() || selectedLesson.title || "";
        
        if (!title || title.length === 0) {
          setError(`Please specify a lesson title for course: ${courses.find(c => c.id === courseId)?.title || courseId}`);
          return;
        }
        
        validatedTargets[courseId] = {
          module_id: moduleId,
          title: title,
        };
      }
    }

    try {
      setDuplicating(true);
      setError("");
      const token = localStorage.getItem("access_token");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      // Duplicate lesson to each selected course
      const duplicatePromises = selectedTargetCourses.map(async (courseId) => {
        const { module_id, title } = validatedTargets[courseId];
        let usedModuleId = module_id;

        // If "Create new module" is desired (__create_new__), create one first
        if (module_id === "__create_new__" || module_id === "") {
          try {
            const createModuleResponse = await fetch(
              `${API_BASE_URL}/courses/${courseId}/modules`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  title: "Module 1",
                  description: "Default module",
                }),
              }
            );
            
            if (createModuleResponse.ok) {
              const newModule = await createModuleResponse.json();
              usedModuleId = newModule.id || newModule.module?.id || newModule.data?.id;
              if (!usedModuleId) {
                console.error("Failed to get module ID from response:", newModule);
                throw new Error("Failed to create module: invalid response");
              }
            } else {
              const errorData = await createModuleResponse.json().catch(() => ({}));
              console.error(`Failed to create module for course ${courseId}:`, errorData);
              
              // Handle validation errors (array of error objects)
              let errorMessage = "Unknown error";
              if (errorData.detail) {
                if (Array.isArray(errorData.detail)) {
                  // Validation errors format: [{ type, loc, msg, input }]
                  errorMessage = errorData.detail
                    .map((err: any) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
                    .join(", ");
                } else if (typeof errorData.detail === "string") {
                  errorMessage = errorData.detail;
                } else if (errorData.detail.message) {
                  errorMessage = errorData.detail.message;
                }
              } else if (errorData.message) {
                errorMessage = errorData.message;
              }
              
              throw new Error(`Failed to create module: ${errorMessage}`);
            }
          } catch (err) {
            console.error(`Error creating module for course ${courseId}:`, err);
            throw err;
          }
        }

        // Validate that we have a valid module_id and title before making the request
        if (!usedModuleId || usedModuleId === "__create_new__" || usedModuleId === "") {
          throw new Error("Invalid module ID");
        }
        
        if (!title || title.trim().length === 0) {
          throw new Error("Lesson title is required");
        }

        // Use the dedicated duplicate endpoint
        try {
          console.log(`Duplicating lesson ${selectedLesson.id} to module ${usedModuleId} in course ${courseId}`);

          // Use the duplicate endpoint: POST /courses/lessons/{lesson_id}/duplicate?destination_module_id={module_id}
          const duplicateUrl = new URL(
            `${API_BASE_URL}/courses/lessons/${selectedLesson.id}/duplicate`
          );
          duplicateUrl.searchParams.append("destination_module_id", usedModuleId);

          const duplicateResponse = await fetch(duplicateUrl.toString(), {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });

          const responseData = await duplicateResponse.json();

          if (!duplicateResponse.ok) {
            console.error(`Failed to duplicate lesson for course ${courseId}:`, responseData);
            
            // Handle validation errors (array of error objects)
            let errorMessage = "Failed to duplicate lesson";
            if (responseData.detail) {
              if (Array.isArray(responseData.detail)) {
                // Validation errors format: [{ type, loc, msg, input }]
                errorMessage = responseData.detail
                  .map((err: any) => err.msg || `${err.loc?.join(".")}: ${err.msg || "validation error"}`)
                  .join(", ");
              } else if (typeof responseData.detail === "string") {
                errorMessage = responseData.detail;
              } else if (responseData.detail.message) {
                errorMessage = responseData.detail.message;
              }
            } else if (responseData.message) {
              errorMessage = responseData.message;
            }
            
            throw new Error(errorMessage);
          }

          // If the API returns the duplicated lesson, we can optionally update the title if it was customized
          const duplicatedLesson = responseData.duplicated_lesson || responseData.data;
          if (duplicatedLesson && title.trim() !== selectedLesson.title) {
            // If user customized the title, update it via PATCH
            try {
              const updateUrl = `${API_BASE_URL}/courses/lessons/${duplicatedLesson.id}`;
              const updateResponse = await fetch(updateUrl, {
                method: "PATCH",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  title: title.trim(),
                }),
              });

              if (!updateResponse.ok) {
                console.warn(`Failed to update duplicated lesson title, but duplication succeeded`);
              }
            } catch (updateErr) {
              console.warn(`Error updating duplicated lesson title:`, updateErr);
              // Don't fail the whole operation if title update fails
            }
          }

          return { success: true, courseId };
        } catch (err: any) {
          console.error(`Error duplicating lesson for course ${courseId}:`, err);
          
          // Extract error message properly
          let errorMessage = "Unknown error";
          if (err instanceof Error) {
            errorMessage = err.message;
          } else if (typeof err === "string") {
            errorMessage = err;
          } else if (err?.message) {
            errorMessage = err.message;
          } else if (err?.detail) {
            if (Array.isArray(err.detail)) {
              errorMessage = err.detail
                .map((e: any) => e.msg || `${e.loc?.join(".")}: ${e.msg || "validation error"}`)
                .join(", ");
            } else {
              errorMessage = String(err.detail);
            }
          }
          
          return { success: false, courseId, error: errorMessage };
        }
      });

      const results = await Promise.all(duplicatePromises);
      const successful = results.filter((r): r is { success: true; courseId: string } => r.success);
      const failed = results.filter((r): r is { success: false; courseId: string; error: string } => !r.success);

      if (successful.length > 0) {
        setSuccessMessage(`Successfully duplicated lesson to ${successful.length} course(s)`);
        if (failed.length > 0) {
          setError(`Failed to duplicate to ${failed.length} course(s). Please check the console for details.`);
        }
        setShowDuplicateDialog(false);
        setSelectedLesson(null);
        setSelectedTargetCourses([]);
        setTargetModules({});
        setModuleOptions({});
        setModuleLoading({});
        setTimeout(() => {
          fetchLessons();
        }, 1000);
      } else {
        const errorMessages = failed
          .map(f => {
            if (!f.error) return null;
            // Handle both string and object errors
            if (typeof f.error === "string") {
              return f.error;
            } else if (f.error && typeof f.error === "object") {
              // If it's an error object, try to extract message
              return (f.error as any).message || (f.error as any).msg || JSON.stringify(f.error);
            }
            return String(f.error);
          })
          .filter((msg): msg is string => msg !== null);
        
        const courseNames = failed.map(f => {
          const course = courses.find(c => c.id === f.courseId);
          return course?.title || f.courseId;
        });
        
        setError(`Failed to duplicate lesson to ${failed.length} course(s): ${courseNames.join(", ")}. Errors: ${errorMessages.join("; ") || "Please try again."}`);
      }
    } catch (err: any) {
      console.error("Error duplicating lesson:", err);
      setError(`Error: ${err.message || "Network error. Please check your connection and try again."}`);
    } finally {
      setDuplicating(false);
    }
  };

  const filteredModules = modules.filter((module) => {
    const matchesSearch =
      module.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.course_title?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCourse =
      selectedCourseFilter === "all" || module.course_id === selectedCourseFilter;

    return matchesSearch && matchesCourse;
  });

  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch =
      lesson.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.course_title?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCourse =
      selectedCourseFilter === "all" || lesson.course_id === selectedCourseFilter;

    return matchesSearch && matchesCourse;
  });

  if (loading && modules.length === 0 && lessons.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Success/Error Messages */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          <span>{successMessage}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSuccessMessage("")}
            className="ml-auto"
          >
            ×
          </Button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setError("")}
            className="ml-auto"
          >
            ×
          </Button>
                </div>
      )}

      {/* Header */}
      <Card>
      {/* <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h1 className="text-3xl font-bold">Resource Management</h1>
            <p className="text-gray-600 mt-1">
              Manage and duplicate modules and lessons across courses
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "lessons" && (
              <Button
                onClick={handleCreateLesson}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create New Lesson
              </Button>
            )}
            <Button
              variant="outline"
              onClick={async () => {
                setRefreshing(true);
                await fetchCourses();
                if (courses.length > 0) {
                  await fetchModules();
                  await fetchLessons();
                }
                setRefreshing(false);
              }}
              disabled={refreshing}
              className="flex items-center gap-2"
            >
              {refreshing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Refresh
            </Button>
            </div>
        </div> */}
        
        {/* Tabs */}
        <div className="px-6 pb-4 border-b">
          <div className="flex gap-2">

            <Button
              variant={activeTab === "modules" ? "default" : "ghost"}
              onClick={() => setActiveTab("modules")}
              className={`flex items-center gap-2 ${
                activeTab === "modules"
                  ? "border-blue-500 border-b-2 rounded-none"
                  : ""
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Modules ({filteredModules.length})
            </Button>
            <Button
              variant={activeTab === "lessons" ? "default" : "ghost"}
              onClick={() => setActiveTab("lessons")}
              className={`flex items-center gap-2 ${
                activeTab === "lessons"
                  ? "border-blue-500 border-b-2 rounded-none"
                  : ""
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Lessons ({filteredLessons.length})
            </Button>
            <div className="flex items-center gap-2">
            {activeTab === "lessons" && (
              <Button
                onClick={handleCreateLesson}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create New Lesson
              </Button>
            )}
            <Button
              variant="outline"
              onClick={async () => {
                setRefreshing(true);
                await fetchCourses();
                if (courses.length > 0) {
                  await fetchModules();
                  await fetchLessons();
                }
                setRefreshing(false);
              }}
              disabled={refreshing}
              className="flex items-center gap-2"
            >
              {refreshing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Refresh
            </Button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 pt-4 flex flex-col sm:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative bg-white">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder={
                activeTab === "modules"
                  ? "Search modules by title, description, or course..."
                  : "Search lessons by title, description, or course..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Course Filter */}
          <div className="w-full sm:w-64">
            <Select
              value={selectedCourseFilter}
              onValueChange={setSelectedCourseFilter}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Filter by course" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem className="" value="all">
                  All Courses
                </SelectItem>
                {courses.map((course) => (
                  <SelectItem className="" key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Modules Table */}
      {activeTab === "modules" && (
        <Card className="bg-white overflow-visible">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5" />
              Modules ({filteredModules.length})
            </CardTitle>
        </CardHeader>
          <CardContent className="">
            {filteredModules.length === 0 ? (
              <div className="text-center py-12 px-4">
                <FolderOpen className="w-14 h-14 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                  {searchQuery || selectedCourseFilter !== "all"
                    ? "No modules found"
                    : "You do not have any modules yet"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                  {searchQuery || selectedCourseFilter !== "all"
                    ? "Try adjusting your search or filter criteria."
                    : "You do not have anything. Please either create modules in your courses section or ask the MLG team to help you out with this."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Lessons</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredModules.map((module) => (
                      <TableRow key={module.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FolderOpen className="w-4 h-4 text-blue-500" />
                            {module.title || "Untitled Module"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="" variant="secondary">
                            {module.course_title || "Unknown Course"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {module.lesson_count || 0} lesson(s)
                        </TableCell>
                        <TableCell className="text-sm text-gray-600 max-w-md truncate">
                          {module.description || "No description"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDuplicateModule(module)}
                              className="flex items-center gap-1"
                            >
                              <Copy className="w-4 h-4" />
                              Duplicate
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
        </CardContent>
      </Card>
      )}

      {/* Lessons Table */}
      {activeTab === "lessons" && (
        <Card className="bg-white overflow-visible">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Lessons ({filteredLessons.length})
            </CardTitle>
        </CardHeader>
        <CardContent className="">
            {filteredLessons.length === 0 ? (
              <div className="text-center py-12 px-4">
                <BookOpen className="w-14 h-14 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                  {searchQuery || selectedCourseFilter !== "all"
                    ? "No lessons found"
                    : "You do not have any lessons yet"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                  {searchQuery || selectedCourseFilter !== "all"
                    ? "Try adjusting your search or filter criteria."
                    : "You do not have anything. Please either create content or ask the MLG team to help you out with this."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Module</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                  <TableBody>
                    {filteredLessons.map((lesson) => (
                      <TableRow key={lesson.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {lesson.video_url ? (
                              <Video className="w-4 h-4 text-blue-500" />
                            ) : (
                              <FileText className="w-4 h-4 text-gray-400" />
                            )}
                            {lesson.title || "Untitled Lesson"}
                          </div>
                            </TableCell>
                        <TableCell>
                          <Badge className="" variant="secondary">
                            {lesson.course_title || "Unknown Course"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {lesson.module_title || "No Module"}
                        </TableCell>
                        <TableCell>
                          <Badge className="" variant="outline">
                            {lesson.video_url ? "Video" : "Document"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {lesson.duration ? `${lesson.duration} min` : "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDuplicateLesson(lesson)}
                              className="flex items-center gap-1"
                            >
                              <Copy className="w-4 h-4" />
                              Duplicate
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
              </div>
            )}
        </CardContent>
      </Card>
      )}

      {/* Duplicate Lesson Dialog */}
      <Dialog open={showDuplicateDialog} onOpenChange={setShowDuplicateDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader className="">
            <DialogTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5" />
              Duplicate Lesson
            </DialogTitle>
            <DialogDescription className="">
              {`Select one or more courses to duplicate “${selectedLesson?.title ?? ""}” into. All lesson details, resources, and content will be copied.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="">
              <Label className="">Source Lesson</Label>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg border">
                <p className="font-semibold">{selectedLesson?.title}</p>
                <p className="text-sm text-gray-600 mt-1">
                  From: {selectedLesson?.course_title}
                </p>
                {selectedLesson?.module_title && (
                  <p className="text-sm text-gray-600">
                    Module: {selectedLesson.module_title}
                  </p>
                )}
                {selectedLesson?.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    Description: {selectedLesson.description.substring(0, 100)}
                    {selectedLesson.description.length > 100 ? "..." : ""}
                  </p>
                )}
                {selectedLesson?.duration && (
                  <p className="text-sm text-gray-600">
                    Duration: {selectedLesson.duration} minutes
                  </p>
                )}
                {selectedLesson?.resources && typeof selectedLesson.resources === 'object' && Object.keys(selectedLesson.resources).length > 0 && (
                  <p className="text-sm text-gray-600">
                    Resources: {Object.keys(selectedLesson.resources).length} resource(s) will be copied
                  </p>
                )}
                <p className="text-xs text-blue-600 mt-2 font-medium">
                  ✓ All lesson details, resources, and content will be duplicated
                </p>
    </div>
            </div>

            <div className="">
              <Label className="">Select Target Courses and Module</Label>
              <p className="text-sm text-gray-500 mb-3">
                For each course, select a target module and specify a lesson title.
              </p>
              <div className="space-y-4 max-h-96 overflow-y-auto border rounded-lg p-4">
                {courses
                  .filter((course) => course.id !== selectedLesson?.course_id)
                  .map((course) => {
                    const isChecked = selectedTargetCourses.includes(course.id);

                    return (
                      <div
                        key={course.id}
                        className="flex flex-col sm:flex-row items-start gap-2 py-2 border-b border-dashed last:border-0"
                      >
                        {/* Checkbox, name, description */}
                        <div className="flex flex-col w-full sm:w-64">
                          <label className="flex items-center space-x-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTargetCourses((prev) => [...prev, course.id]);
                                  // Immediately set default values for this course
                                  setTargetModules((prev) => ({
                                    ...prev,
                                    [course.id]: {
                                      module_id: "__create_new__",
                                      title: selectedLesson?.title || "",
                                    },
                                  }));
                                } else {
                                  setSelectedTargetCourses((prev) =>
                                    prev.filter((id) => id !== course.id)
                                  );
                                  // Remove from targetModules when unchecked
                                  setTargetModules((prev) => {
                                    const updated = { ...prev };
                                    delete updated[course.id];
                                    return updated;
                                  });
                                }
                              }}
                              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <div>
                              <p className="font-medium">{course.title}</p>
                              {course.description && (
                                <p className="text-sm text-gray-500">{course.description}</p>
                              )}
                            </div>
                          </label>
                        </div>

                        {/* Show module/title options only if checked */}
                        {isChecked && (
                          <div className="flex-1 flex flex-col sm:flex-row gap-2 items-center w-full">
                            {/* Module selection */}
                            <div className="w-full sm:w-64">
                              <Label className="mb-1 text-xs text-gray-700">Target Module</Label>
                              <Select
                                value={
                                  targetModules[course.id]?.module_id ||
                                  (moduleOptions[course.id]?.[0]?.id || "__create_new__")
                                }
                                onValueChange={(val) => {
                                  setTargetModules((prev) => ({
                                    ...prev,
                                    [course.id]: {
                                      ...(prev[course.id] || {
                                        title: selectedLesson?.title || "",
                                        module_id: "__create_new__",
                                      }),
                                      module_id: val,
                                    },
                                  }));
                                }}
                                disabled={moduleLoading[course.id]}
                              >
                                <SelectTrigger className="bg-white">
                                  <SelectValue placeholder="Select module" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                  {moduleOptions[course.id] &&
                                    moduleOptions[course.id].map((mod) => (
                                      <SelectItem className="" key={mod.id} value={mod.id}>
                                        {mod.title}
                                      </SelectItem>
                                    ))}
                                  {/* Option to create new module */}
                                  <SelectItem className="" value="__create_new__">
                                    + Create new module in this course
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            {/* Lesson Title */}
                            <div className="w-full sm:w-64">
                              <Label className="mb-1 text-xs text-gray-700">Lesson Title</Label>
                              <Input
                                value={targetModules[course.id]?.title ?? selectedLesson?.title ?? ""}
                                placeholder="Lesson title"
                                onChange={(e) => {
                                  setTargetModules((prev) => ({
                                    ...prev,
                                    [course.id]: {
                                      ...(prev[course.id] || {
                                        module_id:
                                          moduleOptions[course.id]?.[0]?.id || "__create_new__",
                                      }),
                                      title: e.target.value,
                                    },
                                  }));
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                {courses.filter((course) => course.id !== selectedLesson?.course_id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No other courses available to duplicate into
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="">
            <Button
              variant="outline"
              onClick={() => {
                setShowDuplicateDialog(false);
                setSelectedLesson(null);
                setSelectedTargetCourses([]);
                setTargetModules({});
                setModuleOptions({});
                setModuleLoading({});
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDuplicate}
              disabled={
                duplicating ||
                selectedTargetCourses.length === 0 ||
                !validateTargetEntries()
              }
              className="flex items-center gap-2"
            >
              {duplicating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Duplicating...
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Duplicate to {selectedTargetCourses.length} Course(s)
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Duplicate Module Dialog */}
      <Dialog open={showDuplicateModuleDialog} onOpenChange={setShowDuplicateModuleDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Copy className="w-5 h-5" />
              Duplicate Module
            </DialogTitle>
            <DialogDescription className="">
              {`Select one or more courses to duplicate "${selectedModule?.title ?? ""}" into. All module details and lessons will be copied.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Source Module Info */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
              <Label className="text-sm font-semibold text-gray-700 mb-2 block" htmlFor="source-module">Source Module</Label>
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <FolderOpen className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{selectedModule?.title}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Course: <span className="font-medium">{selectedModule?.course_title}</span>
                    </p>
                    {selectedModule?.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {selectedModule.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-blue-200">
                  {selectedModule?.lesson_count !== undefined && (
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {selectedModule.lesson_count} lesson{selectedModule.lesson_count !== 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-blue-600 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>All details and lessons will be duplicated</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Target Courses Selection */}
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-3 block" htmlFor="target-courses">
                Select Target Courses
              </Label>
              <p className="text-sm text-gray-500 mb-4">
                Choose one or more courses where you want to duplicate this module.
              </p>
              <div className="space-y-2 max-h-[400px] overflow-y-auto border rounded-lg p-4 bg-gray-50">
                {courses
                  .filter((course) => course.id !== selectedModule?.course_id)
                  .map((course) => {
                    const isChecked = selectedTargetCoursesForModule.includes(course.id);

                    return (
                      <div
                        key={course.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                          isChecked
                            ? "bg-blue-50 border-blue-200 shadow-sm"
                            : "bg-white border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <label className="flex items-center space-x-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedTargetCoursesForModule((prev) => [...prev, course.id]);
                              } else {
                                setSelectedTargetCoursesForModule((prev) =>
                                  prev.filter((id) => id !== course.id)
                                );
                              }
                            }}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 focus:ring-2"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900">{course.title}</p>
                            {course.description && (
                              <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                                {course.description}
                              </p>
                            )}
                          </div>
                        </label>
                      </div>
                    );
                  })}
                {courses.filter((course) => course.id !== selectedModule?.course_id).length === 0 && (
                  <div className="text-center py-8">
                    <FolderOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500 font-medium">No other courses available</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Create more courses to duplicate modules into them
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="border-t pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowDuplicateModuleDialog(false);
                setSelectedModule(null);
                setSelectedTargetCoursesForModule([]);
              }}
              disabled={duplicatingModule}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDuplicateModuleSubmit}
              disabled={
                duplicatingModule ||
                selectedTargetCoursesForModule.length === 0
              }
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {duplicatingModule ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Duplicating...
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Duplicate to {selectedTargetCoursesForModule.length} Course{selectedTargetCoursesForModule.length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Lesson Dialog */}
      <Dialog open={showCreateLessonDialog} onOpenChange={setShowCreateLessonDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader className="">
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New Lesson
            </DialogTitle>
            <DialogDescription className="">
              Create a new lesson in a course module
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Course Selection */}
            <div className="">
              <Label className="">Course *</Label>
              <Select
                value={selectedCourseForCreate}
                onValueChange={setSelectedCourseForCreate}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {courses.map((course) => (
                    <SelectItem className="" key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Module Selection */}
            <div className="">
              <Label className="">Module *</Label>
              <Select
                value={selectedModuleForCreate}
                onValueChange={setSelectedModuleForCreate}
                disabled={!selectedCourseForCreate || loadingModulesForCreate}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder={
                    loadingModulesForCreate 
                      ? "Loading modules..." 
                      : !selectedCourseForCreate 
                        ? "Select a course first" 
                        : "Select a module"
                  } />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {availableModulesForCreate.map((module) => (
                    <SelectItem className="" key={module.id} value={module.id}>
                      {module.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Lesson Title */}
            <div className="">
              <Label className="">Lesson Title *</Label>
              <Input
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                placeholder="Enter lesson title"
                className="bg-white"
              />
            </div>

            {/* Lesson Description */}
            <div className="">
              <Label className="">Description</Label>
              <Textarea
                value={lessonForm.description}
                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                placeholder="Enter lesson description"
                className="bg-white"
                rows={3}
              />
            </div>

            {/* Duration and Order */}
            <div className="grid grid-cols-2 gap-4">
              <div className="">
                <Label className="">Duration (minutes)</Label>
                <Input
                  type="number"
                  value={lessonForm.duration}
                  onChange={(e) => setLessonForm({ ...lessonForm, duration: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  className="bg-white"
                  min="0"
                />
              </div>
              <div className="">
                <Label className="">Order Number</Label>
                <Input
                  type="number"
                  value={lessonForm.order_no}
                  onChange={(e) => setLessonForm({ ...lessonForm, order_no: parseInt(e.target.value) || 1 })}
                  placeholder="1"
                  className="bg-white"
                  min="1"
                />
              </div>
            </div>

            {/* Video URL */}
            <div className="">
              <Label className="">Video URL (optional)</Label>
              <Input
                value={lessonForm.video_url}
                onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                placeholder="https://example.com/video.mp4"
                className="bg-white"
              />
            </div>
          </div>

          <DialogFooter className="">
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateLessonDialog(false);
                setLessonForm({
                  title: "",
                  description: "",
                  duration: 0,
                  video_url: "",
                  order_no: 1,
                });
                setSelectedCourseForCreate("");
                setSelectedModuleForCreate("");
                setAvailableModulesForCreate([]);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateLessonSubmit}
              disabled={creatingLesson || !selectedCourseForCreate || !selectedModuleForCreate || !lessonForm.title.trim()}
              className="flex items-center gap-2"
            >
              {creatingLesson ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Lesson
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
