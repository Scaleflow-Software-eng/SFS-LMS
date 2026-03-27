"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, ArrowLeft, User, ClipboardList, Medal, SendHorizontal } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface ListeningAnswer {
  audio_id: string;
  answers: { mcq_id: string; selected_option: number }[];
}

interface ReadingAnswer {
  paragraph_id: string;
  answers: { mcq_id: string; selected_option: number }[];
}

interface WritingTaskMark {
  [taskId: string]: {
    score: number;
    feedback: string;
    max: number;
    loading: boolean;
    error: string | null;
    success: boolean;
    student_answer?: string;
  };
}

interface SpeakingTaskMark {
  [taskId: string]: {
    marks: number;
    feedback: string;
    max: number;
    loading: boolean;
    error: string | null;
    success: boolean;
    student_answer?: string;
  }
}

interface SubmissionResult {
  submission_id: string;
  assessment_id: string;
  section_id: string;
  student_id: string;
  student_email: string;
  listening: {
    answers: ListeningAnswer[];
    score: number;
    total: number;
  };
  reading?: {
    answers: ReadingAnswer[];
    score: number;
    total: number;
  };
  writing?: {
    submissions: Array<{
      id: string;
      task_id: string;
      student_text: string;
      teacher_score: number | null;
      teacher_feedback: string | null;
      submitted_at: string;
      max_score: number;
    }>;
    score: number;
    total: number;
  };
  speaking?: {
    submissions: Array<{
      id: string;
      task_id: string;
      student_text?: string;
      audio_url?: string;
      teacher_score: number | null;
      teacher_feedback: string | null;
      marks?: number;
      feedback?: string;
      submitted_at: string;
      max_score: number;
    }>;
    score: number;
    total: number;
  };
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_option: number;
  paragraph_id?: string;
  audio_id?: string;
}

interface Section {
  id: string;
  title: string;
  description?: string;
  listening?: Array<{
    audio_id: string;
    audio_url?: string;
    mcqs: Question[];
  }>;
  reading?: Array<{
    paragraph_id: string;
    paragraph?: string;
    mcqs: Question[];
  }>;
  writing?: Array<{
    id: string;
    task_number: number;
    prompt: string;
    max_score: number;
  }>;
  speaking?: Array<{
    id: string;
    task_id: string;
    task_number: number;
    prompt: string;
    max_score: number;
  }>;
}

interface AssessmentDetails {
  id: string;
  title: string;
  sections: Section[];
}

// Helper visual
function SectionDivider({ label, color }: { label: string; color: string }) {
  return (
    <div className="relative flex items-center py-8">
      <div className="flex-grow border-t border-dashed" style={{ borderColor: color, opacity: 0.2 }} />
      <span
        className="mx-4 px-6 py-2 rounded-xl shadow-lg text-lg font-bold"
        style={{
          background: `linear-gradient(90deg, ${color}30 0%, ${color}22 100%)`,
          color: color,
          border: `2px solid ${color}33`,
        }}
      >
        {label}
      </span>
      <div className="flex-grow border-t border-dashed" style={{ borderColor: color, opacity: 0.2 }} />
    </div>
  );
}

