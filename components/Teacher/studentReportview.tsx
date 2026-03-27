"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, AreaChart, Area } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Loader2, AlertCircle, TrendingUp, TrendingDown, BarChart3, Users, BookOpen, RefreshCw, X, ArrowUp, ArrowDown, Flame, Video, Activity, Target, History, Award, Trophy, Play, Star, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface StudentListItem {
  student_id: string;
  name: string;
  email: string;
  status: string;
  enrolled_at: string;
  progress: {
    lessons_completed: number;
    lessons_total: number;
    lesson_completion_rate: number;
  };
}

interface StudentReport {
  student_id: string;
  name: string;
  email: string;
  enrollments: Array<{
    course_id?: string;
    course_title: string;
    status: string;
    progress: {
      lessons_completed: number;
      lessons_total: number;
      lesson_completion_rate: number;
      videos_completed: number;
      assessments_passed: number;
      assessments_total: number;
      average_assessment_score: number;
      resources_completed?: number;
      total_resources?: number;
    };
  }>;
  learning_streak: {
    current_streak_days: number;
    longest_streak_days?: number;
    total_watch_time_minutes: number;
  };
  progress_stats?: {
    total_videos: number;
    completed_videos: number;
    average_percentage: number;
    total_watch_time: number;
    resources_completed?: number;
    total_resources?: number;
  };
  watch_history?: Array<{
    lesson_title: string;
    course_title: string;
    percentage_watched: number;
    is_completed: boolean;
    last_watched_at: string;
  }>;
  achievements?: Array<{
    id: string;
    title: string;
    description: string;
    icon?: string;
    earned_at: string;
  }>;
  leaderboard_rank?: {
    rank: number;
    total_students: number;
  };
  current_course?: {
    id: string;
    title: string;
    progress: number;
  };
  resource_completions?: ResourceCompletion[];
}

interface CourseAnalytics {
  course_id: string;
  course_title: string;
  analytics: {
    enrollments: {
      total: number;
      completed: number;
      completion_rate: number;
    };
    performance: {
      average_assessment_score: number;
      assessment_pass_rate: number;
    };
  };
}

interface WeakModule {
  module_id: string;
  module_title: string;
  pass_rate: number;
  average_score: number;
}

interface Recommendation {
  type: string;
  severity: string;
  message: string;
  action: string;
}

interface EngagementEvent {
  type: string;
  timestamp: string;
  details: string;
}

interface ResourceCompletion {
  resource_id: string;
  resource_name: string;
  course_id: string;
  course_title: string;
  lesson_id?: string;
  lesson_title?: string;
  completed_count: number;
  total_students: number;
  completion_rate: number;
  last_completed_at?: string;
  student_id?: string;
  is_completed_by_current_student?: boolean; // helper flag (not from backend)
}

interface CourseResourceCompletionStats {
  course_id: string;
  course_title: string;
  total_resources: number;
  completed_resources: number;
  completion_rate: number;
  total_completions: number;
  unique_students_completed: number;
  resources: Array<{
    resource_id: string;
    resource_name: string;
    lesson_id?: string;
    lesson_title?: string;
    completed_count: number;
    completion_rate: number;
  }>;
}

interface AssessmentSubmission {
  submission_id: string;
  assessment_id: string;
  assessment_title: string;
  course_id?: string;
  course_title?: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  mcq_score: number;
  mcq_total: number;
  total_score: number;
  status: string;
  submitted_at: string;
  graded_at?: string | null;
  feedback?: string | null;
  listening_score?: number;
  listening_total?: number;
  reading_score?: number;
  reading_total?: number;
  writing_score?: number;
}

interface CourseCompletion {
  course_id: string;
  course_title: string;
  student_id: string;
  completion_status: string;
  completion_percentage: number;
  completed_at?: string;
  enrolled_at: string;
  lessons_completed: number;
  lessons_total: number;
  videos_completed: number;
  assessments_completed: number;
  assessments_total: number;
}

