"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
} from "@/components/ui/dialog";
import {
  Plus,
  Upload,
  X,
  CheckCircle,
  BookOpen,
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2,
  AlertCircle,
  Layers,
  FileText,
  Video,
  File,
  Clock,
} from "lucide-react";

function AdminCreateCoursesPageContent() {
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [courseTypeFilter, setCourseTypeFilter] = useState("all");

  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [editingCourse, setEditingCourse] = useState(null);

  // Module management state
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [isCreatingModules, setIsCreatingModules] = useState(false);
  const [isEditingModule, setIsEditingModule] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [modules, setModules] = useState([]);
  const [courseModules, setCourseModules] = useState([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [modulesError, setModulesError] = useState("");
  const [selectedCourseForModules, setSelectedCourseForModules] = useState(null);

  // Lesson management state
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [isCreatingLessons, setIsCreatingLessons] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [selectedModuleForLessons, setSelectedModuleForLessons] = useState(null);
  const [moduleLessons, setModuleLessons] = useState({});
  const [videoFile, setVideoFile] = useState(null);
  const videoInputRef = useRef(null);

  // Resource management state
  const [resourceFiles, setResourceFiles] = useState([]);
  const [lessonResources, setLessonResources] = useState({});
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [selectedLessonForResources, setSelectedLessonForResources] = useState(null);
  const [isManagingResources, setIsManagingResources] = useState(false);
  const resourceFileInputRef = useRef(null);

  // Fetch courses from API
  const fetchCourses = async () => {
    try {
      setCoursesLoading(true);
      setCoursesError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setCoursesError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/teacher/my-courses`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401) {
        setCoursesError("Unauthorized access. Please login again.");
        return;
      }

      const data = await response.json();

      if (response.ok) {
        const coursesArray = Array.isArray(data) ? data : (data.courses || data.data || []);
        setCourses(Array.isArray(coursesArray) ? coursesArray : []);
      } else {
        setCoursesError(typeof data.detail === 'string' ? data.detail : "Failed to fetch courses");
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setCoursesError("Network error. Please check your connection and try again.");
    } finally {
      setCoursesLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Handle View button click
  const handleViewCourse = async (course) => {
    setSelectedCourseForDetail(course);
    setShowCourseDetailModal(true);
    await fetchCourseModules(course.id);
  };

  // ========== MODULE MANAGEMENT FUNCTIONS ==========

  const fetchCourseModules = async (courseId) => {
    try {
      setModulesLoading(true);
      setModulesError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setModulesError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/${courseId}/modules`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        const modulesArray = data.modules || data || [];
        setCourseModules(Array.isArray(modulesArray) ? modulesArray : []);
        setSelectedCourseForModules(courseId);

        modulesArray.forEach(module => {
          fetchModuleLessons(module.id);
        });
      } else {
        setModulesError(typeof data.detail === 'string' ? data.detail : "Failed to fetch modules");
        setCourseModules([]);
      }
    } catch (error) {
      console.error("Error fetching modules:", error);
      setModulesError("Network error. Please check your connection and try again.");
      setCourseModules([]);
    } finally {
      setModulesLoading(false);
    }
  };

  const fetchModuleLessons = async (moduleId) => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) return;

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/modules/${moduleId}/lessons`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        const lessonsArray = data.lessons || data || [];
        setModuleLessons(prev => ({
          ...prev,
          [moduleId]: Array.isArray(lessonsArray) ? lessonsArray : []
        }));
      }
    } catch (error) {
      console.error("Error fetching lessons:", error);
      setModuleLessons(prev => ({
        ...prev,
        [moduleId]: []
      }));
    }
  };

  const openModuleModal = (course) => {
    setEditingCourse(course);
    setSelectedCourseForModules(course.id);
    setModules([]);
    setShowModuleModal(true);
    setIsEditingModule(false);
    setEditingModule(null);
  };

  // FIX 1: addModule — always assign correct sequential order_no
  const addModule = () => {
    setModules(prev => [...prev, {
      id: Date.now(),
      title: "",
      description: "",
      order_no: prev.length + 1
    }]);
  };

  const updateModule = (id, field, value) => {
    setModules(prev => prev.map(module =>
      module.id === id ? { ...module, [field]: value } : module
    ));
  };

  // FIX 2: removeModule — resequence order_no after removal
  const removeModule = (id) => {
    setModules(prev =>
      prev
        .filter(module => module.id !== id)
        .map((module, index) => ({ ...module, order_no: index + 1 }))
    );
  };

  const createModules = async () => {
    try {
      setIsCreatingModules(true);
      setError("");

      if (modules.length === 0) {
        setError("Please add at least one module");
        return;
      }

      if (!editingCourse) {
        setError("No course selected");
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const modulesData = modules.map((module, index) => ({
        course_id: editingCourse.id,
        title: module.title,
        description: module.description,
        order_no: index + 1
      }));

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/modules`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(modulesData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Modules created successfully! You can now add lessons to these modules.");
        setModules([]);
        setShowModuleModal(false);
        const courseId = editingCourse?.id || selectedCourseForModules;
        const courseToShow = editingCourse || courses.find(c => c.id === courseId);
        setEditingCourse(null);
        await fetchCourses();
        if (courseId) {
          await fetchCourseModules(courseId);
          if (courseToShow) {
            setSelectedCourseForDetail(courseToShow);
            setShowCourseDetailModal(true);
          }
        }
        setTimeout(() => setSuccessMessage(""), 5000);
      } else {
        setError(typeof data.detail === 'string' ? data.detail : "Failed to create modules");
      }
    } catch (error) {
      console.error("Error creating modules:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreatingModules(false);
    }
  };

  const editModule = async () => {
    try {
      setIsCreatingModules(true);
      setError("");

      if (modules.length === 0 || !editingModule) {
        setError("No module data found");
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const moduleData = modules[0];
      const formData = new URLSearchParams();
      formData.append('title', moduleData.title || '');
      formData.append('description', moduleData.description || '');
      formData.append('order_no', (moduleData.order_no || 0).toString());

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/modules/${editingModule.id}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Module updated successfully!");
        setModules([]);
        setShowModuleModal(false);
        setIsEditingModule(false);
        setEditingModule(null);
        setEditingCourse(null);
        if (selectedCourseForModules) {
          await fetchCourseModules(selectedCourseForModules);
        }
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        if (response.status === 422 && data.detail) {
          if (Array.isArray(data.detail)) {
            const errorMessages = data.detail.map(err => err.msg).join(', ');
            setError(errorMessages);
          } else {
            setError(typeof data.detail === 'string' ? data.detail : "Validation failed");
          }
        } else {
          setError(typeof data.detail === 'string' ? data.detail : "Failed to update module");
        }
      }
    } catch (error) {
      console.error("Error updating module:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreatingModules(false);
    }
  };

  const deleteModule = async (moduleId) => {
    if (!confirm('Are you sure you want to delete this module? This action cannot be undone.')) {
      return;
    }

    try {
      setIsCreating(true);
      setError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/modules/${moduleId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setSuccessMessage("Module deleted successfully!");
        if (selectedCourseForModules) {
          await fetchCourseModules(selectedCourseForModules);
        }
        await fetchCourses();
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        const data = await response.json();
        setError(typeof data.detail === 'string' ? data.detail : "Failed to delete module");
      }
    } catch (error) {
      console.error("Error deleting module:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditModule = (module) => {
    setEditingModule(module);
    setIsEditingModule(true);
    setEditingCourse(courses.find(c => c.id === module.course_id));
    setShowModuleModal(true);
    setModules([module]);
  };

  // ========== LESSON MANAGEMENT FUNCTIONS ==========

  const addLesson = () => {
    setLessons(prev => [...prev, {
      id: Date.now(),
      title: "",
      description: "",
      video_url: "",
      duration: 0,
      resources: {},
      order_no: prev.length + 1
    }]);
  };

  const updateLesson = (id, field, value) => {
    setLessons(prev => prev.map(lesson =>
      lesson.id === id ? { ...lesson, [field]: value } : lesson
    ));
  };

  const removeLesson = (id) => {
    setLessons(prev => prev.filter(lesson => lesson.id !== id));
  };

  const handleVideoFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError("Please select a valid video file");
        return;
      }
      const maxSize = 500 * 1024 * 1024;
      if (file.size > maxSize) {
        setError("Video file size must be less than 500MB");
        return;
      }
      setVideoFile(file);
      setError("");
    }
  };

  const openVideoFileDialog = () => {
    videoInputRef.current?.click();
  };

  const removeVideoFile = () => {
    setVideoFile(null);
    if (videoInputRef.current) {
      videoInputRef.current.value = "";
    }
  };

  const handleResourceFileSelect = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setResourceFiles(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeResourceFile = (index) => {
    setResourceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const openResourceFileDialog = () => {
    resourceFileInputRef.current?.click();
  };

  const openLessonModal = (moduleId) => {
    setSelectedModuleForLessons(moduleId);
    setLessons([]);
    setVideoFile(null);
    setResourceFiles([]);
    setShowLessonModal(true);
  };

  const createLessons = async () => {
    try {
      setIsCreatingLessons(true);
      setError("");

      if (lessons.length === 0) {
        setError("Please add at least one lesson");
        return;
      }

      if (!selectedModuleForLessons) {
        setError("Please select a module");
        return;
      }

      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        if (!lesson.title || !lesson.description) {
          setError(`Please fill in all required fields for Lesson ${i + 1}`);
          return;
        }
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      if (videoFile || lessons.length === 1) {
        const formData = new FormData();
        const firstLesson = lessons[0];

        if (!firstLesson) {
          setError("No lesson data found");
          setIsCreatingLessons(false);
          return;
        }

        if (!firstLesson.title || !firstLesson.title.trim()) {
          setError("Lesson title is required");
          setIsCreatingLessons(false);
          return;
        }

        if (!selectedModuleForLessons) {
          setError("Module ID is required");
          setIsCreatingLessons(false);
          return;
        }

        formData.append('module_id', String(selectedModuleForLessons));
        formData.append('title', String(firstLesson.title.trim()));
        formData.append('description', String(firstLesson.description?.trim() || ''));
        formData.append('duration', String(firstLesson.duration || 0));
        formData.append('order_no', String(firstLesson.order_no || 1));

        if (!videoFile && firstLesson.video_url && firstLesson.video_url.trim() && firstLesson.video_url !== "https://example.com/") {
          formData.append('video_url', String(firstLesson.video_url.trim()));
        }

        if (firstLesson.resources && Object.keys(firstLesson.resources).length > 0) {
          formData.append('resources', JSON.stringify(firstLesson.resources));
        }

        if (resourceFiles.length > 0) {
          resourceFiles.forEach((file) => {
            formData.append('resource_files', file);
          });
        }

        if (videoFile) {
          formData.append('file', videoFile);
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await response.json();

        if (response.ok) {
          setSuccessMessage(videoFile
            ? "Lesson with video uploaded and saved successfully!"
            : "Lesson created successfully!");
          setLessons([]);
          setVideoFile(null);
          setResourceFiles([]);
          setShowLessonModal(false);
          setSelectedModuleForLessons(null);
          if (selectedCourseForModules) {
            await fetchCourseModules(selectedCourseForModules);
          }
          setTimeout(() => setSuccessMessage(""), 3000);
        } else {
          if (response.status === 422 && data.detail) {
            if (Array.isArray(data.detail)) {
              const errorMessages = data.detail.map(err => `${err.loc?.join('.')}: ${err.msg}`).join(', ');
              setError(errorMessages);
            } else if (typeof data.detail === 'string') {
              setError(data.detail);
            } else {
              setError("Validation failed. Please check your input.");
            }
          } else {
            setError(typeof data.detail === 'string' ? data.detail : "Failed to create lesson");
          }
        }
      } else {
        for (let i = 0; i < lessons.length; i++) {
          const lesson = lessons[i];
          if (!lesson.title || !lesson.title.trim()) {
            setError(`Lesson ${i + 1} title is required`);
            setIsCreatingLessons(false);
            return;
          }
        }

        const lessonsData = lessons.map((lesson, index) => ({
          module_id: String(selectedModuleForLessons),
          title: lesson.title.trim(),
          description: lesson.description?.trim() || '',
          video_url: lesson.video_url || "https://example.com/",
          duration: lesson.duration || 0,
          resources: lesson.resources || {},
          order_no: index + 1
        }));

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(lessonsData),
        });

        const data = await response.json();

        if (response.ok) {
          setSuccessMessage("Lessons created successfully! Your course content is ready.");
          setLessons([]);
          setShowLessonModal(false);
          const moduleId = selectedModuleForLessons;
          setSelectedModuleForLessons(null);
          if (selectedCourseForModules) {
            await fetchCourseModules(selectedCourseForModules);
            if (moduleId) {
              await fetchModuleLessons(moduleId);
            }
          }
          setTimeout(() => setSuccessMessage(""), 5000);
        } else {
          if (response.status === 422 && data.detail) {
            if (Array.isArray(data.detail)) {
              const errorMessages = data.detail.map(err => `${err.loc?.join('.')}: ${err.msg}`).join(', ');
              setError(errorMessages);
            } else if (typeof data.detail === 'string') {
              setError(data.detail);
            } else {
              setError("Validation failed. Please check your input.");
            }
          } else {
            setError(typeof data.detail === 'string' ? data.detail : "Failed to create lessons");
          }
        }
      }
    } catch (error) {
      console.error("Error creating lessons:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreatingLessons(false);
    }
  };

  const deleteLessonAPI = async (lessonId) => {
    if (!confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
      return;
    }

    try {
      setIsCreatingLessons(true);
      setError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons/${lessonId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setSuccessMessage("Lesson deleted successfully!");
        if (selectedCourseForModules) {
          await fetchCourseModules(selectedCourseForModules);
        }
        setTimeout(() => setSuccessMessage(""), 3000);
        return true;
      } else {
        const data = await response.json();
        setError(typeof data.detail === 'string' ? data.detail : "Failed to delete lesson");
        return false;
      }
    } catch (error) {
      console.error("Error deleting lesson:", error);
      setError("Network error. Please check your connection and try again.");
      return false;
    } finally {
      setIsCreatingLessons(false);
    }
  };

  // ========== RESOURCE MANAGEMENT FUNCTIONS ==========

  const fetchLessonResources = async (lessonId) => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons/${lessonId}/resources`,
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setLessonResources(prev => ({
          ...prev,
          [lessonId]: data.resources || data || []
        }));
      }
    } catch (error) {
      console.error("Error fetching lesson resources:", error);
    }
  };

  const createLessonResource = async (lessonId, resourceFile) => {
    try {
      setIsManagingResources(true);
      setError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const formData = new FormData();
      formData.append('resource_files', resourceFile);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons/${lessonId}/resources`,
        {
          method: "POST",
          headers: { "Authorization": `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Resource added successfully!");
        await fetchLessonResources(lessonId);
        setTimeout(() => setSuccessMessage(""), 3000);
        return data;
      } else {
        setError(typeof data.detail === 'string' ? data.detail : "Failed to add resource");
        return null;
      }
    } catch (error) {
      console.error("Error creating resource:", error);
      setError("Network error. Please check your connection and try again.");
      return null;
    } finally {
      setIsManagingResources(false);
    }
  };

  const updateLessonResource = async (lessonId, resourceId, resourceFile) => {
    try {
      setIsManagingResources(true);
      setError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const formData = new FormData();
      formData.append('resource_files', resourceFile);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons/${lessonId}/resources/${resourceId}`,
        {
          method: "PATCH",
          headers: { "Authorization": `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Resource updated successfully!");
        await fetchLessonResources(lessonId);
        setTimeout(() => setSuccessMessage(""), 3000);
        return data;
      } else {
        setError(typeof data.detail === 'string' ? data.detail : "Failed to update resource");
        return null;
      }
    } catch (error) {
      console.error("Error updating resource:", error);
      setError("Network error. Please check your connection and try again.");
      return null;
    } finally {
      setIsManagingResources(false);
    }
  };

  const deleteLessonResource = async (lessonId, resourceId) => {
    try {
      setIsManagingResources(true);
      setError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons/${lessonId}/resources/${resourceId}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        setSuccessMessage("Resource deleted successfully!");
        await fetchLessonResources(lessonId);
        setTimeout(() => setSuccessMessage(""), 3000);
        return true;
      } else {
        const data = await response.json();
        setError(typeof data.detail === 'string' ? data.detail : "Failed to delete resource");
        return false;
      }
    } catch (error) {
      console.error("Error deleting resource:", error);
      setError("Network error. Please check your connection and try again.");
      return false;
    } finally {
      setIsManagingResources(false);
    }
  };

  const openResourceModal = async (lesson) => {
    setSelectedLessonForResources(lesson);
    setShowResourceModal(true);
    await fetchLessonResources(lesson.id);
  };

  const getCourseType = (course) => {
    if (!course.course_type) return "self-paced";
    if (Array.isArray(course.course_type)) {
      if (course.course_type.length === 0) return "self-paced";
      return course.course_type[0];
    }
    return course.course_type;
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const courseType = getCourseType(course);
    const matchesType = courseTypeFilter === "all" ||
      (courseTypeFilter === "self-paced" && courseType === "self-paced") ||
      (courseTypeFilter === "live" && courseType === "live");

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 p-6 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Course Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create, edit, and manage all courses
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
            <Input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div>
            <Select value={courseTypeFilter} onValueChange={setCourseTypeFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter by course type" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-gray-800">
                <SelectItem className="bg-white dark:bg-gray-800" value="all">All Course Types</SelectItem>
                <SelectItem className="bg-white dark:bg-gray-800" value="self-paced">Self-Paced Courses</SelectItem>
                <SelectItem className="bg-white dark:bg-gray-800" value="live">Live Courses</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            <span>{successMessage}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSuccessMessage("")}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setError("")}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Courses — Card Grid */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardContent className="p-6">
          {coursesLoading ? (
            <div className="flex items-center justify-center py-16 px-4">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
              <span className="ml-3 text-gray-600 dark:text-gray-400">Loading courses...</span>
            </div>
          ) : coursesError ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <AlertCircle className="w-12 h-12 text-red-500 dark:text-red-400 mb-4" />
              <p className="text-red-600 dark:text-red-400 font-semibold">Error loading courses</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{coursesError}</p>
              <Button onClick={fetchCourses} className="mt-4" size="sm">Try Again</Button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <BookOpen className="w-14 h-14 text-gray-300 dark:text-gray-600 mb-4" />
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {searchQuery ? "No courses found" : "No courses available"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {searchQuery ? "Try adjusting your search" : "View your assigned courses here"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto max-h-[calc(100vh-380px)] pr-1">
              {filteredCourses.map((course) => (
                <Card
                  key={course.id}
                  className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center overflow-hidden">
                    {course.thumbnail_url ? (
                      <img
                        src={course.thumbnail_url}
                        alt={course.title || "Course"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <BookOpen className="w-16 h-16 text-blue-400/60 dark:text-blue-500/60" />
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge
                        variant="outline"
                        className={
                          getCourseType(course) === "live"
                            ? "bg-blue-100/90 text-blue-700 border-blue-300 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700"
                            : "bg-purple-100/90 text-purple-700 border-purple-300 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-700"
                        }
                      >
                        {getCourseType(course) === "live" ? (
                          <><Video className="w-3 h-3 mr-1 inline" />Live</>
                        ) : (
                          <><Layers className="w-3 h-3 mr-1 inline" />Self-Paced</>
                        )}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-2 pt-4 flex-1">
                    <CardTitle className="text-base font-semibold text-gray-900 dark:text-white line-clamp-2 leading-tight">
                      {course.title || "Untitled Course"}
                    </CardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2" title={course.description}>
                      {course.description || "No description"}
                    </p>
                    {course.category && (
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">{course.category}</p>
                    )}
                  </CardHeader>
                  <CardContent className="pt-0 pb-4">
                    <Button
                      onClick={() => handleViewCourse(course)}
                      className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white gap-2"
                      size="sm"
                    >
                      <Eye className="w-4 h-4" />
                      View course
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Course Details Modal */}
      <Dialog open={showCourseDetailModal} onOpenChange={setShowCourseDetailModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="bg-white dark:bg-gray-800">{selectedCourseForDetail?.title || "Course Details"}</DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">View and manage course content</DialogDescription>
          </DialogHeader>

          {selectedCourseForDetail && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Description</Label>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {selectedCourseForDetail.description || "No description available"}
                  </p>
                </div>
                <Button
                  onClick={() => openModuleModal(selectedCourseForDetail)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Modules
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Course Type</Label>
                  <div className="mt-1">
                    <Badge
                      variant="outline"
                      className={
                        getCourseType(selectedCourseForDetail) === "live"
                          ? "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300"
                          : "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300"
                      }
                    >
                      {getCourseType(selectedCourseForDetail) === "live" ? (
                        <><Video className="w-3 h-3 mr-1 inline" />Live</>
                      ) : (
                        <><Layers className="w-3 h-3 mr-1 inline" />Self-Paced</>
                      )}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {selectedCourseForDetail.category || "N/A"}
                  </p>
                </div>
                <div>
                  <Label>Duration</Label>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {selectedCourseForDetail.duration_value && selectedCourseForDetail.duration_interval
                      ? `${selectedCourseForDetail.duration_value} ${selectedCourseForDetail.duration_interval}`
                      : "Not specified"}
                  </p>
                </div>
              </div>

              {/* Modules and Lessons */}
              {modulesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600 dark:text-gray-400">Loading modules...</span>
                </div>
              ) : courseModules.length > 0 ? (
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Modules & Lessons</Label>
                  {/* FIX 3: use moduleIndex + 1 for display, never trust order_no from DB */}
                  {courseModules.map((module, moduleIndex) => (
                    <Card key={module.id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Layers className="w-5 h-5 text-blue-600" />
                            <div>
                              <CardTitle className="text-base">
                                {`Module ${moduleIndex + 1}: `}{module.title}
                              </CardTitle>
                              {module.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{module.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => openLessonModal(module.id)}
                              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            >
                              <FileText className="w-4 h-4 mr-1" />
                              Add Lessons
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditModule(module)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteModule(module.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {moduleLessons[module.id] && moduleLessons[module.id].length > 0 ? (
                          <div className="space-y-2">
                            {/* FIX 4: use index + 1 for lesson numbers, never trust order_no from DB */}
                            {moduleLessons[module.id].map((lesson, index) => (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                              >
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                      {index + 1}
                                    </span>
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-medium text-sm">{lesson.title}</h4>
                                    {lesson.description && (
                                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                                        {lesson.description}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-3 mt-2">
                                      {lesson.duration > 0 && (
                                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                          <Clock className="w-3 h-3" />
                                          <span>{lesson.duration} min</span>
                                        </div>
                                      )}
                                      {lesson.video_url && lesson.video_url !== "https://example.com/" && (
                                        <Badge variant="secondary" className="text-xs">
                                          <Video className="w-3 h-3 mr-1" />Video
                                        </Badge>
                                      )}
                                      {lesson.resources && Object.keys(lesson.resources).length > 0 && (
                                        <Badge variant="secondary" className="text-xs">
                                          <File className="w-3 h-3 mr-1" />Resources
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openResourceModal(lesson)}
                                    title="Manage Resources"
                                  >
                                    <File className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => deleteLessonAPI(lesson.id)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                            No lessons in this module yet
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                  <Layers className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                  <p className="text-gray-600 dark:text-gray-300 font-medium mb-1">No modules yet</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Start by adding modules to organize your course content</p>
                  <Button
                    onClick={() => {
                      setShowCourseDetailModal(false);
                      openModuleModal(selectedCourseForDetail);
                    }}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Module
                  </Button>
                </div>
              )}

              {selectedCourseForDetail.thumbnail_url && (
                <div>
                  <Label>Thumbnail</Label>
                  <img
                    src={selectedCourseForDetail.thumbnail_url}
                    alt={selectedCourseForDetail.title}
                    className="mt-2 rounded-lg max-w-full h-auto"
                  />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Module Management Modal */}
      <Dialog open={showModuleModal} onOpenChange={setShowModuleModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              {isEditingModule ? "Edit Module" : "Create Modules"}
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              {isEditingModule ? "Update module information" : `Add modules to: ${editingCourse?.title || "your course"}`}
            </DialogDescription>
          </DialogHeader>

          {!isEditingModule && (
            <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Course Created</span>
              </div>
              <div className="w-8 h-1 bg-blue-300 rounded"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">2</div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Modules</span>
              </div>
              <div className="w-8 h-1 bg-gray-300 rounded"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 flex items-center justify-center text-sm font-semibold">3</div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Add Lessons</span>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {modules.length > 0 && (
              <div className="space-y-4">
                {modules.map((module, moduleFormIndex) => (
                  <Card key={module.id} className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {/* FIX: badge shows live position, not stale order_no */}
                        <Badge className="bg-white dark:bg-gray-800" variant="outline">#{moduleFormIndex + 1}</Badge>
                        <span className="font-medium">Module {moduleFormIndex + 1}</span>
                      </div>
                      {!isEditingModule && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeModule(module.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div>
                        <Label>Module Title *</Label>
                        <Input
                          value={module.title}
                          onChange={(e) => updateModule(module.id, "title", e.target.value)}
                          placeholder="Enter module title"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Description *</Label>
                        <Textarea
                          value={module.description}
                          onChange={(e) => updateModule(module.id, "description", e.target.value)}
                          placeholder="Enter module description"
                          className="mt-1 min-h-[80px]"
                        />
                      </div>
                      <div>
                        <Label>Order</Label>
                        <Input
                          type="number"
                          value={module.order_no || ""}
                          onChange={(e) => updateModule(module.id, "order_no", parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {!isEditingModule && (
              <Button variant="outline" className="w-full gap-2" onClick={addModule}>
                <Plus className="w-4 h-4" />
                Add Module
              </Button>
            )}

            {modules.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                <Layers className="w-8 h-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                <p className="text-gray-600 dark:text-gray-300">No modules added yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Click "Add Module" to create your first module</p>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {modules.length > 0 ? (
                  <span>Ready to create <strong>{modules.length}</strong> module{modules.length !== 1 ? 's' : ''}</span>
                ) : (
                  <span>Add at least one module to continue</span>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => {
                  setShowModuleModal(false);
                  setIsEditingModule(false);
                  setEditingModule(null);
                  setModules([]);
                }}>
                  Cancel
                </Button>
                <Button
                  onClick={isEditingModule ? editModule : createModules}
                  disabled={isCreatingModules || modules.length === 0}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isCreatingModules ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {isEditingModule ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    isEditingModule ? "Update Module" : `Create ${modules.length} Module${modules.length !== 1 ? 's' : ''} & Continue`
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lesson Management Modal */}
      <Dialog open={showLessonModal} onOpenChange={setShowLessonModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="bg-white dark:bg-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Create Lessons
            </DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Add lessons to module: <span className="font-semibold">{courseModules.find(m => m.id === selectedModuleForLessons)?.title}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Course Created</span>
            </div>
            <div className="w-8 h-1 bg-green-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Modules Added</span>
            </div>
            <div className="w-8 h-1 bg-green-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">3</div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Lessons</span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Existing Lessons Display */}
            {selectedModuleForLessons && (moduleLessons[selectedModuleForLessons] || []).length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-gray-400 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Existing Lessons ({(moduleLessons[selectedModuleForLessons] || []).length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(moduleLessons[selectedModuleForLessons] || []).map((lesson, lessonIndex) => (
                    <Card key={lesson.id} className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {/* FIX: use array index for existing lessons display too */}
                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white font-medium text-sm">
                            #{lessonIndex + 1}
                          </div>
                          <div className="flex-1">
                            <h6 className="font-semibold text-gray-900">{lesson.title}</h6>
                            {lesson.description && (
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{lesson.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {lesson.video_url && lesson.video_url !== "https://example.com/" && (
                          <Badge variant="secondary" className="text-xs">
                            <Video className="w-3 h-3 mr-1" />Video
                          </Badge>
                        )}
                        {lesson.resources && Object.keys(lesson.resources).length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            <File className="w-3 h-3 mr-1" />Resources
                          </Badge>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* New Lessons to Create */}
            {lessons.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-purple-600" />
                  New Lessons to Create ({lessons.length})
                </h4>
                {lessons.map((lesson, index) => (
                  <Card key={lesson.id} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-white dark:bg-gray-800" variant="outline">#{index + 1}</Badge>
                        <span className="font-medium">Lesson {index + 1}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLesson(lesson.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Lesson Title *</Label>
                          <Input
                            value={lesson.title}
                            onChange={(e) => updateLesson(lesson.id, "title", e.target.value)}
                            placeholder="Enter lesson title"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Duration (minutes)</Label>
                          <Input
                            type="number"
                            value={lesson.duration || ""}
                            onChange={(e) => updateLesson(lesson.id, "duration", parseInt(e.target.value) || 0)}
                            placeholder="e.g., 30"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="bg-white dark:bg-gray-800">Description *</Label>
                        <Textarea
                          value={lesson.description}
                          onChange={(e) => updateLesson(lesson.id, "description", e.target.value)}
                          placeholder="Enter lesson description"
                          className="mt-1 min-h-[80px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Video URL</Label>
                          <Input
                            value={lesson.video_url}
                            onChange={(e) => updateLesson(lesson.id, "video_url", e.target.value)}
                            placeholder="https://example.com/video.mp4"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Order</Label>
                          <Input
                            type="number"
                            value={lesson.order_no || ""}
                            onChange={(e) => updateLesson(lesson.id, "order_no", parseInt(e.target.value) || 0)}
                            className="mt-1"
                          />
                        </div>
                      </div>

                      {index === 0 && (
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Upload Lesson Video (Optional)</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mt-2">
                            {videoFile ? (
                              <div className="space-y-4">
                                <div className="text-center">
                                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                    <Upload className="w-6 h-6 text-blue-600" />
                                  </div>
                                  <p className="font-medium text-gray-900">{videoFile.name}</p>
                                  <p className="text-sm text-gray-500">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={removeVideoFile} className="gap-2">
                                  <X className="w-4 h-4" />Remove Video
                                </Button>
                              </div>
                            ) : (
                              <>
                                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 mb-2">Upload Lesson Video</p>
                                <p className="text-sm text-gray-500 mb-4">Select a video file to upload (max 500MB)</p>
                                <Button variant="outline" className="gap-2" onClick={openVideoFileDialog}>
                                  <Upload className="w-4 h-4" />Choose Video File
                                </Button>
                                <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoFileSelect} className="hidden" />
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {index === 0 && (
                        <div>
                          <Label className="bg-white dark:bg-gray-800">Resource Files</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 mt-2">
                            {resourceFiles.length > 0 ? (
                              <div className="space-y-2">
                                {resourceFiles.map((file, fileIndex) => (
                                  <div key={fileIndex} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <div className="flex items-center gap-2">
                                      <File className="w-4 h-4 text-gray-500" />
                                      <span className="text-sm text-gray-700">{file.name}</span>
                                      <span className="text-xs text-gray-500">({(file.size / 1024).toFixed(2)} KB)</span>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removeResourceFile(fileIndex)}
                                      className="text-red-600 hover:text-red-700"
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500 text-center">No resource files selected</p>
                            )}
                            <Button variant="outline" size="sm" onClick={openResourceFileDialog} className="w-full mt-2">
                              <Upload className="w-4 h-4 mr-2" />Add Resource Files
                            </Button>
                            <input ref={resourceFileInputRef} type="file" multiple onChange={handleResourceFileSelect} className="hidden" />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Upload PDF, documents, or other resource files</p>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            <Button variant="outline" className="w-full gap-2" onClick={addLesson}>
              <Plus className="w-4 h-4" />Add Lesson
            </Button>

            {lessons.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 dark:text-gray-400">No lessons added yet</p>
                <p className="text-sm text-gray-500">Click "Add Lesson" to create your first lesson</p>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {lessons.length > 0 ? (
                  <span>Ready to create <strong>{lessons.length}</strong> lesson{lessons.length !== 1 ? 's' : ''}</span>
                ) : (
                  <span>Add at least one lesson to continue</span>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => {
                  setShowLessonModal(false);
                  setLessons([]);
                  setVideoFile(null);
                  setResourceFiles([]);
                  setSelectedModuleForLessons(null);
                }}>
                  Cancel
                </Button>
                <Button
                  onClick={createLessons}
                  disabled={isCreatingLessons || lessons.length === 0}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {isCreatingLessons ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</>
                  ) : (
                    `Create ${lessons.length} Lesson${lessons.length !== 1 ? 's' : ''}`
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Management Modal */}
      <Dialog open={showResourceModal} onOpenChange={setShowResourceModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="bg-white dark:bg-gray-800">
            <DialogTitle className="bg-white dark:bg-gray-800">Manage Resources</DialogTitle>
            <DialogDescription className="bg-white dark:bg-gray-800">
              Lesson: {selectedLessonForResources?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
              <Label className="bg-white dark:bg-gray-800 text-sm font-semibold mb-2 block">Add New Resource</Label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={resourceFileInputRef}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && selectedLessonForResources) {
                      createLessonResource(selectedLessonForResources.id, file);
                      if (resourceFileInputRef.current) {
                        resourceFileInputRef.current.value = '';
                      }
                    }
                  }}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => resourceFileInputRef.current?.click()}
                  disabled={isManagingResources}
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 mr-2" />Upload Resource File
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">Upload PDF, documents, or other resource files</p>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">
                Existing Resources ({lessonResources[selectedLessonForResources?.id]?.length || 0})
              </h4>
              {lessonResources[selectedLessonForResources?.id]?.length > 0 ? (
                <div className="space-y-2">
                  {lessonResources[selectedLessonForResources.id].map((resource, index) => (
                    <div
                      key={resource.id || index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <File className="w-5 h-5 text-gray-500" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {resource.file_name || resource.name || `Resource ${index + 1}`}
                          </p>
                          {resource.file_url && (
                            <a href={resource.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                              View File
                            </a>
                          )}
                          {resource.created_at && (
                            <p className="text-xs text-gray-500">Added: {new Date(resource.created_at).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const fileInput = document.createElement('input');
                            fileInput.type = 'file';
                            fileInput.onchange = (e) => {
                              const target = e.target as HTMLInputElement;
                              const file = target.files?.[0];
                              if (file && resource.id && selectedLessonForResources) {
                                updateLessonResource(selectedLessonForResources.id, resource.id, file);
                              }
                            };
                            fileInput.click();
                          }}
                          disabled={isManagingResources}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this resource?') && selectedLessonForResources) {
                              deleteLessonResource(selectedLessonForResources.id, resource.id);
                            }
                          }}
                          disabled={isManagingResources}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <File className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">No resources yet</p>
                  <p className="text-sm text-gray-500">Upload your first resource file above</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => {
                setShowResourceModal(false);
                setSelectedLessonForResources(null);
                setLessonResources(prev => {
                  const newResources = { ...prev };
                  if (selectedLessonForResources) {
                    delete newResources[selectedLessonForResources.id];
                  }
                  return newResources;
                });
              }}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminCreateCoursesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <AdminCreateCoursesPageContent />
    </Suspense>
  );
}