function GradientGlowBox({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div
      className="rounded-xl shadow-xl border relative overflow-hidden"
      style={{
        borderColor: color + "40",
        boxShadow: `0 2px 16px 0 ${color}30, 0 0px 0px 0 ${color}05`,
      }}
    >
      <div
        className="absolute inset-0 blur-[70px] opacity-30 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 80% 10%, ${color} 0%, transparent 70%)`,
          zIndex: 0,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function OptionBox({
  label,
  text,
  isCorrect,
  isSelected,
}: {
  label: string;
  text: string;
  isCorrect: boolean;
  isSelected: boolean;
}) {
  let bgClass = "bg-gray-50 dark:bg-gray-900";
  if (isCorrect && isSelected) bgClass = "bg-green-100/70 dark:bg-green-900/30 shadow-sm";
  else if (isCorrect) bgClass = "bg-green-50 dark:bg-green-900/20";
  else if (isSelected) bgClass = "bg-blue-50 dark:bg-blue-900/15 shadow";
  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 rounded-lg border transition-all duration-150
        ${bgClass}
        ${isCorrect ? "border-green-400" : isSelected ? "border-blue-300" : "border-transparent"}
      `}
    >
      <span className={`font-bold text-base ${isCorrect ? "text-green-700" : isSelected ? "text-blue-700" : "text-gray-800/80 dark:text-gray-100/80"}`}>{label}.</span>
      <span className="flex-1 text-sm">{text}</span>
      {isCorrect && (
        <Badge variant="outline" className="bg-green-200/90 border-green-400 dark:bg-green-900/40 text-xs mx-1">
          Correct
        </Badge>
      )}
      {isSelected && (
        <Badge variant="outline" className="bg-blue-200/90 border-blue-400 dark:bg-blue-900/40 text-xs mx-1">
          Chosen
        </Badge>
      )}
    </div>
  );
}

export default function StudentSubmissionDetailPage() {
  const params = useParams();
  const router = useRouter();

  // Get submissionId from route params
  let submissionId: string = "";
  if (typeof params === "object" && params !== null) {
    if ("submissionId" in params && params.submissionId) {
      submissionId = Array.isArray(params.submissionId) ? params.submissionId[0] : String(params.submissionId);
    }
  }
  // Fallback if params is array (unlikely in dynamic routes, but for compatibility)
  if (!submissionId && Array.isArray(params) && params.length > 0) {
    submissionId = String(params[0]);
  }

  // State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [assessment, setAssessment] = useState<AssessmentDetails | null>(null);

  // Writing marks state per task id
  const [writingMarks, setWritingMarks] = useState<WritingTaskMark>({});
  // Speaking marks state per taskUuid
  const [speakingMarks, setSpeakingMarks] = useState<SpeakingTaskMark>({});

  // Helper function to find question by ID
  const findQuestion = (mcqId: string): Question | null => {
    if (!assessment?.sections) return null;
    for (const section of assessment.sections) {
      // Check listening questions
      if (section.listening) {
        for (const audioTask of section.listening) {
          const question = audioTask.mcqs?.find(q => q.id === mcqId);
          if (question) return question;
        }
      }
      // Check reading questions
      if (section.reading) {
        for (const paragraph of section.reading) {
          const question = paragraph.mcqs?.find(q => q.id === mcqId);
          if (question) return question;
        }
      }
    }
    return null;
  };

  // Helper gets section by type
  const getSection = (type: string) => assessment?.sections?.find(s => s[type as keyof Section]);

  // Fetch Submission & Assessment
  useEffect(() => {
    if (!submissionId) {
      setError("Submission ID not found in URL. Please check the URL or navigate from the dashboard.");
      setLoading(false);
      return;
    }

    async function fetchDetails() {
      setLoading(true);
      setError(null);
      try {
        const token =
          (typeof window !== "undefined" &&
            (localStorage.getItem("access_token") || localStorage.getItem("authToken"))) ||
          "";

        if (!token) {
          throw new Error("Authentication required. Please login again.");
        }

        // Step 1: Fetch submission details
        const submissionUrl = `${API_BASE_URL}/assessments/submission/${submissionId}/details`;
        const submissionRes = await fetch(submissionUrl, {
          headers: {
            "accept": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!submissionRes.ok) {
          const errorData = await submissionRes.json().catch(() => ({}));
          const errorMessage = errorData.detail || errorData.message || `Error: ${submissionRes.status}`;
          throw new Error(errorMessage);
        }

        const submissionData = await submissionRes.json();
        setSubmissionResult(submissionData);

        // Step 2: Fetch assessment details
        if (submissionData.assessment_id) {
          const assessmentUrl = `${API_BASE_URL}/assessments/${submissionData.assessment_id}/details`;
          const assessmentRes = await fetch(assessmentUrl, {
            headers: {
              "accept": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          });

          if (assessmentRes.ok) {
            const assessmentData = await assessmentRes.json();
            setAssessment(assessmentData);

            // If writing, initialize writingMarks state from data
            if (assessmentData.sections) {
              const writingSection = assessmentData.sections.find((s: Section) => s.writing && s.writing.length > 0);
              if (writingSection && writingSection.writing) {
                const newWritingMarks: WritingTaskMark = {};
                writingSection.writing.forEach((task) => {
                  newWritingMarks[task.id] = {
                    score: 0,
                    max: task.max_score,
                    feedback: "",
                    loading: false,
                    error: null,
                    success: false,
                  };
                });

                // Update with student submission if available
                if (submissionData?.writing && submissionData?.writing?.submissions) {
                  submissionData.writing.submissions.forEach(submission => {
                    newWritingMarks[submission.id] = {
                      score: submission.teacher_score ?? 0,
                      max: submission.max_score,
                      feedback: submission.teacher_feedback ?? "",
                      loading: false,
                      error: null,
                      success: submission.teacher_score !== null && submission.teacher_score !== undefined,
                      student_answer: submission.student_text,
                    };
                  });
                }
                setWritingMarks(newWritingMarks);
              }

              // SPEAKING init marks:
              const speakingSection = assessmentData.sections.find((s: Section) => s.speaking && s.speaking.length > 0);
              if (speakingSection && speakingSection.speaking) {
                const newSpeakingMarks: SpeakingTaskMark = {};
                speakingSection.speaking.forEach((task) => {
                  newSpeakingMarks[task.task_uuid] = {
                    marks: 0,
                    max: task.max_marks,
                    feedback: "",
                    loading: false,
                    error: null,
                    success: false,
                  };
                });

                // Update with answers from submission
                if (submissionData?.speaking && submissionData.speaking.answers) {
                  submissionData.speaking.answers.forEach(ans => {
                    if (newSpeakingMarks[ans.task_uuid]) {
                      newSpeakingMarks[ans.task_uuid].marks = ans.marks ?? 0;
                      newSpeakingMarks[ans.task_uuid].feedback = ans.feedback ?? "";
                      newSpeakingMarks[ans.task_uuid].student_answer = ans.answer;
                      newSpeakingMarks[ans.task_uuid].success = !!ans.marks;
                    }
                  });
                }
                setSpeakingMarks(newSpeakingMarks);
              }
            }
          }
        }
      } catch (err: any) {
        setError(err?.message || "Failed to fetch submission details");
      }
      setLoading(false);
    }

    fetchDetails();
    // eslint-disable-next-line
  }, [submissionId]);

  // --- Marks/Grades Submit Handlers ---

  // WRITING: send to /assessments/sections/writing/grade with { submission_id, score, feedback }
  async function handleWritingMarkSubmit(submissionId: string) {
    if (!submissionResult) return;
    const val = writingMarks[submissionId];
    if (
      !val ||
      val.score === undefined ||
      val.score === null ||
      !val.feedback ||
      val.feedback.trim() === ""
    ) {
      setWritingMarks(prev => ({
        ...prev,
        [submissionId]: { ...val, error: "Score and feedback required" },
      }));
      return;
    }

    setWritingMarks(prev => ({
      ...prev,
      [submissionId]: { ...val, loading: true, error: null, success: false },
    }));

    const token =
      (typeof window !== "undefined" &&
        (localStorage.getItem("access_token") || localStorage.getItem("authToken"))) ||
      "";

    try {
      // submit
      const params = new URLSearchParams({
        submission_id: submissionId,
        score: String(val.score),
        feedback: val.feedback,
      });
      const res = await fetch(`${API_BASE_URL}/assessments/sections/writing/grade?${params.toString()}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.message || `Error: ${res.status}`);
      }

      setWritingMarks(prev => ({
        ...prev,
        [submissionId]: { ...val, loading: false, error: null, success: true },
      }));

      // Optionally, reload grades from server or update submission after short delay
      setTimeout(() => setWritingMarks(prev => ({
        ...prev,
        [submissionId]: { ...prev[submissionId], success: false },
      })), 1600);

    } catch (err: any) {
      setWritingMarks(prev => ({
        ...prev,
        [submissionId]: { ...val, loading: false, error: err?.message || "Update failed", success: false },
      }));
    }
  }

  // SPEAKING: send to /assessments/sections/speaking/grade with { submission_id, marks, feedback }
  async function handleSpeakingMarkSubmit(submissionIdParam: string) {
    if (!submissionResult) return;
    const val = speakingMarks[submissionIdParam];
    if (
      !val ||
      val.marks === undefined ||
      val.marks === null ||
      !val.feedback ||
      val.feedback.trim() === ""
    ) {
      setSpeakingMarks(prev => ({
        ...prev,
        [submissionIdParam]: { ...val, error: "Marks and feedback required" },
      }));
      return;
    }

    setSpeakingMarks(prev => ({
      ...prev,
      [submissionIdParam]: { ...val, loading: true, error: null, success: false },
    }));

    const token =
      (typeof window !== "undefined" &&
        (localStorage.getItem("access_token") || localStorage.getItem("authToken"))) ||
      "";

    try {
      const params = new URLSearchParams({
        submission_id: submissionIdParam,
        marks: String(val.marks),
        feedback: val.feedback,
      });

      const res = await fetch(`${API_BASE_URL}/assessments/sections/speaking/grade?${params.toString()}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.message || `Error: ${res.status}`);
      }

      setSpeakingMarks(prev => ({
        ...prev,
        [submissionIdParam]: { ...val, loading: false, error: null, success: true },
      }));

      setTimeout(() => setSpeakingMarks(prev => ({
        ...prev,
        [submissionIdParam]: { ...prev[submissionIdParam], success: false },
      })), 1600);
    } catch (err: any) {
      setSpeakingMarks(prev => ({
        ...prev,
        [submissionIdParam]: { ...val, loading: false, error: err?.message || "Update failed", success: false },
      }));
    }
  }

  // UI: Loading/Error States
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-blue-50 via-indigo-50 to-cyan-50 dark:from-gray-950 dark:via-slate-950 dark:to-blue-950">
        <div className="space-y-6 text-center animate-fade-in">
          <div className="relative w-16 h-16 mx-auto mb-2">
            <div className="animate-ping absolute h-full w-full rounded-full bg-blue-300 opacity-30"></div>
            <Loader2 className="w-16 h-16 text-indigo-600 dark:text-cyan-400 animate-spin mx-auto relative z-10" />
          </div>
          <div>
            <p className="text-2xl font-semibold bg-gradient-to-r from-blue-700 via-indigo-700 to-cyan-600 bg-clip-text text-transparent mb-1">
              Loading Submission...
            </p>
            <p className="text-base text-gray-400/90">
              Please wait while we fetch detailed results.
            </p>
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 bg-gradient-to-br from-red-50 to-blue-50 dark:from-gray-950 dark:to-slate-950">
        <Card className="bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800 shadow-xl">
          <CardContent className="p-8 text-center flex flex-col items-center gap-1">
            <AlertCircle className="w-16 h-16 text-red-500 mb-5 animate-bounce" />
            <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-red-600 via-pink-400 to-orange-400 bg-clip-text text-transparent">
              Something Went Wrong
            </h3>
            <p className="mb-2 text-gray-700 dark:text-red-100 font-medium">
              {error}
            </p>
            <Button
              variant="default"
              onClick={() => router.back()}
              size="lg"
              className="gap-2 mt-6 bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg hover:from-blue-700 hover:to-indigo-700"
            >
              <ArrowLeft className="w-5 h-5" /> Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  if (!submissionResult) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>
              <span className="font-bold text-lg text-gray-700 dark:text-gray-100">Submission Not Found</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-8 flex flex-col gap-2 items-center">
              <ClipboardList className="w-12 h-12 text-gray-400 mb-2" />
              <div className="text-base text-gray-600 dark:text-gray-400">
                No data found for this submission.  
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasListening =
    assessment?.sections?.some((s) => s.listening && s.listening.length > 0) ||
    !!submissionResult.listening;
  const listeningAnswers = submissionResult?.listening?.answers ?? [];
  const listeningScore = submissionResult?.listening?.score ?? null;
  const listeningTotal = submissionResult?.listening?.total ?? null;

  const hasReading =
    assessment?.sections?.some((s) => s.reading && s.reading.length > 0) ||
    !!submissionResult.reading;
  const readingAnswers = submissionResult?.reading?.answers ?? [];
  const readingScore = submissionResult?.reading?.score ?? null;
  const readingTotal = submissionResult?.reading?.total ?? null;

  // Render: Show all details about the submission
  return (
    <div className="max-w-4xl mx-auto py-10 px-2 md:px-8 animate-fade-in">
      <div className="flex justify-between items-center mb-10">
        <Button variant="outline" size="lg" onClick={() => router.back()} className="gap-2 rounded-full shadow-none bg-gradient-to-r from-blue-100/60 via-indigo-200/30 to-cyan-100/40 hover:shadow-lg">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>
        <div className="flex gap-2">
          <Badge variant="default" className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-blue-700 text-white shadow-lg px-5 py-2 text-base rounded-lg">
            <Medal className="inline w-5 h-5 mr-1 mb-1 -ml-2" />
            {assessment?.title ? (
              <span className="font-semibold">{assessment.title}</span>
            ) : (
              "Assessment"
            )}
          </Badge>
        </div>
      </div>

      <GradientGlowBox color="#6366f1">
        <Card className="border-0 shadow-none bg-transparent px-2 pb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-[2rem] font-extrabold bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 bg-clip-text text-transparent drop-shadow">
              <ClipboardList className="w-8 h-8 text-cyan-500/60" />
              Submission Details
            </CardTitle>
            <div className="flex flex-wrap mt-4 gap-4 items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="w-7 h-7 text-gray-600 dark:text-gray-200" />
                <span className="font-bold text-lg text-gray-700 dark:text-gray-100">
                  {submissionResult.student_email}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[.95rem] px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-xl font-mono text-gray-700 tracking-wider">
                  Submission: <span className="font-bold">{submissionResult.submission_id}</span>
                </span>
                <span className="text-[.95rem] px-3 py-1 ml-2 bg-green-100 dark:bg-green-900/40 rounded-xl font-mono text-gray-700 tracking-wider">
                  Assessment ID: <span className="font-bold">{submissionResult.assessment_id}</span>
                </span>
              </div>
            </div>
          </CardHeader>
        </Card>
      </GradientGlowBox>

      {/* Listening Section */}
      {hasListening && (
        <>
          <SectionDivider label="Listening Section" color="#3b82f6" />
          <GradientGlowBox color="#3b82f6">
            <Card className="border-0 bg-gradient-to-br from-white via-blue-50 to-indigo-50 dark:from-gray-900 dark:to-blue-950 shadow-lg p-1">
              <CardHeader>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-extrabold text-blue-700 dark:text-blue-200 flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-500 rounded-full shadow-md"></span>
                    Listening Section
                  </h2>
                  <div className="flex items-center gap-2 bg-blue-100/70 dark:bg-blue-900/30 rounded-lg px-5 py-2 border border-blue-200">
                    <Medal className="w-5 h-5 mr-2 text-blue-600" />
                    <span className="text-base font-semibold text-gray-800 dark:text-blue-100">
                      Score:
                    </span>
                    <span className="text-xl font-bold text-blue-700 dark:text-blue-300 ml-1">
                      {listeningScore ?? "N/A"}
                      <span className="text-lg font-normal text-gray-400 ml-1">/</span>
                      {listeningTotal ?? "N/A"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {listeningAnswers.length > 0 ? (
                  <div className="flex flex-col gap-12 mt-6">
                    {listeningAnswers.map((ans, taskIdx) => {
                      const audioSection = assessment?.sections?.find(s =>
                        s.listening?.some(a => a.audio_id === ans.audio_id)
                      );
                      const audioTask = audioSection?.listening?.find(a => a.audio_id === ans.audio_id);

                      return (
                        <div
                          key={ans.audio_id + taskIdx}
                          className="p-7 rounded-2xl shadow-lg bg-gradient-to-br from-blue-50/60 to-white/80 border-2 border-blue-100 dark:from-cyan-900/30 dark:to-blue-950/60 dark:border-slate-800/50"
                        >
                          <div className="flex flex-col md:flex-row items-start gap-8 border-b border-blue-100 pb-5 dark:border-blue-900/50 mb-6">
                            <div className="flex-1">
                              <div className="font-extrabold text-lg mb-2 text-blue-800 dark:text-blue-200 tracking-tight">
                                Audio Task {taskIdx + 1}
                              </div>
                              {audioTask && audioTask.audio_url && (
                                <div className="w-full md:w-[330px] mt-3 mb-1">
                                  <audio controls className="w-full rounded shadow-md dark:bg-gray-950">
                                    <source src={audioTask.audio_url} type="audio/mpeg" />
                                    Your browser does not support the audio element.
                                  </audio>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="space-y-7 mt-1">
                            {ans.answers.map((answer, qIdx) => {
                              const question = findQuestion(answer.mcq_id);
                              const isCorrect =
                                question &&
                                answer.selected_option === question.correct_option;
                              return (
                                <div
                                  key={answer.mcq_id + qIdx}
                                  className={`relative p-6 rounded-xl bg-white dark:bg-gray-900/70 border-2
                                   ${isCorrect
                                      ? "border-green-400/70 shadow-green-100 dark:shadow-none shadow"
                                      : "border-red-300/80 shadow-red-100 dark:shadow-red-900/20 shadow-none"
                                    }
                                   `}
                                >
                                  <div className="flex flex-wrap items-start justify-between mb-3">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="font-bold text-base text-gray-800 dark:text-white">
                                        Q{qIdx + 1}
                                      </span>
                                      {isCorrect ? (
                                        <Badge variant="default" className="bg-gradient-to-tr from-green-500 to-green-400 text-white px-2 py-1 rounded-lg">
                                          Correct
                                        </Badge>
                                      ) : (
                                        <Badge variant="default" className="bg-gradient-to-tr from-red-500 to-orange-400 text-white px-2 py-1 rounded-lg">
                                          Incorrect
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  {question ? (
                                    <div>
                                      <div className="mb-3 text-lg font-medium">
                                        <span className="font-semibold text-cyan-700 dark:text-cyan-300">Q:</span>{" "}
                                        <span className="font-normal text-gray-900 dark:text-white">
                                          {question.question}
                                        </span>
                                      </div>
                                      <div className="space-y-2 mb-4">
                                        {question.options.map((option, optIdx) => (
                                          <OptionBox
                                            key={optIdx}
                                            label={String.fromCharCode(65 + optIdx)}
                                            text={option}
                                            isCorrect={optIdx === question.correct_option}
                                            isSelected={optIdx === answer.selected_option}
                                          />
                                        ))}
                                      </div>
                                      <div className="flex items-center gap-4 mt-3">
                                        <div className="text-sm text-gray-700 dark:text-gray-200 font-semibold">
                                          <span className="mr-1">Student's Answer:</span>
                                          {typeof answer.selected_option === "number" &&
                                            question.options &&
                                            <span className={`font-bold 
                                              ${isCorrect
                                                ? "text-green-700 dark:text-green-300"
                                                : "text-red-700 dark:text-red-300"
                                              }`}>
                                              {String.fromCharCode(65 + answer.selected_option)}. {question.options[answer.selected_option]}
                                            </span>
                                          }
                                        </div>
                                        <div className="text-sm font-semibold flex items-center ml-6">
                                          <span className="mr-1 text-gray-700 dark:text-gray-100">Correct Answer:</span>
                                          <span className="font-bold text-green-700 dark:text-green-300">
                                            {String.fromCharCode(65 + question.correct_option)}. {question.options[question.correct_option]}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="p-3 rounded bg-yellow-50/60 text-gray-700 text-sm dark:bg-yellow-900/10 dark:text-yellow-100">
                                      <p>Question ID: {answer.mcq_id}</p>
                                      <p>Student's Answer: {answer.selected_option}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <span className="text-gray-500 dark:text-gray-400 text-base font-semibold">
                      No answers available for this section.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </GradientGlowBox>
        </>
      )}

      {/* Reading Section */}
      {hasReading && (
        <>
          <SectionDivider label="Reading Section" color="#a21caf" />
          <GradientGlowBox color="#a21caf">
            <Card className="border-0 bg-gradient-to-br from-white via-purple-50 to-violet-50 dark:from-gray-900 dark:to-purple-950 shadow-lg p-1">
              <CardHeader>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-extrabold text-purple-700 dark:text-purple-100 flex items-center gap-2">
                    <span className="w-3 h-3 bg-purple-700 rounded-full shadow-md"></span>
                    Reading Section
                  </h2>
                  <div className="flex items-center gap-2 bg-purple-100/80 dark:bg-purple-900/20 rounded-lg px-5 py-2 border border-purple-200">
                    <Medal className="w-5 h-5 mr-2 text-purple-500" />
                    <span className="text-base font-semibold text-gray-800 dark:text-purple-100">
                      Score:
                    </span>
                    <span className="text-xl font-bold text-purple-700 dark:text-purple-200 ml-1">
                      {readingScore ?? "N/A"}
                      <span className="text-lg text-gray-400 font-light ml-1">/</span>
                      {readingTotal ?? "N/A"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {readingAnswers.length > 0 ? (
                  <div className="flex flex-col gap-12 mt-6">
                    {readingAnswers.map((ans, paraIdx) => {
                      const readingSection = assessment?.sections?.find(s =>
                        s.reading?.some(p => p.paragraph_id === ans.paragraph_id)
                      );
                      const paragraph = readingSection?.reading?.find(p => p.paragraph_id === ans.paragraph_id);

                      return (
                        <div
                          key={ans.paragraph_id + paraIdx}
                          className="p-7 rounded-2xl bg-gradient-to-tr from-purple-50/50 to-white/80 border-2 border-purple-200 dark:from-purple-900/30 dark:to-purple-950/60 dark:border-slate-800/50 shadow-lg"
                        >
                          <div className="flex flex-col gap-5 border-b border-purple-200 pb-4 dark:border-purple-900/50 mb-6">
                            <div className="font-extrabold text-lg mb-2 text-purple-800 dark:text-purple-200 tracking-tight">
                              Paragraph {paraIdx + 1}
                            </div>
                            {paragraph && paragraph.paragraph && (
                              <div className="w-full bg-white dark:bg-gray-900 rounded-xl shadow p-5 border border-purple-100 dark:border-purple-800/50 mt-2 mb-2">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                                  {paragraph.paragraph}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="space-y-7 mt-1">
                            {ans.answers.map((answer, qIdx) => {
                              const question = findQuestion(answer.mcq_id);
                              const isCorrect =
                                question &&
                                answer.selected_option === question.correct_option;
                              return (
                                <div
                                  key={answer.mcq_id + qIdx}
                                  className={`relative p-6 rounded-xl bg-white dark:bg-gray-900/70 border-2
                                   ${isCorrect
                                      ? "border-green-400/70 shadow-green-100 dark:shadow-none shadow"
                                      : "border-red-300/80 shadow-red-100 dark:shadow-red-900/20 shadow-none"
                                    }
                                   `}
                                >
                                  <div className="flex flex-wrap items-start justify-between mb-3">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="font-bold text-base text-gray-800 dark:text-white">
                                        Q{qIdx + 1}
                                      </span>
                                      {isCorrect ? (
                                        <Badge variant="default" className="bg-gradient-to-tr from-green-500 to-green-400 text-white px-2 py-1 rounded-lg">
                                          Correct
                                        </Badge>
                                      ) : (
                                        <Badge variant="default" className="bg-gradient-to-tr from-red-500 to-orange-400 text-white px-2 py-1 rounded-lg">
                                          Incorrect
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  {question ? (
                                    <div>
                                      <div className="mb-3 text-lg font-medium">
                                        <span className="font-semibold text-purple-700 dark:text-purple-300">Q:</span>{" "}
                                        <span className="font-normal text-gray-900 dark:text-white">
                                          {question.question}
                                        </span>
                                      </div>
                                      <div className="space-y-2 mb-4">
                                        {question.options.map((option, optIdx) => (
                                          <OptionBox
                                            key={optIdx}
                                            label={String.fromCharCode(65 + optIdx)}
                                            text={option}
                                            isCorrect={optIdx === question.correct_option}
                                            isSelected={optIdx === answer.selected_option}
                                          />
                                        ))}
                                      </div>
                                      <div className="flex items-center gap-4 mt-3">
                                        <div className="text-sm text-gray-700 dark:text-gray-200 font-semibold">
                                          <span className="mr-1">Student's Answer:</span>
                                          {typeof answer.selected_option === "number" &&
                                            question.options &&
                                            <span className={`font-bold 
                                              ${isCorrect
                                                ? "text-green-700 dark:text-green-300"
                                                : "text-red-700 dark:text-red-300"
                                              }`}>
                                              {String.fromCharCode(65 + answer.selected_option)}. {question.options[answer.selected_option]}
                                            </span>
                                          }
                                        </div>
                                        <div className="text-sm font-semibold flex items-center ml-6">
                                          <span className="mr-1 text-gray-700 dark:text-gray-100">Correct Answer:</span>
                                          <span className="font-bold text-green-700 dark:text-green-300">
                                            {String.fromCharCode(65 + question.correct_option)}. {question.options[question.correct_option]}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="p-3 rounded bg-yellow-50/60 text-gray-700 text-sm dark:bg-yellow-900/10 dark:text-yellow-100">
                                      <p>Question ID: {answer.mcq_id}</p>
                                      <p>Question: {question?.question}</p>
                                      <p>Options: {question?.options.join(", ")}</p>
                                      <p>Correct Option: {question?.correct_option}</p>
                                      <p>Student's Answer: {answer.selected_option}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <span className="text-gray-500 dark:text-gray-400 text-base font-semibold">
                      No answers available for this section.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </GradientGlowBox>
        </>
      )}

      {/* Writing Section */}
      {assessment?.sections?.some(s => s.writing && s.writing.length > 0) && (
        <>
          <SectionDivider label="Writing Section" color="#22c55e" />
          <GradientGlowBox color="#22c55e">
            <Card className="border-0 bg-gradient-to-br from-white via-green-50 to-green-100 dark:from-gray-900 dark:to-green-950 shadow-lg p-1">
              <CardHeader>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-extrabold text-green-700 dark:text-green-200 flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full shadow-md"></span>
                    Writing Section
                  </h2>
                  {submissionResult.writing && (
                    <div className="flex items-center gap-2 bg-green-100/70 dark:bg-green-900/30 rounded-lg px-5 py-2 border border-green-200">
                      <Medal className="w-5 h-5 mr-2 text-green-600" />
                      <span className="text-base font-semibold text-gray-800 dark:text-green-100">
                        Score:
                      </span>
                      <span className="text-xl font-bold text-green-700 dark:text-green-300 ml-1">
                        {submissionResult.writing?.score ?? "N/A"}
                        <span className="text-lg font-normal text-gray-400 ml-1">/</span>
                        {submissionResult.writing?.total ?? "N/A"}
                      </span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {submissionResult?.writing?.submissions && submissionResult.writing.submissions.length > 0 ? (
                  submissionResult.writing.submissions.map((submission) => {
                    const task = assessment?.sections
                      ?.find(s => s.writing && s.writing.length > 0)
                      ?.writing?.find(t => t.id === submission.task_id);
                    const markState = writingMarks[submission.id] ?? { score: 0, feedback: "", max: submission.max_score, loading: false, error: null, success: false };
                    return (
                      <div
                        className="mb-10 p-7 rounded-2xl shadow-lg bg-gradient-to-br from-green-50/40 to-white/70 border-2 border-green-200 dark:from-green-900/10 dark:to-green-950/30 dark:border-slate-900/50"
                        key={submission.id}
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="text-lg font-bold text-green-900 dark:text-green-100">
                            Task {task?.task_number || submission.task_id}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-300 ml-auto">
                            Max Score: <span className="font-bold">{submission.max_score}</span>
                          </div>
                        </div>
                        {task && (
                          <div className="mb-4">
                            <div className="mb-1 font-semibold text-green-700 dark:text-green-300">
                              Prompt:
                            </div>
                            <div className="bg-white dark:bg-gray-900/60 rounded-lg p-4 text-gray-800 dark:text-gray-100 whitespace-pre-line shadow border border-green-100 dark:border-green-900/40">
                              {task.prompt}
                            </div>
                          </div>
                        )}
                        <div className="mb-4">
                          <div className="mb-1 font-semibold text-cyan-700 dark:text-cyan-300">
                            Student's Answer:
                          </div>
                          <div className="bg-cyan-50 dark:bg-cyan-900/10 rounded-lg p-4 text-gray-900 dark:text-gray-100 whitespace-pre-line border border-cyan-200 dark:border-cyan-900/30 shadow">
                            {submission.student_text || "- Not answered -"}
                          </div>
                        </div>
                        <div>
                          <form
                            onSubmit={e => {
                              e.preventDefault();
                              handleWritingMarkSubmit(submission.id);
                            }}
                          >
                            <div className="flex flex-col md:flex-row gap-4 md:items-end">
                              <div>
                                <label className="block mb-1 text-sm font-medium text-green-900 dark:text-green-200">
                                  Marks
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  max={submission.max_score}
                                  value={markState.score}
                                  onChange={e =>
                                    setWritingMarks(prev => ({
                                      ...prev,
                                      [submission.id]: {
                                        ...markState,
                                        score: Math.max(0, Math.min(Number(e.target.value), submission.max_score)),
                                      },
                                    }))
                                  }
                                  className="w-28 border-2 rounded-md px-3 py-2 text-lg font-bold bg-white dark:bg-green-950/20 border-green-300 dark:border-green-900"
                                  required
                                />
                              </div>
                              <div className="flex-1">
                                <label className="block mb-1 text-sm font-medium text-green-900 dark:text-green-200">
                                  Feedback
                                </label>
                                <textarea
                                  value={markState.feedback}
                                  onChange={e =>
                                    setWritingMarks(prev => ({
                                      ...prev,
                                      [submission.id]: {
                                        ...markState,
                                        feedback: e.target.value,
                                      }
                                    }))
                                  }
                                  className="w-full border-2 rounded-md px-3 py-2 min-h-[44px] bg-white border-green-300 dark:bg-green-950/20 dark:border-green-900"
                                  placeholder="Write feedback for student"
                                  required
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <Button
                                  type="submit"
                                  disabled={markState.loading}
                                  className="gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg hover:from-green-700 hover:to-green-600 px-6 py-2 text-base"
                                >
                                  {markState.loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <SendHorizontal className="w-4 h-4" />
                                  )}
                                  <span>
                                    {markState.success ? "Saved" : "Submit"}
                                  </span>
                                </Button>
                                {markState.error && (
                                  <div className="text-red-600 text-xs mt-1">{markState.error}</div>
                                )}
                                {markState.success && (
                                  <div className="text-green-600 text-xs mt-1">Saved!</div>
                                )}
                              </div>
                            </div>
                          </form>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <span className="text-gray-500 dark:text-gray-400 text-base font-semibold">
                      No submissions available for writing section.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </GradientGlowBox>
        </>
      )}

      {/* Speaking Section */}
      {/* Speaking Section */}
      {assessment?.sections?.some(s => s.speaking && s.speaking.length > 0) && (
        <>
          <SectionDivider label="Speaking Section" color="#eab308" />
          <GradientGlowBox color="#eab308">
            <Card className="border-0 bg-gradient-to-br from-white via-yellow-50 to-yellow-100 dark:from-gray-900 dark:to-yellow-950 shadow-lg p-1">
              <CardHeader>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-extrabold text-yellow-700 dark:text-yellow-200 flex items-center gap-2">
                    <span className="w-3 h-3 bg-yellow-400 rounded-full shadow-md" />
                    Speaking Section
                  </h2>

                  {submissionResult?.speaking && (
                    <div className="flex items-center gap-2 bg-yellow-50/70 dark:bg-yellow-900/30 rounded-lg px-5 py-2 border border-yellow-200">
                      <Medal className="w-5 h-5 mr-2 text-yellow-800" />
                      <span className="text-base font-semibold text-gray-800 dark:text-yellow-100">
                        Score:
                      </span>
                      <span className="text-xl font-bold text-yellow-700 dark:text-yellow-300 ml-1">
                        {submissionResult.speaking.score ?? "N/A"}
                        <span className="text-lg font-normal text-gray-400 ml-1">/</span>
                        {submissionResult.speaking.total ?? "N/A"}
                      </span>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                {submissionResult?.speaking?.submissions?.length > 0 ? (
                  submissionResult.speaking.submissions.map((submission, idx) => {
                    // 🔑 Resolve task from submission.task_id
                    const task = assessment?.sections
                      ?.flatMap(section => section.speaking || [])
                      ?.find(t => t.task_id === submission.task_id);

                    // 🔑 State keyed ONLY by submission.id
                    const markState =
                      speakingMarks[submission.id] ?? {
                        marks: submission?.marks ?? 0,
                        feedback: submission?.feedback ?? "",
                        max: submission?.max_score,
                        loading: false,
                        error: null,
                        success: false,
                      };

                    // Determine if button should display Saved
                    const markSaved =
                      markState.success ||
                      (typeof markState.marks === "number" && markState.marks > 0);

                    return (
                      <div
                        key={submission.id}
                        className="mb-10 p-7 rounded-2xl shadow-lg bg-gradient-to-br from-yellow-50/40 to-white/70 border-2 border-yellow-300 dark:from-yellow-900/10 dark:to-yellow-950/20 dark:border-yellow-900/40"
                      >
                        {/* Header */}
                        <div className="flex items-center gap-4 mb-4">
                          <div className="text-lg font-bold text-yellow-800 dark:text-yellow-100">
                            Task {task?.task_number ?? idx + 1}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-300 ml-auto">
                            Max Score: <span className="font-bold">{submission.max_score}</span>
                          </div>
                        </div>

                        {/* Prompt */}
                        {task && (
                          <div className="mb-4">
                            <div className="mb-1 font-semibold text-yellow-800 dark:text-yellow-300">
                              Prompt:
                            </div>
                            <div className="bg-white dark:bg-gray-900/60 rounded-lg p-4 whitespace-pre-line shadow border border-yellow-100 dark:border-yellow-900/30">
                              {task.prompt}
                            </div>
                          </div>
                        )}

                        {/* Student Answer */}
                        <div className="mb-4">
                          <div className="mb-1 font-semibold text-cyan-700 dark:text-cyan-300">
                            Student's Answer:
                          </div>
                          <div className="bg-cyan-50 dark:bg-cyan-900/10 rounded-lg p-4 border border-cyan-300 dark:border-cyan-800/30 shadow">
                            {submission.audio_url ? (
                              <audio controls className="w-full">
                                <source src={submission.audio_url} type="audio/mpeg" />
                                Your browser does not support the audio element.
                              </audio>
                            ) : (
                              <span className="text-gray-500">- Not answered -</span>
                            )}
                          </div>
                        </div>

                        {/* Marks Form */}
                        <form
                          onSubmit={e => {
                            e.preventDefault();
                            handleSpeakingMarkSubmit(submission.id);
                          }}
                        >
                          <div className="flex flex-col md:flex-row gap-4 md:items-end">
                            <div>
                              <label className="block mb-1 text-sm font-medium text-yellow-900 dark:text-yellow-200">
                                Marks
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={submission.max_score}
                                value={markState.marks}
                                onChange={e =>
                                  setSpeakingMarks(prev => ({
                                    ...prev,
                                    [submission.id]: {
                                      ...markState,
                                      marks: Math.max(
                                        0,
                                        Math.min(Number(e.target.value), submission.max_score)
                                      ),
                                    },
                                  }))
                                }
                                className="w-28 border-2 rounded-md px-3 py-2 text-lg font-bold bg-white dark:bg-yellow-950/20 border-yellow-300 dark:border-yellow-900"
                                required
                              />
                            </div>

                            <div className="flex-1">
                              <label className="block mb-1 text-sm font-medium text-yellow-900 dark:text-yellow-200">
                                Feedback
                              </label>
                              <textarea
                                value={markState.feedback}
                                onChange={e =>
                                  setSpeakingMarks(prev => ({
                                    ...prev,
                                    [submission.id]: {
                                      ...markState,
                                      feedback: e.target.value,
                                    },
                                  }))
                                }
                                className="w-full border-2 rounded-md px-3 py-2 min-h-[44px] bg-white border-yellow-300 dark:bg-yellow-950/20 dark:border-yellow-900"
                                placeholder="Write feedback for student"
                                required
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <Button
                                type="submit"
                                disabled={markState.loading}
                                className="gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white shadow-lg hover:from-yellow-600 hover:to-yellow-600 px-6 py-2 text-base"
                              >
                                {markState.loading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <SendHorizontal className="w-4 h-4" />
                                )}
                                <span>
                                  {markSaved ? "Saved" : "Submit"}
                                </span>
                              </Button>

                              {markState.error && (
                                <div className="text-red-600 text-xs">{markState.error}</div>
                              )}
                              {markState.success && (
                                <div className="text-green-600 text-xs">Saved!</div>
                              )}
                            </div>
                          </div>
                        </form>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <span className="text-gray-500 dark:text-gray-400 text-base font-semibold">
                      No submissions available for speaking section.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </GradientGlowBox>
        </>
      )}

    </div>
  );
}
