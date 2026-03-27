"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
} from "@/components/ui/dialog";
import Link from "next/link";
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
  Calendar,
  DollarSign,
  Copy,
} from "lucide-react";

function AdminCreateCoursesPageContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("courses");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [courseTypeFilter, setCourseTypeFilter] = useState("all"); // "all", "self-paced", "live"

  // Course creation form state
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    thumbnail_url: "",
    course_type: "self-paced",
    duration_interval: "months",
    duration_value: "",
    category: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [editingCourse, setEditingCourse] = useState(null);
  const fileInputRef = useRef(null);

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
  const [lessonsError, setLessonsError] = useState("");
  const [moduleLessons, setModuleLessons] = useState({});
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [showEditLessonModal, setShowEditLessonModal] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const videoInputRef = useRef(null);

  // Resource management state
  const [resourceFiles, setResourceFiles] = useState([]);
  const [lessonResources, setLessonResources] = useState({});
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [selectedLessonForResources, setSelectedLessonForResources] = useState(null);
  const [isManagingResources, setIsManagingResources] = useState(false);
  const resourceFileInputRef = useRef(null);

  // Pricing management state
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [selectedCourseForPricing, setSelectedCourseForPricing] = useState(null);
  const [coursePricingData, setCoursePricingData] = useState({});
  const [isPricingLoading, setIsPricingLoading] = useState(false);
  const [pricingForm, setPricingForm] = useState({
    price: "",
    currency_symbol: "INR",
    duration_months: "6",
    country: "",
  });
  const [pricingError, setPricingError] = useState("");

  // Fetch courses from API (supports AbortSignal and one auto-retry)
  const fetchCourses = async (signal, isRetry = false) => {
    try {
      setCoursesLoading(true);
      setCoursesError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setCoursesError("No access token found. Please login again.");
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses`, {
        method: "GET",
        signal,
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (signal?.aborted) return;

      if (response.status === 401) {
        setCoursesError("Unauthorized access. Please login again.");
        return;
      }

      const data = await response.json();

      if (response.ok) {
        const coursesArray = data.courses || data || [];
        setCourses(Array.isArray(coursesArray) ? coursesArray : []);
      } else {
        if (!isRetry) {
          window.setTimeout(() => {
            setCoursesLoading(true);
            setCoursesError("");
            fetchCourses(undefined, true);
          }, 600);
          return;
        }
        setCoursesError(typeof data.detail === 'string' ? data.detail : "Failed to fetch courses");
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      if (!isRetry) {
        window.setTimeout(() => {
          setCoursesLoading(true);
          setCoursesError("");
          fetchCourses(undefined, true);
        }, 600);
        return;
      }
      console.error("Error fetching courses:", error);
      setCoursesError("Network error. Please check your connection and try again.");
    } finally {
      if (!signal?.aborted) setCoursesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "courses") return;
    const controller = new AbortController();
    fetchCourses(controller.signal);
    return () => controller.abort();
  }, [activeTab]);

  // Handle edit mode from query params
  useEffect(() => {
    const editId = searchParams?.get("edit");
    if (editId && courses.length > 0) {
      const courseToEdit = courses.find(c => c.id === editId);
      if (courseToEdit && !editingCourse) {
        setEditingCourse(courseToEdit);
        setShowCreateModal(true);
        // Handle course_type as array or string
        let courseType = "self-paced";
        if (courseToEdit.course_type) {
          if (Array.isArray(courseToEdit.course_type) && courseToEdit.course_type.length > 0) {
            courseType = courseToEdit.course_type[0];
          } else if (typeof courseToEdit.course_type === "string") {
            courseType = courseToEdit.course_type;
          }
        }
        
        setCourseForm({
          title: courseToEdit.title,
          description: courseToEdit.description || "",
          thumbnail_url: courseToEdit.thumbnail_url || "",
          course_type: courseType,
          duration_interval: courseToEdit.duration_interval || "months",
          duration_value: courseToEdit.duration_value?.toString() || "",
          category: courseToEdit.category || "",
        });
        setSelectedFile(null);
      }
    }
  }, [searchParams, courses, editingCourse]);

  const handleInputChange = (field, value) => {
    setCourseForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      console.log("Selected file:", file.name);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Create new course
  const createCourse = async () => {
    try {
      setIsCreating(true);
      setError("");

      // Validation
      if (!courseForm.title || !courseForm.description || !courseForm.course_type || !courseForm.category) {
        setError("Please fill in all required fields (Title, Description, Course Type, and Category)");
        return;
      }

      if (courseForm.duration_value && (isNaN(parseFloat(courseForm.duration_value)) || parseFloat(courseForm.duration_value) <= 0)) {
        setError("Duration value must be a positive number");
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      // Create FormData for multipart/form-data request
      const formData = new FormData();

      // Add file if selected
      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      // Build query parameters
      const queryParams = new URLSearchParams({
        title: courseForm.title,
        description: courseForm.description || '',
        course_type: courseForm.course_type || 'self-paced',
        category: courseForm.category || ''
      });

      // Add duration fields if provided
      if (courseForm.duration_interval) {
        queryParams.append('duration_interval', courseForm.duration_interval);
      }
      if (courseForm.duration_value) {
        queryParams.append('duration_value', courseForm.duration_value);
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses?${queryParams}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: selectedFile ? formData : null,
      });

      const data = await response.json();

      if (response.ok) {
        const createdCourse = data.course || data;
        setSuccessMessage("Course created successfully! Set price to complete.");
        setCourseForm({
          title: "",
          description: "",
          thumbnail_url: "",
          course_type: "self-paced",
          duration_interval: "months",
          duration_value: "",
          category: "",
        });
        setSelectedFile(null);
        setShowCreateModal(false);

        // Refresh courses list
        await fetchCourses();

        // Open Set Price modal for the newly created course to complete the flow
        if (createdCourse && createdCourse.id) {
          setTimeout(() => openPricingModal(createdCourse), 500);
        }

        setTimeout(() => {
          setSuccessMessage("");
        }, 5000);
      } else {
        if (response.status === 422 && data.detail) {
          if (Array.isArray(data.detail)) {
            const errorMessages = data.detail.map(err => err.msg).join(', ');
            setError(errorMessages);
          } else if (typeof data.detail === 'string') {
            setError(data.detail);
          } else {
            setError("Validation failed. Please check your input.");
          }
        } else {
          setError(typeof data.detail === 'string' ? data.detail : "Failed to create course");
        }
      }
    } catch (error) {
      console.error("Error creating course:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreating(false);
    }
  };

  // Update existing course
  const updateCourse = async () => {
    try {
      setIsCreating(true);
      setError("");

      if (!courseForm.title || !courseForm.description || !courseForm.course_type || !courseForm.category) {
        setError("Please fill in all required fields (Title, Description, Course Type, and Category)");
        return;
      }

      if (courseForm.duration_value && (isNaN(parseFloat(courseForm.duration_value)) || parseFloat(courseForm.duration_value) <= 0)) {
        setError("Duration value must be a positive number");
        return;
      }

      if (!editingCourse) {
        setError("No course selected for editing");
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        return;
      }

      const formData = new FormData();
      formData.append('title', courseForm.title);
      formData.append('description', courseForm.description);
      formData.append('course_type', courseForm.course_type || 'self-paced');
      formData.append('category', courseForm.category || '');

      if (courseForm.duration_interval) {
        formData.append('duration_interval', courseForm.duration_interval);
      }
      if (courseForm.duration_value) {
        formData.append('duration_value', courseForm.duration_value);
      }

      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/courses/${editingCourse.id}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Course updated successfully!");
        setCourseForm({
          title: "",
          description: "",
          thumbnail_url: "",
          course_type: "self-paced",
          duration_interval: "months",
          duration_value: "",
          category: "",
        });
        setSelectedFile(null);
        setShowCreateModal(false);
        setEditingCourse(null);

        await fetchCourses();

        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      } else {
        if (response.status === 422 && data.detail) {
          if (Array.isArray(data.detail)) {
            const errorMessages = data.detail.map(err => err.msg).join(', ');
            setError(errorMessages);
          } else if (typeof data.detail === 'string') {
            setError(data.detail);
          } else {
            setError("Validation failed. Please check your input.");
          }
        } else {
          setError(typeof data.detail === 'string' ? data.detail : "Failed to update course");
        }
      }
    } catch (error) {
      console.error("Error updating course:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreating(false);
    }
  };

  // Delete course
  const deleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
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

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/courses/${courseId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setSuccessMessage("Course deleted successfully!");
        await fetchCourses();
        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      } else {
        const data = await response.json();
        setError(typeof data.detail === 'string' ? data.detail : "Failed to delete course");
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsCreating(false);
    }
  };

  // Handle Edit button click
  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setShowCreateModal(true);
    
    // Handle course_type as array or string
    let courseType = "self-paced";
    if (course.course_type) {
      if (Array.isArray(course.course_type) && course.course_type.length > 0) {
        courseType = course.course_type[0];
      } else if (typeof course.course_type === "string") {
        courseType = course.course_type;
      }
    }
    
    setCourseForm({
      title: course.title,
      description: course.description || "",
      thumbnail_url: course.thumbnail_url || "",
      course_type: courseType,
      duration_interval: course.duration_interval || "months",
      duration_value: course.duration_value?.toString() || "",
      category: course.category || "",
    });
    setSelectedFile(null);
  };

  // Handle View button click
  const handleViewCourse = async (course) => {
    setSelectedCourseForDetail(course);
    setShowCourseDetailModal(true);
    // Fetch modules for the course
    await fetchCourseModules(course.id);
  };

  // ========== MODULE MANAGEMENT FUNCTIONS ==========
  
  // Fetch modules for a course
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
        
        // Fetch lessons for each module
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

  // Fetch lessons for a module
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

  // Open module modal for a course
  const openModuleModal = (course) => {
    setEditingCourse(course);
    setSelectedCourseForModules(course.id);
    setModules([]);
    setShowModuleModal(true);
    setIsEditingModule(false);
    setEditingModule(null);
  };

  // Add new module to the list
  const addModule = () => {
    setModules(prev => {
      const newModule = {
        id: Date.now(),
        title: "",
        description: "",
        order_no: prev.length + 1
      };
      return [...prev, newModule];
    });
  };

  // Update module
  const updateModule = (id, field, value) => {
    setModules(prev => prev.map(module =>
      module.id === id ? { ...module, [field]: value } : module
    ));
  };

  // Remove module from local state
  const removeModule = (id) => {
    setModules(prev => 
      prev.filter(module => module.id !== id)
         .map((module, index) => ({ ...module, order_no: index + 1 })) // Recalculate order
    );
  };

  // Create modules for a course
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
          // Open the course detail modal to show the new modules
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

  // Edit existing module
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

  // Delete module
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

  // Handle Edit Module button click
  const handleEditModule = (module) => {
    setEditingModule(module);
    setIsEditingModule(true);
    setEditingCourse(courses.find(c => c.id === module.course_id));
    setShowModuleModal(true);
    setModules([module]);
  };

  // ========== LESSON MANAGEMENT FUNCTIONS ==========

  // Add lesson
  const addLesson = () => {
    setLessons(prev => [...prev, {
      id: Date.now(),
      title: "",
      description: "",
      video_url: "",
      duration: 0,
      resources: {},
      order_no: lessons.length + 1
    }]);
  };

  // Update lesson
  const updateLesson = (id, field, value) => {
    setLessons(prev => prev.map(lesson =>
      lesson.id === id ? { ...lesson, [field]: value } : lesson
    ));
  };

  // Remove lesson
  const removeLesson = (id) => {
    setLessons(prev => prev.filter(lesson => lesson.id !== id));
  };

  // Video file handling
  const handleVideoFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError("Please select a valid video file");
        return;
      }
      const maxSize = 500 * 1024 * 1024; // 500MB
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

  // Resource file handling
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

  // Open lesson modal for a module
  const openLessonModal = (moduleId) => {
    setSelectedModuleForLessons(moduleId);
    setLessons([]);
    setVideoFile(null);
    setResourceFiles([]);
    setShowLessonModal(true);
  };

  // Create lessons for a module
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

      // Validate required fields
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

      // If there's a video file OR only one lesson, use FormData
      // If multiple lessons without video, use JSON array
      if (videoFile || lessons.length === 1) {
        const formData = new FormData();
        const firstLesson = lessons[0];
        
        // Ensure first lesson exists
        if (!firstLesson) {
          setError("No lesson data found");
          setIsCreatingLessons(false);
          return;
        }
        
        // Ensure required fields are present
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

        // Log what we're sending for debugging
        console.log('Creating lesson:', {
          module_id: selectedModuleForLessons,
          title: firstLesson.title,
          description: firstLesson.description,
          hasVideo: !!videoFile,
          lessonCount: lessons.length
        });

        // Always append required fields
        formData.append('module_id', String(selectedModuleForLessons));
        formData.append('title', String(firstLesson.title.trim()));
        formData.append('description', String(firstLesson.description?.trim() || ''));
        formData.append('duration', String(firstLesson.duration || 0));
        formData.append('order_no', String(firstLesson.order_no || 1));

        // Add video URL if no video file but URL is provided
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

        // Only append video file if it exists
        if (videoFile) {
          formData.append('file', videoFile);
        }

        // Log FormData contents (for debugging)
        console.log('FormData entries:');
        try {
          for (let pair of formData.entries()) {
            const value = pair[1];
            // Check if value is a File by checking for File-like properties
            const isFile = value && typeof value === 'object' && 'name' in value && 'size' in value && 'type' in value;
            const displayValue = isFile ? `[File: ${value.name}]` : String(value);
            console.log(pair[0] + ': ' + displayValue);
          }
        } catch (err) {
          console.log('Could not log FormData entries:', err);
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/lessons`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            // Don't set Content-Type header - let browser set it with boundary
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
          // Handle validation errors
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
        // Multiple lessons creation using JSON payload (no video)
        // Validate all lessons before creating the payload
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
          order_no: lesson.order_no || index + 1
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
            // Refresh lessons for the module
            if (moduleId) {
              await fetchModuleLessons(moduleId);
            }
          }
          setTimeout(() => setSuccessMessage(""), 5000);
        } else {
          // Handle validation errors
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

  // Delete lesson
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

  // Fetch lesson resources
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

  // Create resource for lesson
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
          headers: {
            "Authorization": `Bearer ${token}`,
          },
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

  // Update resource for lesson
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
          headers: {
            "Authorization": `Bearer ${token}`,
          },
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

  // Delete resource for lesson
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

  // Open resource management modal
  const openResourceModal = async (lesson) => {
    setSelectedLessonForResources(lesson);
    setShowResourceModal(true);
    await fetchLessonResources(lesson.id);
  };

  // ========== PRICING MANAGEMENT FUNCTIONS ==========

  // Fetch course pricing
  const fetchCoursePricing = async (courseId, country = "India") => {
    try {
      setIsPricingLoading(true);
      setPricingError("");

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setPricingError("No access token found. Please login again.");
        return null;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/${courseId}/price?country=${encodeURIComponent(country)}`,
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();

      if (response.ok) {
        setCoursePricingData(prev => ({
          ...prev,
          [courseId]: data
        }));
        return data;
      } else {
        // Price not set yet - this is expected
        console.log("Pricing not set for this course yet");
        return null;
      }
    } catch (error) {
      console.error("Error fetching course pricing:", error);
      setPricingError("Failed to fetch pricing information");
      return null;
    } finally {
      setIsPricingLoading(false);
    }
  };

  // Set course pricing
  const setCoursePricing = async (courseId) => {
    try {
      setIsPricingLoading(true);
      setPricingError("");
      setError("");

      if (!pricingForm.price || !pricingForm.country) {
        setPricingError("Please fill in all required fields");
        setIsPricingLoading(false);
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setPricingError("No access token found. Please login again.");
        setIsPricingLoading(false);
        return;
      }

      const pricingData = {
        price: parseFloat(pricingForm.price),
        currency_symbol: pricingForm.currency_symbol,
        duration_months: parseInt(pricingForm.duration_months),
        country: pricingForm.country,
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/set-price/${courseId}`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(pricingData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Course pricing set successfully!");
        // Refresh pricing data
        await fetchCoursePricing(courseId, pricingForm.country);
        // Reset form
        setPricingForm({
          price: "",
          currency_symbol: "INR",
          duration_months: "6",
          country: "",
        });
        setShowPricingModal(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setPricingError(
          typeof data.detail === 'string'
            ? data.detail
            : "Failed to set course pricing"
        );
      }
    } catch (error) {
      console.error("Error setting course pricing:", error);
      setPricingError("Network error. Please check your connection and try again.");
    } finally {
      setIsPricingLoading(false);
    }
  };

  // Open pricing modal
  const openPricingModal = async (course) => {
    setSelectedCourseForPricing(course);
    setPricingError("");
    setShowPricingModal(true);
    
    // Fetch existing pricing if any
    const pricingData = await fetchCoursePricing(course.id);
    
    // Pre-fill form with existing pricing
    if (pricingData && pricingData.price) {
      const pricing = pricingData.price;
      setPricingForm({
        price: pricing.price?.toString() || "",
        currency_symbol: pricing.currency_symbol || "INR",
        duration_months: pricing.duration_months?.toString() || "6",
        country: pricing.country || "",
      });
    } else {
      // Reset form if no pricing exists
      setPricingForm({
        price: "",
        currency_symbol: "INR",
        duration_months: "6",
        country: "",
      });
    }
  };

  // Handle form submit
  const handleSubmit = () => {
    if (editingCourse) {
      updateCourse();
    } else {
      createCourse();
    }
  };

  // Helper function to get course type (handles both array and string formats)
  const getCourseType = (course) => {
    if (!course.course_type) return "self-paced";
    if (Array.isArray(course.course_type)) {
      if (course.course_type.length === 0) return "self-paced";
      return course.course_type[0]; // Get first type from array
    }
    return course.course_type;
  };

  // Filter courses based on search and course type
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
              <SelectItem value="all">All Course Types</SelectItem>
              <SelectItem value="self-paced">Self-Paced Courses</SelectItem>
              <SelectItem value="live">Live Courses</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => {
              setEditingCourse(null);
              setCourseForm({ 
                title: "", 
                description: "", 
                thumbnail_url: "",
                course_type: "self-paced",
                duration_interval: "months",
                duration_value: "",
                category: "",
              });
              setSelectedFile(null);
              setShowCreateModal(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Course
          </Button>
          {/* <Button variant="outline" className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-900/20" asChild>
            <Link href="/admin/dashboard/createCourses/duplicate">
              <Copy className="w-4 h-4 mr-2" />
              Duplicate modules & lessons
            </Link>
          </Button> */}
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

      {/* Flow Instructions */}
      {/* <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Create Course</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Set up course details</p>
              </div>
            </div>
            <div className="w-6 h-0.5 bg-blue-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Add Modules</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Organize course content</p>
              </div>
            </div>
            <div className="w-6 h-0.5 bg-purple-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Add Lessons</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Create lesson content</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card> */}

      {/* Search and Filter */}
      
      {/* Courses Table with Stats Header */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      {/* <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              All Courses ({filteredCourses.length})
              {courseTypeFilter !== "all" && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({courseTypeFilter === "live" ? "Live" : "Self-Paced"} only)
                </span>
              )}
            </CardTitle>
            {courseTypeFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCourseTypeFilter("all")}
                className="text-xs"
              >
                Clear Filter
              </Button>
            )}
          </div>
        </CardHeader> */}
        {/* Stats Header Row */}
        {/* <div className="grid grid-cols-3 gap-4 px-6 py-4 bg-gradient-to-r from-blue-50 via-purple-50 to-cyan-50 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-cyan-900/20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Courses</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{courses.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Layers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Self-Paced</p>
              <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                {courses.filter(c => {
                  const type = getCourseType(c);
                  return type === "self-paced";
                }).length}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Video className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Live Courses</p>
              <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {courses.filter(c => {
                  const type = getCourseType(c);
                  return type === "live";
                }).length}
              </p>
            </div>
          </div>
        </div> */}

<CardContent className="p-0">
  {/* Scrollable Table Container */}
  <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-350px)]">
    {coursesLoading ? (
      <div className="flex items-center justify-center py-10 px-4">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400 text-sm">Loading courses...</span>
      </div>
    ) : coursesError ? (
      <div className="flex flex-col items-center justify-center py-10 text-center px-4">
        <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
        <p className="text-red-600 dark:text-red-400 font-semibold">Error loading courses</p>
        <p className="text-xs text-gray-600 dark:text-gray-400">{coursesError}</p>
        <Button onClick={() => fetchCourses()} className="mt-3" size="sm">
          Try Again
        </Button>
      </div>
    ) : filteredCourses.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-10 text-center px-4">
        <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-base font-semibold text-gray-900 dark:text-white">
          {searchQuery ? "No courses found" : "No courses available"}
        </p>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          {searchQuery ? "Try adjusting your search" : "Create your first course to get started"}
        </p>
      </div>
    ) : (
      <Table>
        <TableHeader className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10 text-xs">
          <TableRow>
            <TableHead className="whitespace-nowrap py-2 px-3">Course Title</TableHead>
            <TableHead className="whitespace-nowrap py-2 px-3">Description</TableHead>
            <TableHead className="whitespace-nowrap py-2 px-3">Type</TableHead>
            <TableHead className="whitespace-nowrap py-2 px-3">Category</TableHead>
            {/* <TableHead className="whitespace-nowrap py-2 px-3">Status</TableHead> */}
            <TableHead className="text-right whitespace-nowrap py-2 px-3">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredCourses.map((course) => (
            <TableRow key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/40">
              <TableCell className="font-medium whitespace-nowrap text-sm px-3 py-2">
                {course.title || "Untitled Course"}
              </TableCell>

              <TableCell className="max-w-xs truncate text-xs px-3 py-2" title={course.description}>
                {course.description || "No description"}
              </TableCell>

              <TableCell className="whitespace-nowrap text-xs px-3 py-2">
                <Badge
                  variant="outline"
                  className={
                    getCourseType(course) === "live"
                      ? "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300"
                      : "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300"
                  }
                >
                  {getCourseType(course) === "live" ? (
                    <>
                      <Video className="w-3 h-3 mr-1 inline" />
                      Live
                    </>
                  ) : (
                    <>
                      <Layers className="w-3 h-3 mr-1 inline" />
                      Self-Paced
                    </>
                  )}
                </Badge>
              </TableCell>

              <TableCell className="whitespace-nowrap text-xs px-3 py-2 text-gray-700 dark:text-gray-300">
                {course.category || "N/A"}
              </TableCell>

              {/* <TableCell className="whitespace-nowrap px-3 py-2 text-xs">
                <Badge size="sm" variant={course.is_published ? "default" : "secondary"}>
                  {course.is_published ? "Published" : "Draft"}
                </Badge>
              </TableCell> */}

              <TableCell className="text-right whitespace-nowrap px-3 py-2">
                <div className="flex items-center justify-end gap-1 flex-wrap">
                  <Button variant="ghost" size="xs" onClick={() => handleViewCourse(course)} className="text-[11px]">
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>

                  <Button variant="ghost" size="xs" asChild className="text-[11px] text-indigo-600 hover:text-indigo-700">
                    <Link href={`/admin/dashboard/createCourses/duplicate/${course.id}`}>
                      <Copy className="w-3 h-3 mr-1" />
                      Duplicate
                    </Link>
                  </Button>

                  <Button variant="ghost" size="xs" onClick={() => handleEditCourse(course)} className="text-[11px]">
                    <Edit className="w-3 h-3 mr-1 " />
                    Edit
                  </Button>

                  <Button 
                    variant="ghost" 
                    size="xs" 
                    onClick={() => openPricingModal(course)} 
                    className="text-[11px] text-orange-600 hover:text-orange-700"
                  >
                    <DollarSign className="w-3 h-3 mr-1" />
                    Price
                  </Button>

                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => deleteCourse(course.id)}
                    className="text-red-600 hover:text-red-700 text-[11px]"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </div>
</CardContent>

      </Card>

      {/* Create/Edit Course Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCourse ? "Edit Course" : "Create New Course"}</DialogTitle>
            <DialogDescription>
              {editingCourse ? "Update course information" : "Fill in the details to create a new course"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <div>
              <Label htmlFor="title">Course Title *</Label>
              <Input
                id="title"
                value={courseForm.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter course title"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={courseForm.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Enter course description"
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="course_type">Course Type *</Label>
                <Select
                  value={courseForm.course_type}
                  onValueChange={(value) => handleInputChange("course_type", value)}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue placeholder="Select course type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="self-paced">Self-Paced</SelectItem>
                    <SelectItem value="live">Live</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  {courseForm.course_type === "live" 
                    ? "Live courses have scheduled sessions with instructors"
                    : "Self-paced courses allow students to learn at their own pace"}
                </p>
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Input
                  id="category"
                  value={courseForm.category}
                  onChange={(e) => handleInputChange("category", e.target.value)}
                  placeholder="e.g., Language, Business, Technology"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Course category or subject area</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration_value">Duration Value</Label>
                <Input
                  id="duration_value"
                  type="number"
                  min="1"
                  value={courseForm.duration_value}
                  onChange={(e) => handleInputChange("duration_value", e.target.value)}
                  placeholder="e.g., 6"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Numeric value for duration</p>
              </div>

              <div>
                <Label htmlFor="duration_interval">Duration Interval</Label>
                <Select
                  value={courseForm.duration_interval}
                  onValueChange={(value) => handleInputChange("duration_interval", value)}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue placeholder="Select interval" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="days">Days</SelectItem>
                    <SelectItem value="weeks">Weeks</SelectItem>
                    <SelectItem value="months">Months</SelectItem>
                    <SelectItem value="years">Years</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Time unit for duration</p>
              </div>
            </div>

            <div>
              <Label>Thumbnail Image</Label>
              <div className="mt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="flex items-center gap-2 p-3 border rounded-lg">
                    <span className="flex-1 text-sm">{selectedFile.name}</span>
                    <Button variant="ghost" size="sm" onClick={removeFile}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={openFileDialog}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {editingCourse && courseForm.thumbnail_url ? "Change Image" : "Upload Image"}
                  </Button>
                )}
                {editingCourse && courseForm.thumbnail_url && !selectedFile && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Current: {courseForm.thumbnail_url}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isCreating}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {editingCourse ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  editingCourse ? "Update Course" : "Create Course"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Course Details Modal */}
      <Dialog open={showCourseDetailModal} onOpenChange={setShowCourseDetailModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedCourseForDetail?.title || "Course Details"}</DialogTitle>
            <DialogDescription>View and manage course content</DialogDescription>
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
                        <>
                          <Video className="w-3 h-3 mr-1 inline" />
                          Live
                        </>
                      ) : (
                        <>
                          <Layers className="w-3 h-3 mr-1 inline" />
                          Self-Paced
                        </>
                      )}
                    </Badge>
                  </div>
                </div>
                {/* <div>
                  <Label>Status</Label>
                  <div className="mt-1">
                    <Badge variant={selectedCourseForDetail.is_published ? "default" : "secondary"}>
                      {selectedCourseForDetail.is_published ? "Published" : "Draft"}
                    </Badge>
                  </div>
                </div> */}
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

              {/* Pricing Section */}
              {/* <Card className="border-2 border-orange-200 dark:border-orange-900 bg-orange-50 dark:bg-orange-900/10">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                      <CardTitle className="text-base">Course Pricing</CardTitle>
                    </div>
                    <Button
                      onClick={() => openPricingModal(selectedCourseForDetail)}
                      className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Set Price
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {isPricingLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-orange-600 mr-2" />
                      <span className="text-gray-600 dark:text-gray-400">Loading pricing...</span>
                    </div>
                  ) : coursePricingData[selectedCourseForDetail.id] ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-600 dark:text-gray-400">Price</Label>
                          <p className="text-lg font-bold text-orange-600 dark:text-orange-400 mt-1">
                            {coursePricingData[selectedCourseForDetail.id].currency_symbol} {coursePricingData[selectedCourseForDetail.id].price}
                          </p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600 dark:text-gray-400">Duration</Label>
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                            {coursePricingData[selectedCourseForDetail.id].duration_months} months
                          </p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600 dark:text-gray-400">Country</Label>
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                            {coursePricingData[selectedCourseForDetail.id].country}
                          </p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-600 dark:text-gray-400">Currency</Label>
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                            {coursePricingData[selectedCourseForDetail.id].currency_symbol}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">No pricing set yet</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mb-4">Click "Set Price" to add pricing for this course</p>
                    </div>
                  )}
                </CardContent>
              </Card> */}

              {/* Modules and Lessons */}
              {modulesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600 dark:text-gray-400">Loading modules...</span>
                </div>
              ) : courseModules.length > 0 ? (
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Modules & Lessons</Label>
                  {courseModules.map((module) => (
                    <Card key={module.id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Layers className="w-5 h-5 text-blue-600" />
                            <div>
                              <CardTitle className="text-base">
                              {`Module ${courseModules.indexOf(module) + 1}: `}
                              {module.title}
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
                            {moduleLessons[module.id].map((lesson, index) => (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                              >
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                      {lesson.order_no || index + 1}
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
                                          <Video className="w-3 h-3 mr-1" />
                                          Video
                                        </Badge>
                                      )}
                                      {lesson.resources && Object.keys(lesson.resources).length > 0 && (
                                        <Badge variant="secondary" className="text-xs">
                                          <File className="w-3 h-3 mr-1" />
                                          Resources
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
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              {isEditingModule ? "Edit Module" : "Create Modules"}
            </DialogTitle>
            <DialogDescription>
              {isEditingModule ? "Update module information" : `Add modules to: ${editingCourse?.title || "your course"}`}
            </DialogDescription>
          </DialogHeader>

          {/* Progress Indicator */}
          {!isEditingModule && (
            <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">
                  ✓
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Course Created</span>
              </div>
              <div className="w-8 h-1 bg-blue-300 rounded"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">
                  2
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Modules</span>
              </div>
              <div className="w-8 h-1 bg-gray-300 rounded"></div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 flex items-center justify-center text-sm font-semibold">
                  3
                </div>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Add Lessons</span>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {modules.length > 0 && (
              <div className="space-y-4">
                {modules.map((module) => (
                  <Card key={module.id} className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                      <Badge variant="outline">#{module.order_no}</Badge>
                      <span className="font-medium">Module {modules.indexOf(module) + 1}</span>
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
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={addModule}
              >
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
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Create Lessons
            </DialogTitle>
            <DialogDescription>
              Add lessons to module: <span className="font-semibold">{courseModules.find(m => m.id === selectedModuleForLessons)?.title}</span>
            </DialogDescription>
          </DialogHeader>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">
                ✓
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Course Created</span>
            </div>
            <div className="w-8 h-1 bg-green-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">
                ✓
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Modules Added</span>
            </div>
            <div className="w-8 h-1 bg-green-300 rounded"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">
                3
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Lessons</span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Existing Lessons Display */}
            {selectedModuleForLessons && (moduleLessons[selectedModuleForLessons] || []).length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Existing Lessons ({(moduleLessons[selectedModuleForLessons] || []).length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(moduleLessons[selectedModuleForLessons] || []).map((lesson) => (
                    <Card key={lesson.id} className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white font-medium text-sm">
                            #{lesson.order_no}
                          </div>
                          <div className="flex-1">
                            <h6 className="font-semibold text-gray-900">{lesson.title}</h6>
                            {lesson.description && (
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {lesson.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {lesson.video_url && lesson.video_url !== "https://example.com/" && (
                          <Badge variant="secondary" className="text-xs">
                            <Video className="w-3 h-3 mr-1" />
                            Video
                          </Badge>
                        )}
                        {lesson.resources && Object.keys(lesson.resources).length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            <File className="w-3 h-3 mr-1" />
                            Resources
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
                        <Badge variant="outline">#{index + 1}</Badge>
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
                          <Label>Lesson Title *</Label>
                          <Input
                            value={lesson.title}
                            onChange={(e) => updateLesson(lesson.id, "title", e.target.value)}
                            placeholder="Enter lesson title"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Duration (minutes)</Label>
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
                        <Label>Description *</Label>
                        <Textarea
                          value={lesson.description}
                          onChange={(e) => updateLesson(lesson.id, "description", e.target.value)}
                          placeholder="Enter lesson description"
                          className="mt-1 min-h-[80px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Video URL</Label>
                          <Input
                            value={lesson.video_url}
                            onChange={(e) => updateLesson(lesson.id, "video_url", e.target.value)}
                            placeholder="https://example.com/video.mp4"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Order</Label>
                          <Input
                            type="number"
                            value={lesson.order_no || ""}
                            onChange={(e) => updateLesson(lesson.id, "order_no", parseInt(e.target.value) || 0)}
                            className="mt-1"
                          />
                        </div>
                      </div>

                      {/* Video Upload Section */}
                      {index === 0 && (
                        <div>
                          <Label>Upload Lesson Video (Optional)</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mt-2">
                            {videoFile ? (
                              <div className="space-y-4">
                                <div className="text-center">
                                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                    <Upload className="w-6 h-6 text-blue-600" />
                                  </div>
                                  <p className="font-medium text-gray-900">{videoFile.name}</p>
                                  <p className="text-sm text-gray-500">
                                    {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={removeVideoFile}
                                  className="gap-2"
                                >
                                  <X className="w-4 h-4" />
                                  Remove Video
                                </Button>
                              </div>
                            ) : (
                              <>
                                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 mb-2">Upload Lesson Video</p>
                                <p className="text-sm text-gray-500 mb-4">
                                  Select a video file to upload (max 500MB)
                                </p>
                                <Button
                                  variant="outline"
                                  className="gap-2"
                                  onClick={openVideoFileDialog}
                                >
                                  <Upload className="w-4 h-4" />
                                  Choose Video File
                                </Button>
                                <input
                                  ref={videoInputRef}
                                  type="file"
                                  accept="video/*"
                                  onChange={handleVideoFileSelect}
                                  className="hidden"
                                />
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Resource Files Upload */}
                      {index === 0 && (
                        <div>
                          <Label>Resource Files</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 mt-2">
                            {resourceFiles.length > 0 ? (
                              <div className="space-y-2">
                                {resourceFiles.map((file, fileIndex) => (
                                  <div key={fileIndex} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <div className="flex items-center gap-2">
                                      <File className="w-4 h-4 text-gray-500" />
                                      <span className="text-sm text-gray-700">{file.name}</span>
                                      <span className="text-xs text-gray-500">
                                        ({(file.size / 1024).toFixed(2)} KB)
                                      </span>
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
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={openResourceFileDialog}
                              className="w-full mt-2"
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              Add Resource Files
                            </Button>
                            <input
                              ref={resourceFileInputRef}
                              type="file"
                              multiple
                              onChange={handleResourceFileSelect}
                              className="hidden"
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Upload PDF, documents, or other resource files</p>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Add Lesson Button */}
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={addLesson}
            >
              <Plus className="w-4 h-4" />
              Add Lesson
            </Button>

            {lessons.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">No lessons added yet</p>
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
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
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
          <DialogHeader>
            <DialogTitle>Manage Resources</DialogTitle>
            <DialogDescription>
              Lesson: {selectedLessonForResources?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Add New Resource */}
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
              <Label className="text-sm font-semibold mb-2 block">Add New Resource</Label>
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
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Resource File
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">Upload PDF, documents, or other resource files</p>
            </div>

            {/* Existing Resources */}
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
                            <a
                              href={resource.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline"
                            >
                              View File
                            </a>
                          )}
                          {resource.created_at && (
                            <p className="text-xs text-gray-500">
                              Added: {new Date(resource.created_at).toLocaleDateString()}
                            </p>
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
                              const file = e.target.files?.[0];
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

      {/* Pricing Modal */}
      <Dialog open={showPricingModal} onOpenChange={setShowPricingModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              Set Course Pricing
            </DialogTitle>
            <DialogDescription>
              Configure pricing for {selectedCourseForPricing?.title || "this course"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {pricingError && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-300">{pricingError}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={pricingForm.price}
                  onChange={(e) => setPricingForm({ ...pricingForm, price: e.target.value })}
                  placeholder="Enter price"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="currency">Currency Symbol *</Label>
                <Select
                  value={pricingForm.currency_symbol}
                  onValueChange={(value) => setPricingForm({ ...pricingForm, currency_symbol: value })}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="INR">INR (₹)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="AUD">AUD (A$)</SelectItem>
                    <SelectItem value="CAD">CAD (C$)</SelectItem>
                    <SelectItem value="SGD">SGD (S$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration_months">Duration (Months) *</Label>
                <Select
                  value={pricingForm.duration_months}
                  onValueChange={(value) => setPricingForm({ ...pricingForm, duration_months: value })}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="1">1 Month</SelectItem>
                    <SelectItem value="3">3 Months</SelectItem>
                    <SelectItem value="6">6 Months</SelectItem>
                    <SelectItem value="12">12 Months</SelectItem>
                    <SelectItem value="24">24 Months</SelectItem>
                    <SelectItem value="36">36 Months (Lifetime)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  value={pricingForm.country}
                  onChange={(e) => setPricingForm({ ...pricingForm, country: e.target.value })}
                  placeholder="e.g., India, USA, UK"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-900 dark:text-blue-300">
                <span className="font-semibold">Summary:</span> {pricingForm.currency_symbol} {pricingForm.price || "0"} for {pricingForm.duration_months} months in {pricingForm.country || "selected country"}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowPricingModal(false);
                  setSelectedCourseForPricing(null);
                  setPricingForm({
                    price: "",
                    currency_symbol: "INR",
                    duration_months: "6",
                    country: "",
                  });
                  setPricingError("");
                }}
                disabled={isPricingLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={() => setCoursePricing(selectedCourseForPricing.id)}
                disabled={isPricingLoading || !pricingForm.price || !pricingForm.country}
                className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              >
                {isPricingLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isPricingLoading ? "Setting Price..." : "Set Price"}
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
