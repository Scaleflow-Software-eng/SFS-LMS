"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  ArrowLeft, 
  FileText, 
  User, 
  Calendar, 
  Award, 
  BookOpen,
  Search,
  Loader2,
  TrendingUp,
  Clock,
  CheckCircle2,
  X,
  AlertCircle,
  GraduationCap,
  MessageSquare
} from "lucide-react";

// Interfaces
interface Answer {
  questionId: string | number;
  answer: string | number;
  isCorrect?: boolean;
  marks?: number;
  type?: string;
}

interface Question {
  id: string | number;
  type: string;
  question_text?: string;
  prompt?: string;
  options?: string[];
  correct_answer?: string | number;
  marks?: number;
}

interface Submission {
  id: string;
  submission_id?: string;
  student_id?: string;
  student_name?: string;
  student_email?: string;
  assessment_title: string;
  submitted_at: string;
  answers: Answer[];
  total_score?: number | null;
  mcq_score?: number;
  mcq_total?: number;
  assessment_id?: string | number;
  course_id?: string;
  course_title?: string;
  status?: string;
  graded_at?: string | null;
  feedback?: string;
}

interface AssessmentDetail {
  id: string;
  title: string;
  questions: Question[];
  passingScore?: number;
}

/** Get canonical student id from enrollment (same as courseResourceStat / enrolledstudents). */
function getEnrollmentStudentId(enr: any): string | null {
  if (!enr) return null;
  const u = enr.user;
  if (typeof u === "string") return String(u);
  if (u && typeof u === "object" && (u.id ?? u._id ?? u.uuid)) return String(u.id ?? u._id ?? u.uuid);
  const uid = enr.user_id ?? enr.student_id ?? enr.profiles?.id ?? enr.profile?.id ?? enr.enrollee_id;
  return uid != null ? String(uid) : null;
}

/** Build display name from enrollment profile (first_name + last_name). */
function getStudentNameFromEnrollment(enr: any): string | null {
  const profile = enr?.profiles ?? enr?.profile ?? enr;
  if (!profile) return null;
  const first = (profile.first_name ?? profile.firstName ?? "").toString().trim() || "Unknown";
  const last = (profile.last_name ?? profile.lastName ?? "").toString().trim();
  return [first, last].filter(Boolean).join(" ").trim() || null;
}