export default function studentReportview() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");

  // State for different data sections
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentReport | null>(null);
  const [courseAnalytics, setCourseAnalytics] = useState<CourseAnalytics | null>(null);
  const [weakModules, setWeakModules] = useState<WeakModule[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [engagementTimeline, setEngagementTimeline] = useState<EngagementEvent[]>([]);
  const [courses, setCourses] = useState<Array<{ course_id: string; course_title: string }>>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [loadingStudentDetails, setLoadingStudentDetails] = useState(false);
  const [resourceCompletions, setResourceCompletions] = useState<ResourceCompletion[]>([]);
  const [courseResourceStats, setCourseResourceStats] = useState<CourseResourceCompletionStats | null>(null);

  // New: Student Resource Completions local state
  const [studentResourceCompletions, setStudentResourceCompletions] = useState<ResourceCompletion[]>([]);
  
  // Assessment Submissions state
  const [studentAssessmentSubmissions, setStudentAssessmentSubmissions] = useState<AssessmentSubmission[]>([]);
  
  // Course Completions state
  const [studentCourseCompletions, setStudentCourseCompletions] = useState<CourseCompletion[]>([]);

  const fetchCourses = useCallback(async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const rawCourses = Array.isArray(data) ? data : (data.courses || []);
        const coursesList = rawCourses.map((course: any) => ({
          course_id: course.id,
          course_title: course.title
        }));
        setCourses(coursesList);
        if (coursesList.length > 0 && !selectedCourseId) {
          setSelectedCourseId(coursesList[0].course_id);
        }
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  }, [selectedCourseId]);

  const fetchReportsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Authentication required. Please login again.');
      }

      // Helper function to add delay between API calls
      const delayedFetch = async (fetchFn: () => Promise<void>, delay = 500) => {
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchFn();
      };

      // Fetch APIs sequentially with delays to prevent server overload
      // Note: fetchWeakModules requires courseId and will be called when a course is selected
      await fetchStudentsList(token);
      await delayedFetch(() => fetchRecommendations(token), 500);
      await delayedFetch(() => fetchCourses(token), 500);
      await delayedFetch(() => fetchResourceCompletions(token), 500);

    } catch (err: any) {
      console.error('Error fetching reports data:', err);
      setError(err.message || 'Failed to load reports data');
    } finally {
      setLoading(false);
    }
  }, [fetchCourses]);

  const handleCourseSelect = useCallback(async (courseId: string) => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('authToken');
    if (token) {
      // Helper function to add delay between API calls
      const delayedFetch = async (fetchFn: () => Promise<void>, delay = 500) => {
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchFn();
      };

      // Fetch course APIs sequentially with delays
      await fetchCourseAnalytics(token, courseId);
      await delayedFetch(() => fetchWeakModules(token, courseId), 500);
      await delayedFetch(() => fetchCourseResourceStats(token, courseId), 500);
    }
  }, []);

  const fetchStudentsList = async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/students/list`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const studentsList = Array.isArray(data) ? data : (data.students || data.data || []);
        setStudents(studentsList);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching students list:', response.status, errorData);
        setStudents([]);
      }
    } catch (error) {
      console.error('Error fetching students list:', error);
      setStudents([]);
    }
  };

  const fetchStudentReport = async (token: string, studentId: string) => {
    try {
      // Try the new endpoint first: /reports/student/dashboard
      let response = await fetch(`${API_BASE_URL}/reports/student/dashboard?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Fallback to teacher-specific endpoint if the new one fails
      if (!response.ok && response.status === 404) {
        response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/report`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (response.ok) {
        const data = await response.json();
        console.log('Student report data:', data);
        
        // Handle different response formats
        const reportData = data.report || data.data || data;
        
        // Initialize student with report data - handle various response formats
        const studentData: StudentReport = {
          student_id: reportData.student_id || reportData.id || studentId,
          name: reportData.name || reportData.first_name || reportData.student_name || data.name || '',
          email: reportData.email || reportData.student_email || data.email || '',
          enrollments: reportData.enrollments || reportData.courses || data.enrollments || data.courses || [],
          learning_streak: {
            current_streak_days: reportData.learning_streak?.current_streak_days || reportData.current_streak || data.learning_streak?.current_streak_days || data.current_streak || 0,
            longest_streak_days: reportData.learning_streak?.longest_streak_days || reportData.learning_streak?.longest_streak || reportData.longest_streak || data.learning_streak?.longest_streak_days || data.longest_streak || 0,
            total_watch_time_minutes: reportData.learning_streak?.total_watch_time_minutes || reportData.total_watch_time_minutes || data.learning_streak?.total_watch_time_minutes || data.total_watch_time_minutes || 0
          },
          progress_stats: reportData.progress_stats || reportData.progress || data.progress_stats || data.progress || undefined,
          watch_history: reportData.watch_history || reportData.history || reportData.recent_watches || data.watch_history || data.history || data.recent_watches || undefined,
          achievements: reportData.achievements || data.achievements || undefined,
          leaderboard_rank: reportData.leaderboard_rank || data.leaderboard_rank || undefined,
          current_course: reportData.current_course || data.current_course || undefined
        };
        setSelectedStudent(studentData);
        return studentData;
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error(`Error fetching student report:`, response.status, errorData);
        
        // If API fails, try to get basic info from the students list
        const studentFromList = students.find(s => s.student_id === studentId);
        if (studentFromList) {
          console.log('Using fallback data from students list');
          const fallbackData: StudentReport = {
            student_id: studentId,
            name: studentFromList.name,
            email: studentFromList.email,
            enrollments: studentFromList.progress ? [{
              course_title: 'Unknown Course',
              status: 'enrolled',
              progress: {
                lessons_completed: studentFromList.progress.lessons_completed || 0,
                lessons_total: studentFromList.progress.lessons_total || 0,
                lesson_completion_rate: studentFromList.progress.lesson_completion_rate || 0,
                videos_completed: 0,
                assessments_passed: 0,
                assessments_total: 0,
                average_assessment_score: 0
              }
            }] : [],
            learning_streak: {
              current_streak_days: 0,
              longest_streak_days: 0,
              total_watch_time_minutes: 0
            }
          };
          setSelectedStudent(fallbackData);
          return fallbackData;
        }
        
        setSelectedStudent(null);
        return null;
      }
    } catch (error) {
      console.error('Error fetching student report:', error);
      
      // Fallback: try to get basic info from the students list
      const studentFromList = students.find(s => s.student_id === studentId);
      if (studentFromList) {
        console.log('Using fallback data from students list (catch block)');
        const fallbackData: StudentReport = {
          student_id: studentId,
          name: studentFromList.name,
          email: studentFromList.email,
          enrollments: studentFromList.progress ? [{
            course_title: 'Unknown Course',
            status: 'enrolled',
            progress: {
              lessons_completed: studentFromList.progress.lessons_completed || 0,
              lessons_total: studentFromList.progress.lessons_total || 0,
              lesson_completion_rate: studentFromList.progress.lesson_completion_rate || 0,
              videos_completed: 0,
              assessments_passed: 0,
              assessments_total: 0,
              average_assessment_score: 0
            }
          }] : [],
          learning_streak: {
            current_streak_days: 0,
            longest_streak_days: 0,
            total_watch_time_minutes: 0
          }
        };
        setSelectedStudent(fallbackData);
        return fallbackData;
      }
      
      setSelectedStudent(null);
      return null;
    }
  };

  const fetchStudentCourseProgress = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/student/course-progress?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const progressData = data.data || data;
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            enrollments: progressData.enrollments || progressData.courses || prev.enrollments || []
          };
        });
      }
    } catch (error) {
      console.error('Error fetching course progress:', error);
    }
  };

  const fetchStudentAssessmentPerformances = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/student/assessment-performances?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const assessmentData = data.data || data;
        setSelectedStudent(prev => {
          if (!prev) return null;
          const updatedEnrollments = prev.enrollments.map(enrollment => {
            const assessmentInfo = assessmentData.find((a: any) => 
              a.course_id === enrollment.course_id || a.course_title === enrollment.course_title
            );
            if (assessmentInfo) {
              return {
                ...enrollment,
                progress: {
                  ...enrollment.progress,
                  assessments_passed: assessmentInfo.assessments_passed || enrollment.progress.assessments_passed || 0,
                  assessments_total: assessmentInfo.assessments_total || enrollment.progress.assessments_total || 0,
                  average_assessment_score: assessmentInfo.average_score || assessmentInfo.average_assessment_score || enrollment.progress.average_assessment_score || 0
                }
              };
            }
            return enrollment;
          });
          return {
            ...prev,
            enrollments: updatedEnrollments
          };
        });
      }
    } catch (error) {
      console.error('Error fetching assessment performances:', error);
    }
  };

  const fetchStudentVideoReport = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/student/video-report?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const videoData = data.data || data;
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            progress_stats: {
              total_videos: videoData.total_videos || prev.progress_stats?.total_videos || 0,
              completed_videos: videoData.completed_videos || prev.progress_stats?.completed_videos || 0,
              average_percentage: videoData.average_percentage || prev.progress_stats?.average_percentage || 0,
              total_watch_time: videoData.total_watch_time || videoData.total_watch_time_minutes || prev.progress_stats?.total_watch_time || 0
            },
            watch_history: videoData.watch_history || videoData.history || prev.watch_history || undefined
          };
        });
      }
    } catch (error) {
      console.error('Error fetching video report:', error);
    }
  };

  const fetchStudentResourceCompletions = async (token: string, studentId: string) => {
    // Tries several endpoints to get the student's resource completions
    try {
      // Check /api/v1/students/:id/resource-completions if it exists
      let res = await fetch(`${API_BASE_URL}/api/v1/students/${studentId}/resource-completions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok && res.status === 404) {
        // Try fallback path (legacy)
        res = await fetch(`${API_BASE_URL}/students/${studentId}/resource-completions`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }
      if (!res.ok && res.status === 404) {
        // Try new student report resource completions (if available as array)
        res = await fetch(`${API_BASE_URL}/reports/student/resource-completions?student_id=${studentId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (res.ok) {
        const data = await res.json();
        // Try various response shapes
        let completions: ResourceCompletion[] = [];
        if (Array.isArray(data)) completions = data;
        else if (Array.isArray(data.resource_completions)) completions = data.resource_completions;
        else if (Array.isArray(data.completions)) completions = data.completions;
        else if (Array.isArray(data.data)) completions = data.data;
        setStudentResourceCompletions(completions);
        // Attach this to the current selected student for rendering
        setSelectedStudent(prev => prev ? { ...prev, resource_completions: completions } : prev);
      } else {
        setStudentResourceCompletions([]);
        setSelectedStudent(prev => prev ? { ...prev, resource_completions: [] } : prev);
      }
    } catch (err) {
      setStudentResourceCompletions([]);
      setSelectedStudent(prev => prev ? { ...prev, resource_completions: [] } : prev);
    }
  };

  const fetchStudentAssessmentSubmissions = async (token: string, studentId: string) => {
    try {
      // First, get all courses to fetch submissions from
      const coursesRes = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!coursesRes.ok) {
        setStudentAssessmentSubmissions([]);
        return;
      }

      const coursesData = await coursesRes.json();
      const coursesList = Array.isArray(coursesData) ? coursesData : (coursesData.courses || []);

      // Fetch submissions for all courses and filter by student_id
      const allSubmissions: AssessmentSubmission[] = [];

      await Promise.all(
        coursesList.map(async (course: any) => {
          try {
            const courseId = course.id || course.course_id;
            if (!courseId) return;

            const submissionsRes = await fetch(
              `${API_BASE_URL}/assessments/course/${courseId}/submissions`,
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            if (submissionsRes.ok) {
              const submissionsData = await submissionsRes.json();
              
              // Handle nested structure: { assessments: [{ submissions: [...] }] }
              let submissionsList: any[] = [];
              if (submissionsData.assessments && Array.isArray(submissionsData.assessments)) {
                submissionsData.assessments.forEach((assessment: any) => {
                  if (assessment.submissions && Array.isArray(assessment.submissions)) {
                    submissionsList.push(...assessment.submissions);
                  }
                });
              } else if (Array.isArray(submissionsData.submissions)) {
                submissionsList = submissionsData.submissions;
              } else if (Array.isArray(submissionsData)) {
                submissionsList = submissionsData;
              }

              // Filter by student_id and map to our interface
              const studentSubmissions = submissionsList
                .filter((sub: any) => sub.student_id === studentId)
                .map((sub: any) => ({
                  submission_id: sub.submission_id || sub.id,
                  assessment_id: sub.assessment_id || '',
                  assessment_title: sub.assessment_title || sub.assessment?.title || 'Unknown Assessment',
                  course_id: courseId,
                  course_title: course.title || course.course_title || 'Unknown Course',
                  student_id: sub.student_id || studentId,
                  student_name: sub.student_name || sub.student?.name || '',
                  student_email: sub.student_email || sub.student?.email || '',
                  mcq_score: sub.mcq_score || 0,
                  mcq_total: sub.mcq_total || 0,
                  total_score: sub.total_score || sub.mcq_score || 0,
                  status: sub.status || 'submitted',
                  submitted_at: sub.submitted_at || sub.created_at || new Date().toISOString(),
                  graded_at: sub.graded_at || null,
                  feedback: sub.feedback || null,
                  listening_score: sub.listening_score || sub.listening?.score,
                  listening_total: sub.listening_total || sub.listening?.total,
                  reading_score: sub.reading_score || sub.reading?.score,
                  reading_total: sub.reading_total || sub.reading?.total,
                  writing_score: sub.writing_score || sub.writing?.score
                }));

              allSubmissions.push(...studentSubmissions);
            }
          } catch (error) {
            console.error(`Error fetching submissions for course:`, error);
          }
        })
      );

      // Sort by submitted_at (most recent first)
      allSubmissions.sort((a, b) => 
        new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      );

      setStudentAssessmentSubmissions(allSubmissions);
    } catch (error) {
      console.error('Error fetching student assessment submissions:', error);
      setStudentAssessmentSubmissions([]);
    }
  };

  const fetchStudentCourseCompletions = async (token: string, studentId: string) => {
    try {
      // Try multiple endpoints for course completions
      let response = await fetch(`${API_BASE_URL}/reports/student/course-progress?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok && response.status === 404) {
        // Try teacher endpoint
        response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/report`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (response.ok) {
        const data = await response.json();
        const reportData = data.report || data.data || data;
        const enrollments = reportData.enrollments || reportData.courses || [];

        const completions: CourseCompletion[] = enrollments.map((enrollment: any) => ({
          course_id: enrollment.course_id || enrollment.id || '',
          course_title: enrollment.course_title || enrollment.title || 'Unknown Course',
          student_id: studentId,
          completion_status: enrollment.status || 'enrolled',
          completion_percentage: enrollment.progress?.lesson_completion_rate || 
                                 enrollment.lesson_completion_rate || 0,
          completed_at: enrollment.completed_at || 
                       (enrollment.status === 'completed' ? enrollment.updated_at : undefined),
          enrolled_at: enrollment.enrolled_at || enrollment.created_at || new Date().toISOString(),
          lessons_completed: enrollment.progress?.lessons_completed || enrollment.lessons_completed || 0,
          lessons_total: enrollment.progress?.lessons_total || enrollment.lessons_total || 0,
          videos_completed: enrollment.progress?.videos_completed || enrollment.videos_completed || 0,
          assessments_completed: enrollment.progress?.assessments_passed || enrollment.assessments_passed || 0,
          assessments_total: enrollment.progress?.assessments_total || enrollment.assessments_total || 0
        }));

        setStudentCourseCompletions(completions);
      } else {
        setStudentCourseCompletions([]);
      }
    } catch (error) {
      console.error('Error fetching student course completions:', error);
      setStudentCourseCompletions([]);
    }
  };

  const fetchStudentActivityReport = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/student/activity-report?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const activityData = data.data || data;
        setEngagementTimeline(activityData.timeline || activityData.activities || activityData.events || []);
      }
    } catch (error) {
      console.error('Error fetching activity report:', error);
    }
  };

  const fetchStudentSkillsReport = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/student/skills-report?student_id=${studentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const skillsData = data.data || data;
        // Skills data can be stored in a new state or merged with existing data
        console.log('Skills report:', skillsData);
        // You can extend the StudentReport interface to include skills if needed
      }
    } catch (error) {
      console.error('Error fetching skills report:', error);
    }
  };

  const fetchStudentProgress = async (token: string, studentId: string) => {
    try {
      // Try teacher endpoint first
      const response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            progress_stats: {
              total_videos: data.total_videos || prev.progress_stats?.total_videos || 0,
              completed_videos: data.completed_videos || prev.progress_stats?.completed_videos || 0,
              average_percentage: data.average_percentage || prev.progress_stats?.average_percentage || 0,
              total_watch_time: data.total_watch_time || prev.progress_stats?.total_watch_time || 0,
              resources_completed: data.resources_completed || prev.progress_stats?.resources_completed || 0,
              total_resources: data.total_resources || prev.progress_stats?.total_resources || 0,
            }
          };
        });
      }
    } catch (error) {
      // Silently fail - this is optional data
    }
  };

  const fetchStudentWatchHistory = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/watch-history?limit=10`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const history = Array.isArray(data) ? data : (data.history || data.data || []);
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            watch_history: history.map((item: any) => ({
              lesson_title: item.lesson_title || item.lesson?.title || item.lesson_title || 'Unknown Lesson',
              course_title: item.course_title || item.course?.title || item.course_title || 'Unknown Course',
              percentage_watched: item.percentage_watched || item.percentage || 0,
              is_completed: item.is_completed || false,
              last_watched_at: item.last_watched_at || item.watched_date || new Date().toISOString()
            }))
          };
        });
      }
    } catch (error) {
      // Silently fail - this is optional data
    }
  };

  const fetchStudentAchievements = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/achievements`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const achievements = Array.isArray(data) ? data : (data.achievements || data.data || []);
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            achievements: achievements
          };
        });
      }
    } catch (error) {
      // Silently fail - this is optional data
    }
  };

  const fetchStudentStreak = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/students/${studentId}/streak`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedStudent(prev => {
          if (!prev) return null;
          return {
            ...prev,
            learning_streak: {
              ...prev.learning_streak,
              current_streak_days: data.current_streak || data.current_streak_days || prev.learning_streak?.current_streak_days || 0,
              longest_streak_days: data.longest_streak || data.longest_streak_days || prev.learning_streak?.longest_streak_days || 0
            }
          };
        });
      }
    } catch (error) {
      // Silently fail - this is optional data
    }
  };

  const fetchCourseAnalytics = async (token: string, courseId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/courses/${courseId}/analytics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCourseAnalytics(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching course analytics:', response.status, errorData);
        setCourseAnalytics(null);
      }
    } catch (error) {
      console.error('Error fetching course analytics:', error);
      setCourseAnalytics(null);
    }
  };

  const fetchWeakModules = async (token: string, courseId?: string) => {
    try {
      const url = courseId
        ? `${API_BASE_URL}/teacher/insights/weak-modules?course_id=${courseId}`
        : `${API_BASE_URL}/teacher/insights/weak-modules`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const modules = Array.isArray(data) ? data : (data.weak_modules || data.modules || []);
        setWeakModules(modules);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching weak modules:', response.status, errorData);
        setWeakModules([]);
      }
    } catch (error) {
      console.error('Error fetching weak modules:', error);
      setWeakModules([]);
    }
  };

  const fetchRecommendations = async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/insights/recommendations`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const recs = Array.isArray(data) ? data : (data.recommendations || data.data || []);
        setRecommendations(recs);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching recommendations:', response.status, errorData);
        setRecommendations([]);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setRecommendations([]);
    }
  };

  const fetchEngagementTimeline = async (token: string, studentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/teacher/insights/students/${studentId}/engagement-timeline?days=30`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const events = Array.isArray(data) ? data : (data.timeline || data.events || data.data || []);
        setEngagementTimeline(events);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching engagement timeline:', response.status, errorData);
        setEngagementTimeline([]);
      }
    } catch (error) {
      console.error('Error fetching engagement timeline:', error);
      setEngagementTimeline([]);
    }
  };

  const fetchResourceCompletions = async (token: string) => {
    try {
      let response = await fetch(`${API_BASE_URL}/api/v1/courses/resources/completions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok && response.status === 404) {
        response = await fetch(`${API_BASE_URL}/courses/resources/completions`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (response.ok) {
        const data = await response.json();
        const completions = Array.isArray(data) 
          ? data 
          : (data.resource_completions || data.completions || data.data || []);
        setResourceCompletions(completions);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching resource completions:', response.status, errorData);
        setResourceCompletions([]);
      }
    } catch (error) {
      console.error('Error fetching resource completions:', error);
      setResourceCompletions([]);
    }
  };

  const fetchCourseResourceStats = async (token: string, courseId: string) => {
    try {
      let response = await fetch(`${API_BASE_URL}/courses/course/${courseId}/resource-completion-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok && response.status === 404) {
        response = await fetch(`${API_BASE_URL}/api/v1/courses/course/${courseId}/resource-completion-stats`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      if (response.ok) {
        const data = await response.json();
        const stats = data.data || data;
        setCourseResourceStats(stats);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error fetching course resource stats:', response.status, errorData);
        setCourseResourceStats(null);
      }
    } catch (error) {
      console.error('Error fetching course resource stats:', error);
      setCourseResourceStats(null);
    }
  };

  const handleStudentSelect = async (studentId: string) => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('authToken');
    if (!token) {
      setError('Authentication required. Please login again.');
      return;
    }

    setLoadingStudentDetails(true);
    setError(null);
    
    try {
      const studentData = await fetchStudentReport(token, studentId);
      
      if (!studentData) {
        setError('Unable to load student report. Please try again.');
        setLoadingStudentDetails(false);
        return;
      }

      // Fetch all in parallel, but ensure resource completions (student-specific) are included
      await Promise.allSettled([
        fetchStudentCourseProgress(token, studentId),
        fetchStudentAssessmentPerformances(token, studentId),
        fetchStudentVideoReport(token, studentId),
        fetchStudentActivityReport(token, studentId),
        fetchStudentSkillsReport(token, studentId),
        fetchEngagementTimeline(token, studentId),
        fetchStudentProgress(token, studentId),
        fetchStudentWatchHistory(token, studentId),
        fetchStudentAchievements(token, studentId),
        fetchStudentStreak(token, studentId),
        fetchStudentResourceCompletions(token, studentId),
        fetchStudentAssessmentSubmissions(token, studentId), // <-- New: Fetch assessment submissions
        fetchStudentCourseCompletions(token, studentId), // <-- New: Fetch course completions
      ]);
    } catch (error: any) {
      console.error('Error loading student details:', error);
      setError(error.message || 'Failed to load student details. Please try again.');
    } finally {
      setLoadingStudentDetails(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  useEffect(() => {
    if (selectedCourseId) {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken');
      if (token) {
        handleCourseSelect(selectedCourseId);
      }
    }
  }, [selectedCourseId, handleCourseSelect]);

  const filteredStudents = useMemo(() => {
    if (!searchQuery) return students;
    const query = searchQuery.toLowerCase();
    return students.filter(student =>
      student.name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query)
    );
  }, [students, searchQuery]);

  // Filter: Student's completed resources, for their dashboard
  const currentStudentResourceCompletions =
    (selectedStudent?.student_id && studentResourceCompletions.length > 0)
      ? studentResourceCompletions.filter(
          rc =>
            (rc.student_id === selectedStudent.student_id) ||
            rc.is_completed_by_current_student === true ||
            rc.completed_count > 0 // fallback, may be per-student if response does not provide student_id
        )
      : [];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 sm:h-16 sm:w-16 animate-spin text-blue-600" />
          <p className="mt-4 text-sm sm:text-base text-gray-600 dark:text-gray-400">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Enhanced Header */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-blue-500 to-indigo-600 flex items-center justify-center shadow-xl ring-4 ring-emerald-500/20 dark:ring-emerald-500/10">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Analytics & Reports
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
                  Comprehensive student tracking, course performance & insights
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Student Selector - Only show in Students tab */}
              {activeTab === "students" && students.length > 0 && (
                <>
                  {students.length > 5 && (
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-8 h-10 text-sm border-2 border-slate-200 dark:border-slate-700 rounded-lg focus:border-emerald-400 dark:focus:border-emerald-500"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                  <Select
                    value={selectedStudent?.student_id || ""}
                    onValueChange={(value) => {
                      if (value) {
                        handleStudentSelect(value);
                      } else {
                        setSelectedStudent(null);
                        setStudentResourceCompletions([]);
                        setStudentAssessmentSubmissions([]);
                        setStudentCourseCompletions([]);
                      }
                    }}
                  >
                    <SelectTrigger 
                      className="w-full sm:w-64 h-10 text-sm border-2 border-slate-200 dark:border-slate-700 rounded-lg focus:border-emerald-400 dark:focus:border-emerald-500 bg-white dark:bg-slate-800"
                    >
                      <SelectValue placeholder="Select student..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px] bg-white dark:bg-slate-800">
                      {filteredStudents.length === 0 ? (
                        <div className="px-2 py-6 text-center">
                          <p className="text-sm text-slate-500 dark:text-slate-400">No students found</p>
                        </div>
                      ) : (
                        filteredStudents.map((student) => (
                          <SelectItem 
                            key={student.student_id}
                            value={student.student_id}
                            className="cursor-pointer"
                          >
                            <div className="flex items-center gap-2 py-1">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center flex-shrink-0 text-white font-bold text-xs">
                                {student.name?.charAt(0)?.toUpperCase() || 'S'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                                  {student.name}
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                                  {student.email}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                                {student.progress?.lesson_completion_rate?.toFixed(0) || 0}%
                              </span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={fetchReportsData}
                disabled={loading}
                className="flex-shrink-0 border-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-400 transition-all"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400 px-4 sm:px-6 py-3 sm:py-4 rounded-xl flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2 sm:gap-3">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-5 flex-shrink-0" />
              <span className="text-sm sm:text-base font-medium">{error}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setError(null)} className="flex-shrink-0 hover:bg-yellow-100 dark:hover:bg-yellow-900/30">
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg transition-all"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="students"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg transition-all"
            >
              Students
            </TabsTrigger>
            <TabsTrigger 
              value="courses"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-lg transition-all"
            >
              Courses
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Recommendations */}
            {recommendations.length > 0 ? (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Recommendations</CardTitle>
                      <CardDescription className="mt-1">Action items to improve your courses</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                        rec.severity === 'HIGH'
                          ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                          : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {rec.severity === 'HIGH' ? (
                          <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center flex-shrink-0">
                            <TrendingDown className="w-5 h-5 text-white" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-yellow-500 flex items-center justify-center flex-shrink-0">
                            <AlertCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <p className="font-bold text-base text-slate-900 dark:text-white">{rec.type}</p>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                                rec.severity === 'HIGH'
                                  ? 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200'
                                  : 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              }`}
                            >
                              {rec.severity}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">{rec.message}</p>
                          <div className="bg-white dark:bg-slate-800 rounded-lg p-3 mt-3">
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              <span className="font-bold text-slate-900 dark:text-white">Action:</span> {rec.action}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl">
                <CardContent className="p-12 text-center">
                  <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">No recommendations available at this time</p>
                </CardContent>
              </Card>
            )}

            {/* Weak Modules */}
            {weakModules.length > 0 ? (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Modules Needing Attention</CardTitle>
                      <CardDescription className="mt-1">Modules with lower student performance</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {weakModules.map((module) => (
                      <div key={module.module_id} className="border-2 rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-base text-slate-900 dark:text-white mb-1">{module.module_title}</p>
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Pass Rate: {module.pass_rate?.toFixed(1)}%</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className={`text-2xl font-bold ${module.average_score >= 70 ? 'text-emerald-600' : 'text-red-600'}`}>
                              {module.average_score?.toFixed(1)}%
                            </p>
                            <p className="text-xs text-slate-500 font-medium">Average Score</p>
                          </div>
                        </div>
                        <div className="mt-3 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                          <div
                            className={`h-full transition-all duration-500 ${
                              module.average_score >= 70
                                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                                : 'bg-gradient-to-r from-red-500 to-red-600'
                            }`}
                            style={{ width: `${Math.min(module.average_score || 0, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl">
                <CardContent className="p-12 text-center">
                  <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">No modules need attention at this time</p>
                </CardContent>
              </Card>
            )}

            {/* Resource Completions Overview */}
            {resourceCompletions.length > 0 ? (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Resource Completions</CardTitle>
                      <CardDescription className="mt-1">Overall resource completion statistics</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {resourceCompletions.slice(0, 10).map((completion, idx) => (
                      <div key={completion.resource_id || idx} className="border-2 rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-base text-slate-900 dark:text-white mb-1">
                              {completion.resource_name || 'Unknown Resource'}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {completion.course_title || completion.course_id}
                              {completion.lesson_title && ` • ${completion.lesson_title}`}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-2xl font-bold text-indigo-600">
                              {completion.completion_rate?.toFixed(1) || 0}%
                            </p>
                            <p className="text-xs text-slate-500 font-medium">
                              {completion.completed_count || 0}/{completion.total_students || 0} students
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                            style={{ width: `${Math.min(completion.completion_rate || 0, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    {resourceCompletions.length > 10 && (
                      <p className="text-sm text-slate-500 text-center pt-2">
                        Showing top 10 of {resourceCompletions.length} resources
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6 mt-6">
            {students.length === 0 ? (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    No students yet
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
                    Students will appear here once they enroll in your courses.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Student Detail Report */}
                {selectedStudent ? (
                  <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-50/50 via-blue-50/50 to-indigo-50/50 dark:from-emerald-900/20 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                            {selectedStudent.name?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <CardTitle className="text-2xl font-bold mb-1">{selectedStudent.name}&apos;s Dashboard</CardTitle>
                            <CardDescription className="text-base">Email: {selectedStudent.email}</CardDescription>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { 
                      setSelectedStudent(null); 
                      setStudentResourceCompletions([]);
                      setStudentAssessmentSubmissions([]);
                      setStudentCourseCompletions([]);
                    }}
                          className="flex-shrink-0 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {loadingStudentDetails ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                        </div>
                      ) : (
                        <>
                          {/* Overall Statistics */}
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-orange-200 dark:border-orange-800 shadow-md">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                                  <Flame className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Current Streak</p>
                                  {selectedStudent.learning_streak?.longest_streak_days && selectedStudent.learning_streak.longest_streak_days > 0 && (
                                    <p className="text-xs text-slate-500">Longest: {selectedStudent.learning_streak.longest_streak_days} days</p>
                                  )}
                                </div>
                              </div>
                              <p className="text-3xl font-bold text-orange-600">
                                {selectedStudent.learning_streak?.current_streak_days || 0} days
                              </p>
                            </div>
                            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-blue-200 dark:border-blue-800 shadow-md">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                                  <Video className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Total Watch Time</p>
                              </div>
                              <p className="text-3xl font-bold text-blue-600">
                                {Math.round((selectedStudent.learning_streak?.total_watch_time_minutes || selectedStudent.progress_stats?.total_watch_time || 0) / 60)}h
                              </p>
                            </div>
                            {selectedStudent.progress_stats ? (
                              <>
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-emerald-200 dark:border-emerald-800 shadow-md">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                                      <Play className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Videos Completed</p>
                                  </div>
                                  <p className="text-3xl font-bold text-emerald-600">
                                    {selectedStudent.progress_stats.completed_videos || 0}/{selectedStudent.progress_stats.total_videos || 0}
                                  </p>
                                </div>
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-purple-200 dark:border-purple-800 shadow-md">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                      <TrendingUp className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Avg Progress</p>
                                  </div>
                                  <p className="text-3xl font-bold text-purple-600">
                                    {selectedStudent.progress_stats.average_percentage?.toFixed(1) || 0}%
                                  </p>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700 shadow-md">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                                      <BookOpen className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Courses Enrolled</p>
                                  </div>
                                  <p className="text-3xl font-bold text-slate-600">
                                    {selectedStudent.enrollments?.length || 0}
                                  </p>
                                </div>
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700 shadow-md">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                                      <Activity className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Status</p>
                                  </div>
                                  <p className="text-lg font-bold text-slate-600">
                                    {selectedStudent.enrollments && selectedStudent.enrollments.length > 0 ? 'Active' : 'No Enrollments'}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Course Progress */}
                          {selectedStudent.enrollments && selectedStudent.enrollments.length > 0 ? (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <BookOpen className="w-6 h-6 text-emerald-600" />
                                Course Progress
                              </h3>
                              <div className="space-y-4">
                                {selectedStudent.enrollments.map((enrollment, idx) => (
                                  <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                      <div className="flex-1">
                                        <p className="font-bold text-lg text-slate-900 dark:text-white mb-1">{enrollment.course_title}</p>
                                        <p className="text-xs text-slate-500">Status: <span className="font-semibold capitalize">{enrollment.status}</span></p>
                                      </div>
                                      <span className={`px-4 py-2 rounded-lg text-sm font-bold ${
                                        enrollment.progress.lesson_completion_rate >= 90
                                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                          : enrollment.progress.lesson_completion_rate >= 50
                                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                            : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                      }`}>
                                        {enrollment.progress.lesson_completion_rate?.toFixed(1)}%
                                      </span>
                                    </div>
                                    <div className="mb-4">
                                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full transition-all duration-500 ${
                                            enrollment.progress.lesson_completion_rate >= 90
                                              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                                              : enrollment.progress.lesson_completion_rate >= 50
                                                ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                                                : 'bg-gradient-to-r from-slate-400 to-slate-500'
                                          }`}
                                          style={{ width: `${enrollment.progress.lesson_completion_rate || 0}%` }}
                                        />
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Lessons</p>
                                        <p className="text-base font-bold text-blue-600 dark:text-blue-400">
                                          {enrollment.progress.lessons_completed}/{enrollment.progress.lessons_total}
                                        </p>
                                      </div>
                                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Videos</p>
                                        <p className="text-base font-bold text-purple-600 dark:text-purple-400">
                                          {enrollment.progress.videos_completed || 0}
                                        </p>
                                      </div>
                                      <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-lg p-3 border border-emerald-200 dark:border-emerald-800">
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Assessments</p>
                                        <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                                          {enrollment.progress.assessments_passed}/{enrollment.progress.assessments_total}
                                        </p>
                                      </div>
                                      <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg p-3 border border-orange-200 dark:border-orange-800">
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Avg Score</p>
                                        <p className="text-base font-bold text-orange-600 dark:text-orange-400">
                                          {enrollment.progress.average_assessment_score?.toFixed(1) || 0}%
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border-2 border-slate-200 dark:border-slate-700 text-center">
                              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                              <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Course Enrollments</p>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                This student hasn&apos;t enrolled in any courses yet.
                              </p>
                            </div>
                          )}

                          {/* Resource Completions for this student */}
                          {currentStudentResourceCompletions && currentStudentResourceCompletions.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                Resources Completed
                              </h3>
                              <div className="space-y-3 max-h-80 overflow-y-auto">
                                {currentStudentResourceCompletions.map((rc, idx) => (
                                  <div key={rc.resource_id || idx} className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-emerald-200 dark:border-emerald-800 shadow">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                      <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                                          {rc.resource_name || 'Unknown Resource'}
                                        </p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400">
                                          {rc.course_title || rc.course_id}
                                          {rc.lesson_title && ` • ${rc.lesson_title}`}
                                        </p>
                                      </div>
                                      <div className="flex flex-col items-end flex-shrink-0">
                                        <span className="px-2 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 rounded text-xs font-bold">
                                          Completed
                                        </span>
                                        {rc.last_completed_at && (
                                          <span className="text-xs text-slate-500">{new Date(rc.last_completed_at).toLocaleDateString()}</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Watch History */}
                          {selectedStudent.watch_history && selectedStudent.watch_history.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <History className="w-6 h-6 text-indigo-600" />
                                Recent Watch History
                              </h3>
                              <div className="space-y-3 max-h-64 overflow-y-auto">
                                {selectedStudent.watch_history.map((item, idx) => (
                                  <div key={idx} className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-slate-200 dark:border-slate-700">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                      <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm text-slate-900 dark:text-white mb-1">{item.lesson_title}</p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400">{item.course_title}</p>
                                      </div>
                                      <div className="text-right flex-shrink-0">
                                        {item.is_completed ? (
                                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 rounded text-xs font-bold">
                                            Completed
                                          </span>
                                        ) : (
                                          <span className="px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded text-xs font-bold">
                                            {item.percentage_watched?.toFixed(0) || 0}%
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                      <span>Watched: {new Date(item.last_watched_at).toLocaleDateString()}</span>
                                      <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
                                          style={{ width: `${Math.min(item.percentage_watched || 0, 100)}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Achievements */}
                          {selectedStudent.achievements && selectedStudent.achievements.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <Award className="w-6 h-6 text-yellow-600" />
                                Achievements
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {selectedStudent.achievements.map((achievement, idx) => (
                                  <div key={achievement.id || idx} className="bg-white dark:bg-slate-800 rounded-xl p-4 border-2 border-yellow-200 dark:border-yellow-800 shadow-md">
                                    <div className="flex items-start gap-3">
                                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                                        <Trophy className="w-6 h-6 text-white" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm text-slate-900 dark:text-white mb-1">{achievement.title}</p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">{achievement.description}</p>
                                        <p className="text-xs text-slate-500">
                                          Earned: {new Date(achievement.earned_at).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Assessment Submissions */}
                          {studentAssessmentSubmissions.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <FileText className="w-6 h-6 text-indigo-600" />
                                Assessment Submissions
                              </h3>
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {studentAssessmentSubmissions.map((submission) => (
                                  <div key={submission.submission_id} className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-indigo-200 dark:border-indigo-800 shadow">
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                      <div className="flex-1 min-w-0">
                                        <p className="font-bold text-base text-slate-900 dark:text-white mb-1">
                                          {submission.assessment_title}
                                        </p>
                                        {submission.course_title && (
                                          <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                                            Course: {submission.course_title}
                                          </p>
                                        )}
                                        <div className="flex flex-wrap gap-2 mt-2">
                                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            submission.status === 'graded' || submission.status === 'completed'
                                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                              : submission.status === 'submitted'
                                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                          }`}>
                                            {submission.status}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="text-right flex-shrink-0">
                                        <p className="text-2xl font-bold text-indigo-600">
                                          {submission.total_score || submission.mcq_score || 0}/{submission.mcq_total || 0}
                                        </p>
                                        <p className="text-xs text-slate-500 font-medium">
                                          {submission.mcq_score && submission.mcq_total 
                                            ? `${((submission.mcq_score / submission.mcq_total) * 100).toFixed(1)}%`
                                            : 'N/A'}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs">
                                      {submission.listening_score !== undefined && (
                                        <div>
                                          <p className="text-slate-600 dark:text-slate-400">Listening</p>
                                          <p className="font-bold text-slate-900 dark:text-white">
                                            {submission.listening_score}/{submission.listening_total || 0}
                                          </p>
                                        </div>
                                      )}
                                      {submission.reading_score !== undefined && (
                                        <div>
                                          <p className="text-slate-600 dark:text-slate-400">Reading</p>
                                          <p className="font-bold text-slate-900 dark:text-white">
                                            {submission.reading_score}/{submission.reading_total || 0}
                                          </p>
                                        </div>
                                      )}
                                      {submission.writing_score !== undefined && (
                                        <div>
                                          <p className="text-slate-600 dark:text-slate-400">Writing</p>
                                          <p className="font-bold text-slate-900 dark:text-white">
                                            {submission.writing_score || 0}
                                          </p>
                                        </div>
                                      )}
                                      <div>
                                        <p className="text-slate-600 dark:text-slate-400">Submitted</p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                          {new Date(submission.submitted_at).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                    {submission.feedback && (
                                      <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-900/50 rounded text-xs">
                                        <p className="font-semibold text-slate-700 dark:text-slate-300">Feedback:</p>
                                        <p className="text-slate-600 dark:text-slate-400">{submission.feedback}</p>
                                      </div>
                                    )}
                                    <div className="mt-3 flex justify-end">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => router.push(`/teacher/dashboard/studentSubmission/${submission.submission_id}`)}
                                        className="text-xs"
                                      >
                                        <FileText className="w-3 h-3 mr-1" />
                                        View Details
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Course Completions */}
                          {studentCourseCompletions.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                                Course Completions
                              </h3>
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {studentCourseCompletions.map((completion) => (
                                  <div key={completion.course_id} className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-emerald-200 dark:border-emerald-800 shadow">
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                      <div className="flex-1 min-w-0">
                                        <p className="font-bold text-base text-slate-900 dark:text-white mb-1">
                                          {completion.course_title}
                                        </p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            completion.completion_status === 'completed'
                                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                              : completion.completion_percentage >= 50
                                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                          }`}>
                                            {completion.completion_status}
                                          </span>
                                        </div>
                                      </div>
                                      <div className="text-right flex-shrink-0">
                                        <p className="text-2xl font-bold text-emerald-600">
                                          {completion.completion_percentage.toFixed(1)}%
                                        </p>
                                        <p className="text-xs text-slate-500 font-medium">Completion</p>
                                      </div>
                                    </div>
                                    <div className="mb-3">
                                      <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full transition-all duration-500 ${
                                            completion.completion_percentage >= 90
                                              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                                              : completion.completion_percentage >= 50
                                              ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                                              : 'bg-gradient-to-r from-slate-400 to-slate-500'
                                          }`}
                                          style={{ width: `${Math.min(completion.completion_percentage, 100)}%` }}
                                        />
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                      <div>
                                        <p className="text-slate-600 dark:text-slate-400">Lessons</p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                          {completion.lessons_completed}/{completion.lessons_total}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-slate-600 dark:text-slate-400">Videos</p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                          {completion.videos_completed}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-slate-600 dark:text-slate-400">Assessments</p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                          {completion.assessments_completed}/{completion.assessments_total}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-slate-600 dark:text-slate-400">
                                          {completion.completed_at ? 'Completed' : 'Enrolled'}
                                        </p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                          {completion.completed_at 
                                            ? new Date(completion.completed_at).toLocaleDateString()
                                            : new Date(completion.enrolled_at).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Engagement Timeline */}
                          {engagementTimeline.length > 0 && (
                            <div>
                              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                <Activity className="w-6 h-6 text-blue-600" />
                                Recent Activity (Last 30 Days)
                              </h3>
                              <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                                {engagementTimeline.slice(0, 10).map((event, idx) => (
                                  <div key={idx} className="bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-slate-200 dark:border-slate-700">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                      <p className="font-bold text-sm capitalize text-slate-900 dark:text-white">{event.type.replace(/_/g, ' ')}</p>
                                      <p className="text-xs text-slate-500 font-medium flex-shrink-0">
                                        {new Date(event.timestamp).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">{event.details}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                    <CardContent className="flex flex-col items-center justify-center py-20 px-6">
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center mb-6 shadow-lg">
                        <Users className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                        Please Select a Student
                      </h3>
                      <p className="text-base text-slate-600 dark:text-slate-400 text-center max-w-md mb-6">
                        Choose a student from the dropdown above to view their comprehensive dashboard, progress statistics, course enrollments, and learning analytics.
                      </p>
                      <div className="flex flex-wrap gap-3 justify-center">
                        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Progress Analytics</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          <Video className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Watch History</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                          <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                          <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Achievements</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                          <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                          <span className="text-sm font-medium text-orange-700 dark:text-orange-300">Engagement</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-6 mt-6">
            {/* Course Selector */}
            {courses.length > 0 && (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Select a Course</CardTitle>
                      <CardDescription className="mt-1">Choose a course to view detailed analytics</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.map((course) => (
                      <button
                        key={course.course_id}
                        onClick={() => setSelectedCourseId(course.course_id)}
                        className={`p-5 rounded-xl border-2 transition-all text-left hover:shadow-lg ${
                          selectedCourseId === course.course_id
                            ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-900/30 dark:to-blue-900/30 ring-2 ring-emerald-200 dark:ring-emerald-800'
                            : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 bg-white dark:bg-slate-800'
                        }`}
                      >
                        <p className="font-bold text-base line-clamp-2 text-slate-900 dark:text-white mb-2">{course.course_title}</p>
                        <p className="text-xs text-slate-500 font-mono">{course.course_id}</p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {courseAnalytics ? (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">{courseAnalytics.course_title} Analytics</CardTitle>
                      <CardDescription className="mt-1">Comprehensive course performance metrics</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border-2 border-blue-200 dark:border-blue-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <Users className="w-6 h-6 text-blue-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Total Enrollments</p>
                      </div>
                      <p className="text-3xl font-bold text-blue-600">
                        {courseAnalytics.analytics.enrollments.total || 0}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-5 border-2 border-emerald-200 dark:border-emerald-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <TrendingUp className="w-6 h-6 text-emerald-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Completion Rate</p>
                      </div>
                      <p className="text-3xl font-bold text-emerald-600">
                        {courseAnalytics.analytics.enrollments.completion_rate?.toFixed(1) || 0}%
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5 border-2 border-purple-200 dark:border-purple-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <Target className="w-6 h-6 text-purple-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Avg Assessment Score</p>
                      </div>
                      <p className="text-3xl font-bold text-purple-600">
                        {courseAnalytics.analytics.performance.average_assessment_score?.toFixed(1) || 0}%
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-base text-slate-900 dark:text-white">Pass Rate</p>
                      <p className="text-lg font-bold text-emerald-600">
                        {courseAnalytics.analytics.performance.assessment_pass_rate?.toFixed(1) || 0}%
                      </p>
                    </div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500"
                        style={{ width: `${courseAnalytics.analytics.performance.assessment_pass_rate || 0}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl">
                <CardContent className="p-12 text-center">
                  <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                    {courses.length === 0 ? 'No courses available' : 'Select a course to view analytics'}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {courses.length === 0 ? 'Create or assign courses to see analytics here' : 'Choose a course from the list above'}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Weak Modules for Selected Course */}
            {weakModules.length > 0 && courseAnalytics && (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Areas Needing Support</CardTitle>
                      <CardDescription className="mt-1">Modules requiring additional attention</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {weakModules.map((module) => (
                      <div key={module.module_id} className="border-2 rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between gap-4 mb-3">
                          <p className="font-bold text-base text-slate-900 dark:text-white flex-1">{module.module_title}</p>
                          <p className="text-xl font-bold text-red-600 flex-shrink-0">{module.average_score?.toFixed(1)}%</p>
                        </div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-3">Pass Rate: {module.pass_rate?.toFixed(1)}%</p>
                        <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                          <div
                            className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500"
                            style={{ width: `${Math.min(module.average_score || 0, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Course Resource Completion Stats */}
            {courseResourceStats && (
              <Card className="border-0 shadow-xl bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-bold">Resource Completion Statistics</CardTitle>
                      <CardDescription className="mt-1">Detailed resource completion metrics for {courseResourceStats.course_title}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Summary Stats */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border-2 border-blue-200 dark:border-blue-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <FileText className="w-6 h-6 text-blue-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Total Resources</p>
                      </div>
                      <p className="text-3xl font-bold text-blue-600">
                        {courseResourceStats.total_resources || 0}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-5 border-2 border-emerald-200 dark:border-emerald-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Completed</p>
                      </div>
                      <p className="text-3xl font-bold text-emerald-600">
                        {courseResourceStats.completed_resources || 0}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5 border-2 border-purple-200 dark:border-purple-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <TrendingUp className="w-6 h-6 text-purple-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Completion Rate</p>
                      </div>
                      <p className="text-3xl font-bold text-purple-600">
                        {courseResourceStats.completion_rate?.toFixed(1) || 0}%
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-5 border-2 border-orange-200 dark:border-orange-800 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <Users className="w-6 h-6 text-orange-600" />
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Students Completed</p>
                      </div>
                      <p className="text-3xl font-bold text-orange-600">
                        {courseResourceStats.unique_students_completed || 0}
                      </p>
                    </div>
                  </div>

                  {/* Overall Completion Progress */}
                  <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-base text-slate-900 dark:text-white">Overall Resource Completion</p>
                      <p className="text-lg font-bold text-emerald-600">
                        {courseResourceStats.completion_rate?.toFixed(1) || 0}%
                      </p>
                    </div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                        style={{ width: `${Math.min(courseResourceStats.completion_rate || 0, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {courseResourceStats.completed_resources || 0} of {courseResourceStats.total_resources || 0} resources completed
                    </p>
                  </div>

                  {/* Individual Resource Stats */}
                  {courseResourceStats.resources && courseResourceStats.resources.length > 0 && (
                    <div>
                      <h4 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Resource Breakdown</h4>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {courseResourceStats.resources.map((resource, idx) => (
                          <div key={resource.resource_id || idx} className="border-2 rounded-xl p-4 bg-white dark:bg-slate-800 hover:shadow-md transition-all">
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                                  {resource.resource_name || 'Unknown Resource'}
                                </p>
                                {resource.lesson_title && (
                                  <p className="text-xs text-slate-600 dark:text-slate-400">
                                    Lesson: {resource.lesson_title}
                                  </p>
                                )}
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-xl font-bold text-indigo-600">
                                  {resource.completion_rate?.toFixed(1) || 0}%
                                </p>
                                <p className="text-xs text-slate-500 font-medium">
                                  {resource.completed_count || 0} completions
                                </p>
                              </div>
                            </div>
                            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                                style={{ width: `${Math.min(resource.completion_rate || 0, 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