// Main component
export default function StudentSubmissionPage() {
  const params = useSearchParams();
  const router = useRouter();

  // Parse selected submissionId and assessmentId from URL (when viewing details)
  const submissionId = params.get("submissionId");
  const assessmentIdQuery = params.get("assessmentId");
  
  const [loading, setLoading] = useState(true);

  // For list of all student submissions for this assessment
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // For loading details of a selected student's submission
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [grading, setGrading] = useState<{ [answerId: string]: boolean }>({});
  const [feedback, setFeedback] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Api endpoint
  const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  // Fetch all submissions for teacher's courses on first load
  useEffect(() => {
    async function fetchSubmissionsList() {
      setLoading(true);
      setError(null);

      try {
        // Get authentication token
        const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
        if (!token) {
          setError("Authentication required. Please login again.");
          setLoading(false);
          return;
        }

        // Step 1: Fetch teacher's courses
        const coursesRes = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
          cache: "no-store",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!coursesRes.ok) {
          const errorData = await coursesRes.json().catch(() => ({}));
          throw new Error(errorData.detail || errorData.message || "Failed to fetch teacher courses");
        }

        const coursesData = await coursesRes.json();
        // Handle different response formats
        const coursesList = Array.isArray(coursesData)
          ? coursesData
          : coursesData.courses || coursesData.data || [];

        if (!coursesList || coursesList.length === 0) {
          setSubmissions([]);
          setLoading(false);
          return;
        }

        // Step 2: Fetch submissions and enrollments per course (parallel)
        const optionalAssessmentId = params.get("assessmentId");
        const headers = {
          accept: "application/json",
          Authorization: `Bearer ${token}`,
        };

        const courseDataPromises = coursesList.map(async (course: any) => {
          const courseId = course.id;
          if (!courseId) return { submissions: [], enrollments: [], courseId: null as string | null, course };

          try {
            let url = `${API_BASE_URL}/assessments/course/${courseId}/submissions`;
            if (optionalAssessmentId) url += `?assessmentId=${optionalAssessmentId}`;

            const [subRes, enrollRes] = await Promise.all([
              fetch(url, { cache: "no-store", headers }),
              fetch(`${API_BASE_URL}/teacher/course/${courseId}/enrollments`, { cache: "no-store", headers }),
            ]);

            let rawSubmissions: any[] = [];
            if (subRes.ok) {
              const data = await subRes.json();
              if (data.assessments && Array.isArray(data.assessments)) {
                data.assessments.forEach((assessment: any) => {
                  if (assessment.submissions && Array.isArray(assessment.submissions)) {
                    assessment.submissions.forEach((sub: any) => {
                      rawSubmissions.push({ ...sub, _assessment: assessment });
                    });
                  }
                });
              } else if (Array.isArray(data)) {
                rawSubmissions = data;
              } else if (data.submissions && Array.isArray(data.submissions)) {
                rawSubmissions = data.submissions;
              } else if (data.data && Array.isArray(data.data)) {
                rawSubmissions = data.data;
              }
            }

            let enrollments: any[] = [];
            if (enrollRes.ok) {
              const enrollData = await enrollRes.json();
              const raw = enrollData.enrollments ?? enrollData.data ?? enrollData;
              enrollments = Array.isArray(raw) ? raw : [];
            }

            return { submissions: rawSubmissions, enrollments, courseId, course };
          } catch (_err) {
            return { submissions: [], enrollments: [], courseId, course };
          }
        });

        const allCourseData = await Promise.all(courseDataPromises);

        // Build student name map from enrollments (by course:studentId and by email)
        const nameByCourseAndStudent: Record<string, string> = {};
        const nameByEmail: Record<string, string> = {};
        allCourseData.forEach(({ courseId, enrollments: enrolls }) => {
          if (!courseId) return;
          enrolls.forEach((enr: any) => {
            const name = getStudentNameFromEnrollment(enr);
            if (!name) return;
            const profile = enr.profiles ?? enr.profile ?? enr;
            const email = (profile?.email ?? profile?.email_address ?? "").toString().trim().toLowerCase();
            if (email) nameByEmail[email] = name;
            const uid = getEnrollmentStudentId(enr);
            if (uid) nameByCourseAndStudent[`${courseId}:${uid}`] = name;
            const profileId = profile?.id != null ? String(profile.id) : null;
            const studentId = enr.student_id != null ? String(enr.student_id) : null;
            const userId = enr.user_id != null ? String(enr.user_id) : null;
            if (profileId) nameByCourseAndStudent[`${courseId}:${profileId}`] = name;
            if (studentId) nameByCourseAndStudent[`${courseId}:${studentId}`] = name;
            if (userId) nameByCourseAndStudent[`${courseId}:${userId}`] = name;
          });
        });

        // Flatten submissions and resolve student names from enrollment map
        const allSubmissions: Submission[] = [];
        allCourseData.forEach(({ submissions: rawSubs, courseId, course }) => {
          if (!courseId) return;
          rawSubs.forEach((item: any) => {
            const sub = item._assessment ? { ...item, _assessment: undefined } : item;
            const assessment = item._assessment || {};
            const studentId = sub.student_id != null ? String(sub.student_id) : null;
            const studentEmail = (sub.student_email ?? "").toString().trim().toLowerCase();
            const resolvedName =
              (studentId && nameByCourseAndStudent[`${courseId}:${studentId}`]) ||
              (studentEmail && nameByEmail[studentEmail]) ||
              sub.student_name ||
              sub.student_email ||
              "Unknown Student";
            const mappedSubmission: Submission = {
              id: sub.submission_id || sub.id,
              submission_id: sub.submission_id,
              student_id: sub.student_id,
              student_name: resolvedName,
              student_email: sub.student_email,
              assessment_title: assessment.assessment_title || assessment.title || "Untitled Assessment",
              assessment_id: assessment.assessment_id || assessment.id,
              submitted_at: sub.submitted_at,
              total_score: sub.total_score !== undefined ? sub.total_score : sub.mcq_score !== undefined ? sub.mcq_score : null,
              mcq_score: sub.mcq_score,
              mcq_total: sub.mcq_total,
              status: sub.status,
              graded_at: sub.graded_at,
              answers: sub.answers || [],
              course_id: courseId,
              course_title: course.title || course.name || "Untitled Course",
              feedback: sub.feedback,
            };
            allSubmissions.push(mappedSubmission);
          });
        });

        setSubmissions(allSubmissions);
      } catch (err: any) {
        setError(err.message || "Failed to load submissions");
      }
      setLoading(false);
    }

    if (!submissionId) {
      fetchSubmissionsList();
    }
  }, [API_BASE_URL, submissionId, params]);

  // Fetch single submission details when submissionId is present
  useEffect(() => {
    async function fetchSubmissionDetail() {
      if (!submissionId) {
        setSubmission(null);
        setAssessment(null);
        setGrading({});
        setFeedback("");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
        if (!token) {
          throw new Error("Authentication required. Please login again.");
        }

        // 1. Fetch submission directly using submissionId from URL
        const submissionRes = await fetch(
          `${API_BASE_URL}/assessments/submission/${submissionId}`,
          {
            cache: "no-store",
            headers: {
              accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!submissionRes.ok) {
          const errorData = await submissionRes.json().catch(() => ({}));
          throw new Error(errorData.detail || errorData.message || "Failed to fetch submission");
        }

        const submissionData = await submissionRes.json();

        if (!submissionData) {
          throw new Error("Submission not found");
        }

        // Transform submission data if it has nested structure
        const transformedSubmission =
          submissionData.listening ||
          submissionData.reading ||
          submissionData.mcq ||
          submissionData.writing
            ? transformSubmissionData(submissionData)
            : submissionData;

        // 2. Fetch the associated assessment
        const assessmentId = assessmentIdQuery || submissionData.assessment_id;
        if (!assessmentId) {
          throw new Error("Assessment ID not found in submission data or query params");
        }

        const assessmentRes = await fetch(
          `${API_BASE_URL}/assessments/${assessmentId}/details`,
          {
            cache: "no-store",
            headers: {
              accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!assessmentRes.ok) {
          const errorData = await assessmentRes.json().catch(() => ({}));
          throw new Error(errorData.detail || errorData.message || "Failed to fetch assessment");
        }

        const assessmentData = await assessmentRes.json();

        const transformedAssessment = {
          id: assessmentData.id,
          title: assessmentData.title,
          questions: assessmentData.questions || [],
          passingScore: assessmentData.passing_score || assessmentData.passingScore,
        };

        setSubmission(transformedSubmission);
        setAssessment(transformedAssessment);

        // Set initial grading for subjective (writing/speaking) answers if already done
        const initialGrading: { [answerId: string]: boolean } = {};
        if (transformedSubmission.answers && Array.isArray(transformedSubmission.answers)) {
          for (const ans of transformedSubmission.answers) {
            if (ans.type === "writing" || ans.type === "speaking") {
              if (typeof ans.isCorrect === "boolean") initialGrading[`${ans.questionId}`] = ans.isCorrect;
            }
          }
        }
        setGrading(initialGrading);

        // Set any saved feedback if available
        if (transformedSubmission.feedback) {
          setFeedback(transformedSubmission.feedback);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load submission");
      }
      setLoading(false);
    }

    if (submissionId) {
      fetchSubmissionDetail();
    }
  }, [submissionId, assessmentIdQuery, API_BASE_URL]);

  const transformSubmissionData = (data: any): Submission => {
    const answers: Answer[] = [];

    // Process Listening section
    if (data.listening && data.listening.student_answers && Array.isArray(data.listening.student_answers)) {
      data.listening.student_answers.forEach((answerSet: any) => {
        if (answerSet.answers && Array.isArray(answerSet.answers)) {
          answerSet.answers.forEach((ans: any) => {
            answers.push({
              questionId: ans.mcq_id,
              answer: ans.selected_option,
              type: "listening",
            });
          });
        }
      });
    }

    // Process Reading section
    if (data.reading && data.reading.student_answers && Array.isArray(data.reading.student_answers)) {
      data.reading.student_answers.forEach((answerSet: any) => {
        if (answerSet.answers && Array.isArray(answerSet.answers)) {
          answerSet.answers.forEach((ans: any) => {
            answers.push({
              questionId: ans.mcq_id,
              answer: ans.selected_option,
              type: "reading",
            });
          });
        }
      });
    }

    // Process MCQ section
    if (data.mcq && data.mcq.student_answers && Array.isArray(data.mcq.student_answers)) {
      data.mcq.student_answers.forEach((answerSet: any) => {
        if (answerSet.answers && Array.isArray(answerSet.answers)) {
          answerSet.answers.forEach((ans: any) => {
            answers.push({
              questionId: ans.mcq_id,
              answer: ans.selected_option,
              type: "mcq",
            });
          });
        }
      });
    }

    // Process Writing section
    if (data.writing && data.writing.student_answers && Array.isArray(data.writing.student_answers)) {
      data.writing.student_answers.forEach((answerSet: any) => {
        if (answerSet.answers && Array.isArray(answerSet.answers)) {
          answerSet.answers.forEach((ans: any) => {
            answers.push({
              questionId: ans.question_id || ans.id,
              answer: ans.answer || ans.student_answer || "",
              type: "writing",
            });
          });
        }
      });
    }

    // Calculate total score
    const totalScore =
      (data.listening?.score || 0) +
      (data.reading?.score || 0) +
      (data.mcq?.score || 0) +
      (data.writing?.score || 0);

    return {
      id: data.submission_id,
      submission_id: data.submission_id,
      student_id: data.student_id,
      student_name: data.student_name || data.student_email || "Unknown Student",
      student_email: data.student_email,
      assessment_title: data.assessment_title,
      submitted_at: data.submitted_at,
      answers: answers,
      total_score: totalScore,
      mcq_score: data.mcq?.score,
      mcq_total: data.mcq?.total,
      assessment_id: data.assessment_id,
      status: data.status,
      graded_at: data.graded_at,
    };
  };

  const getQuestion = (questionId: string | number) =>
    assessment?.questions?.find((q) => q.id == questionId);

  const handleSaveGrading = async () => {
    if (!submission) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const answersArray = Array.isArray(submission.answers) ? submission.answers : [];
      const updatedAnswers = answersArray.map((ans) => {
        if (ans.type === "writing" || ans.type === "speaking") {
          return {
            ...ans,
            isCorrect: grading[`${ans.questionId}`],
          };
        }
        return ans;
      });

      const student_id = submission.student_id;
      const body = {
        student_id: student_id,
        answers: updatedAnswers,
        feedback: feedback,
      };
      const res = await fetch(
        `${API_BASE_URL}/submissions/${submission.id}/grade`,
        {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || errData.message || "Failed to save grading");
      }
      setSuccess("Grading saved successfully.");
      setTimeout(() => setSuccess(null), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to save grading");
    }
    setSaving(false);
  };

  // Loading UI
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full shadow-xl border-0">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {submissionId ? "Loading Submission Details" : "Loading Submissions"}
            </h3>
            <p className="text-sm text-gray-500">
              {submissionId ? "Fetching assessment details..." : "Gathering all student submissions..."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error UI
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full shadow-xl border-0">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Data</h3>
            <p className="text-sm text-red-600 mb-6">{error}</p>
            <Button
              onClick={() => {
                if (submissionId) {
                  router.replace(window.location.pathname);
                } else {
                  window.location.reload();
                }
              }}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {submissionId ? "Back to Submissions" : "Retry"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filter submissions based on search query
  const filteredSubmissions = submissions.filter((s) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const studentName = (s.student_name || s.student_email || "").toLowerCase();
    const assessmentTitle = (s.assessment_title || "").toLowerCase();
    const courseTitle = (s.course_title || "").toLowerCase();
    return studentName.includes(query) || assessmentTitle.includes(query) || courseTitle.includes(query);
  });

  // Only make the table horizontally scrollable, keep parent stable/solid
  if (!submissionId) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto py-1 px-4 sm:px-1 lg:px-2">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by student name, assessment, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/80 backdrop-blur-sm border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
              />
            </div>
              <Badge variant="outline" className="bg-white/80 backdrop-blur-sm border-indigo-200 text-indigo-700 px-4 py-2 text-sm font-semibold">
                <FileText className="w-4 h-4 mr-2" />
                {submissions.length} {submissions.length === 1 ? "Submission" : "Submissions"}
              </Badge>
            </div>
          </div>

          {/* Submissions Table */}
          {filteredSubmissions.length === 0 ? (
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {searchQuery ? "No Matching Submissions" : "No Submissions Yet"}
                </h3>
                <p className="text-sm text-gray-500">
                  {searchQuery 
                    ? "Try adjusting your search criteria" 
                    : "Student submissions will appear here once they submit their assessments"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-xl border-0 bg-white/80 dark:bg- backdrop-blur-sm overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Student
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            Assessment / Course
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Submitted At
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4" />
                            Score
                          </div>
                        </th>
                        <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredSubmissions.map((s, idx) => {
                        const studentId = s.student_id || (s as any).studentId || (s as any).student?.id || "";
                        const studentName = s.student_name || s.student_email || "Unknown Student";
                        const displayScore =
                          s.total_score !== null && s.total_score !== undefined
                            ? s.total_score
                            : s.mcq_score !== null && s.mcq_score !== undefined
                            ? s.mcq_score
                            : null;
                        const scoreTotal = s.mcq_total || null;
                        const scoreDisplay =
                          displayScore !== null
                            ? scoreTotal
                              ? `${displayScore}/${scoreTotal}`
                              : `${displayScore}`
                            : "N/A";
                        const scorePercentage = displayScore !== null && scoreTotal 
                          ? (displayScore / scoreTotal) * 100 
                          : null;

                        return (
                          <tr 
                            key={s.id || s.submission_id} 
                            className="hover:bg-indigo-50/50 transition-colors duration-150"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center text-white font-semibold text-sm mr-3 flex-shrink-0">
                                  {studentName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900">{studentName}</div>
                                  {s.student_email && s.student_email !== studentName}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <div className="font-medium text-gray-900">{s.assessment_title || "Untitled Assessment"}</div>
                                {s.course_title && (
                                  <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                    <GraduationCap className="w-3 h-3" />
                                    {s.course_title}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock className="w-4 h-4 text-gray-400" />
                                {s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                }) : "N/A"}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {displayScore !== null ? (
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className={`font-semibold text-xs px-3 py-1 ${
                                      scorePercentage !== null
                                        ? scorePercentage >= 70
                                          ? "bg-green-100 text-green-700 border-green-300"
                                          : scorePercentage >= 50
                                          ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                                          : "bg-red-100 text-red-700 border-red-300"
                                        : displayScore >= 60
                                        ? "bg-green-100 text-green-700 border-green-300"
                                        : "bg-red-100 text-red-700 border-red-300"
                                    }`}
                                  >
                                    <Award className="w-3 h-3 mr-1 inline" />
                                    {scoreDisplay}
                                  </Badge>
                                  {scorePercentage !== null && (
                                    <span className="text-xs text-gray-500">
                                      ({Math.round(scorePercentage)}%)
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm">N/A</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
<Button
  size="sm"
  onClick={() => {
    const subId = s.submission_id || s.id;

    if (!subId) {
      setError("Submission ID not available. Cannot view submission details.");
      return;
    }

    router.push(
      `/teacher/dashboard/studentSubmission/${encodeURIComponent(subId)}`
    );
  }}
  disabled={!s.submission_id && !s.id}
  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
>
  <Eye className="w-4 h-4 mr-1" />
  View Details
</Button>

                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  if (!submission || !assessment) return null;

  // Calculate section scores from submission data
  const listeningScore = (submission as any).listening?.score || 0;
  const listeningTotal = (submission as any).listening?.total || 0;
  const readingScore = (submission as any).reading?.score || 0;
  const readingTotal = (submission as any).reading?.total || 0;
  const mcqScore = submission.mcq_score || 0;
  const mcqTotal = submission.mcq_total || 0;
  const writingScore = (submission as any).writing?.score || 0;
  const writingTotal = (submission as any).writing?.total || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => {
            router.push(window.location.pathname);
          }}
          className="mb-6 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Submissions
        </Button>

        {/* Header Card */}
        <Card className="mb-8 shadow-xl border-0 bg-gradient-to-br from-indigo-600 to-purple-600 text-white overflow-hidden">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-3">{assessment.title}</h1>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-indigo-100">
                    <User className="w-4 h-4" />
                    <span className="font-medium">{submission.student_name}</span>
                    {submission.student_email && (
                      <span className="text-sm opacity-75">({submission.student_email})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-indigo-100">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      {new Date(submission.submitted_at).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
            </div>
            </div>
          </div>
              <div className="flex flex-col gap-3">
                <Badge variant="outline" className="bg-white/20 backdrop-blur-sm border-white/30 text-white text-xs px-3 py-1">
                  <FileText className="w-3 h-3 mr-1 inline" />
                  ID: {String(submission.id).substring(0, 8)}...
                </Badge>
            {typeof submission.total_score === "number" && (
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/30">
                    <div className="text-xs text-indigo-100 mb-1">Total Score</div>
                    <div className="text-2xl font-bold">
                      {submission.total_score}
                      {submission.mcq_total && ` / ${submission.mcq_total}`}
                    </div>
                  </div>
                )}
              </div>
          </div>
        </CardContent>
      </Card>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 bg-green-50 border-l-4 border-green-500 rounded-lg shadow-md p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-green-800 font-medium">{success}</p>
        </div>
      )}
      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-md p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-800 font-medium">{error}</p>
        </div>
      )}

      {/* Assessment Summary Card */}
      <Card className="mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">Assessment Summary</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {listeningTotal > 0 && (
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
                <div className="text-xs text-orange-700 font-medium mb-1 uppercase tracking-wide">Listening</div>
                <div className="text-2xl font-bold text-orange-600">{listeningScore}/{listeningTotal}</div>
                <div className="text-xs text-orange-600 mt-1">
                  {Math.round((listeningScore / listeningTotal) * 100)}%
                </div>
              </div>
            )}
            {readingTotal > 0 && (
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                <div className="text-xs text-blue-700 font-medium mb-1 uppercase tracking-wide">Reading</div>
                <div className="text-2xl font-bold text-blue-600">{readingScore}/{readingTotal}</div>
                <div className="text-xs text-blue-600 mt-1">
                  {Math.round((readingScore / readingTotal) * 100)}%
                </div>
              </div>
            )}
            {mcqTotal > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                <div className="text-xs text-purple-700 font-medium mb-1 uppercase tracking-wide">MCQ</div>
                <div className="text-2xl font-bold text-purple-600">{mcqScore}/{mcqTotal}</div>
                <div className="text-xs text-purple-600 mt-1">
                  {Math.round((mcqScore / mcqTotal) * 100)}%
                </div>
              </div>
            )}
            {writingTotal > 0 && (
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                <div className="text-xs text-green-700 font-medium mb-1 uppercase tracking-wide">Writing</div>
                <div className="text-2xl font-bold text-green-600">{writingScore}/{writingTotal}</div>
                <div className="text-xs text-green-600 mt-1">
                  {Math.round((writingScore / writingTotal) * 100)}%
                </div>
              </div>
            )}
            {listeningTotal === 0 && readingTotal === 0 && mcqTotal === 0 && writingTotal === 0 && (
              <div className="col-span-4 text-center py-4 text-gray-500">
                <Award className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">Section scores not available</p>
              </div>
            )}
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap items-center gap-4">
            <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 px-3 py-1">
              <FileText className="w-3 h-3 mr-1 inline" />
              Total Answers: {submission.answers && Array.isArray(submission.answers) ? submission.answers.length : 0}
            </Badge>
            {typeof assessment.passingScore === "number" && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-3 py-1">
                <Award className="w-3 h-3 mr-1 inline" />
                Passing: {assessment.passingScore}%
              </Badge>
            )}
            {typeof submission.total_score === "number" && (
              <Badge
                variant="outline"
                className={`px-3 py-1 ${
                  submission.total_score >= (assessment.passingScore || 0)
                    ? "bg-green-100 text-green-800 border-green-300"
                    : "bg-red-100 text-red-700 border-red-300"
                }`}
              >
                <CheckCircle className="w-3 h-3 mr-1 inline" />
                {submission.total_score >= (assessment.passingScore || 0) ? "Passed" : "Failed"}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Questions and Answers Section */}
      <Card className="mb-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">Questions & Answers</h2>
          </div>

          {(submission.answers && Array.isArray(submission.answers) ? submission.answers : []).length ===
          0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">No answers found in submission</p>
            </div>
          ) : (
            <div className="space-y-6">
              {(submission.answers && Array.isArray(submission.answers)
                ? submission.answers
                : []
              ).map((ans, idx) => {
          const q = getQuestion(ans.questionId);
                const type = q?.type || ans.type || "unknown";

                const typeColors = {
                  mcq: { bg: "from-blue-50 to-blue-100", border: "border-blue-200", text: "text-blue-700", icon: "📝" },
                  writing: { bg: "from-purple-50 to-purple-100", border: "border-purple-200", text: "text-purple-700", icon: "✍️" },
                  speaking: { bg: "from-green-50 to-green-100", border: "border-green-200", text: "text-green-700", icon: "🎤" },
                  listening: { bg: "from-orange-50 to-orange-100", border: "border-orange-200", text: "text-orange-700", icon: "🎧" },
                  reading: { bg: "from-cyan-50 to-cyan-100", border: "border-cyan-200", text: "text-cyan-700", icon: "📖" },
                };

                const colors = typeColors[type as keyof typeof typeColors] || {
                  bg: "from-gray-50 to-gray-100",
                  border: "border-gray-200",
                  text: "text-gray-700",
                  icon: "❓"
                };
          
          return (
                  <Card
                    key={`${ans.questionId}-${idx}`}
                    className={`bg-gradient-to-br ${colors.bg} border ${colors.border} shadow-md hover:shadow-lg transition-shadow`}
                  >
                    <CardContent className="p-6">
                      <div className="mb-4 flex items-center gap-3 flex-wrap">
                        <Badge
                          variant="outline"
                          className="bg-white/80 text-gray-700 font-semibold px-3 py-1"
                        >
                          Question {idx + 1}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`${colors.text} border-current bg-white/80 px-3 py-1 font-medium`}
                        >
                          <span className="mr-1">{colors.icon}</span>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Badge>
                        {q?.marks !== undefined && typeof q?.marks === "number" && (
                          <Badge
                            variant="outline"
                            className="bg-white/80 text-gray-700 border-gray-300 px-3 py-1"
                          >
                            <Award className="w-3 h-3 mr-1 inline" />
                            {/* Here is the tag for marking status */}
                            <span>
                              <span className="mr-1">{q.marks} mark{q.marks === 1 ? "" : "s"}</span>
                              {type === 'writing' || type === 'speaking' ? (
                                typeof grading[`${ans.questionId}`] === "boolean" ? (
                                  <Badge
                                    variant="outline"
                                    className={`ml-2 px-2 py-0.5 text-xs ${
                                      grading[`${ans.questionId}`]
                                        ? "bg-green-100 text-green-800 border-green-300"
                                        : "bg-red-100 text-red-800 border-red-300"
                                    }`}
                                  >
                                    {grading[`${ans.questionId}`] ? "Marked" : "Marked"}
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant="outline"
                                    className="ml-2 px-2 py-0.5 text-xs bg-yellow-100 text-yellow-800 border-yellow-300"
                                  >
                                    Pending
                                  </Badge>
                                )
                              ) : null}
                            </span>
                          </Badge>
                        )}
                      </div>

                      {q && (
                        <div className="mb-4">
                          <h3 className="text-lg font-semibold text-gray-900 leading-relaxed">
                  {q.question_text || q.prompt}
                          </h3>
              </div>
                      )}

                      {(type === "mcq" ||
                        type === "listening" ||
                        type === "reading") ? (
                        <div className="mt-4">
                          {q?.options && Array.isArray(q.options) ? (
                            <div className="space-y-2">
                              {q.options.map((opt, oi) => {
                    const isCorrect = oi == q.correct_answer;
                    const selected = oi == ans.answer;
                    return (
                                  <div
                                    key={oi}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                            selected
                              ? isCorrect
                                          ? "bg-green-50 border-green-400 shadow-md"
                                          : "bg-red-50 border-red-400 shadow-md"
                              : isCorrect
                                        ? "bg-green-50/50 border-green-300"
                                        : "bg-white/80 border-gray-200"
                                    }`}
                                  >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                      selected
                                        ? isCorrect
                                          ? "bg-green-500 text-white"
                                          : "bg-red-500 text-white"
                                        : isCorrect
                                        ? "bg-green-400 text-white"
                                        : "bg-gray-300 text-gray-700"
                                    }`}>
                                      {String.fromCharCode(65 + oi)}
                                    </div>
                                    <span className={`flex-1 ${
                                      isCorrect ? "text-green-800 font-medium" : "text-gray-700"
                                    }`}>
                                      {opt}
                                    </span>
                        {selected && (
                                      <div className="flex-shrink-0">
                                        {isCorrect ? (
                                          <CheckCircle className="w-5 h-5 text-green-600" />
                                        ) : (
                                          <XCircle className="w-5 h-5 text-red-600" />
                                        )}
                                      </div>
                        )}
                        {isCorrect && !selected && (
                                      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 text-xs">
                                        Correct Answer
                                      </Badge>
                        )}
                      </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                              <div className="flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 text-yellow-600" />
                                <div>
                                  <p className="text-sm font-medium text-yellow-800">
                                    Question options not found
                                  </p>
                                  <p className="text-xs text-yellow-700 mt-1">
                                    Student selected: Option {String.fromCharCode(65 + Number(ans.answer))}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                </div>
              ) : null}

                      {(type === "writing" || type === "speaking") ? (
                        <div className="mt-4">
                          <Card className="bg-white/90 border-2 border-gray-200 shadow-sm">
                            <CardContent className="p-5">
                              <div className="flex items-center gap-2 mb-3">
                                <MessageSquare className="w-4 h-4 text-gray-500" />
                                <span className="font-semibold text-sm text-gray-700 uppercase tracking-wide">
                                  {type === "writing" ? "Written Answer" : "Oral Answer"}
                                </span>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
                                  {ans.answer || (
                                    <span className="text-gray-400 italic">No answer provided</span>
                                  )}
                                </p>
                              </div>
                    </CardContent>
                  </Card>
                  
                          <div className="mt-4 p-4 bg-white/80 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Award className="w-4 h-4 text-indigo-600" />
                              <span className="font-semibold text-sm text-gray-700">Grade This Answer</span>
                            </div>
                            <div className="flex flex-wrap gap-3 items-center">
                    <Button
                      type="button"
                      size="sm"
                      variant={grading[`${ans.questionId}`] === true ? "default" : "outline"}
                                className={
                                  grading[`${ans.questionId}`] === true
                                    ? "bg-green-600 hover:bg-green-700 text-white shadow-md"
                                    : "border-green-300 text-green-700 hover:bg-green-50"
                                }
                                onClick={() =>
                                  setGrading((g) => ({
                                    ...g,
                                    [`${ans.questionId}`]: true,
                                  }))
                                }
                      disabled={saving}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Correct
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                                variant={
                                  grading[`${ans.questionId}`] === false
                                    ? "destructive"
                                    : "outline"
                                }
                                className={
                                  grading[`${ans.questionId}`] === false
                                    ? "bg-red-600 hover:bg-red-700 text-white shadow-md"
                                    : "border-red-300 text-red-700 hover:bg-red-50"
                                }
                                onClick={() =>
                                  setGrading((g) => ({
                                    ...g,
                                    [`${ans.questionId}`]: false,
                                  }))
                                }
                      disabled={saving}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Incorrect
                    </Button>
                    {typeof grading[`${ans.questionId}`] === "boolean" && (
                                <Badge
                                  variant="outline"
                                  className={`ml-2 px-3 py-1 ${
                        grading[`${ans.questionId}`]
                                      ? "bg-green-100 text-green-800 border-green-300"
                                      : "bg-red-100 text-red-800 border-red-300"
                                  }`}
                                >
                                  {grading[`${ans.questionId}`] ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1 inline" /> Marked as Correct
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1 inline" /> Marked as Incorrect
                                    </>
                                  )}
                                </Badge>
                              )}
                            </div>
                  </div>
                </div>
              ) : null}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback Section */}
      <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-gray-900">Teacher Feedback</h2>
          </div>
          <div className="mb-4">
            <label className="block font-semibold text-gray-700 mb-2 text-sm">
              Provide feedback for the student (optional):
            </label>
            <Textarea
              rows={4}
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 transition-all"
              placeholder="Enter your feedback here..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              disabled={saving}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={handleSaveGrading}
              disabled={saving}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Save Grading & Feedback
                </>
              )}
            </Button>
            {feedback && (
              <span className="text-xs text-gray-500">
                {feedback.length} character{feedback.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
