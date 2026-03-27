"use client"

import React, { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

type ListeningAnswer = {
  audio_id: string
  answers: { mcq_id: string; selected_option: number }[]
}

type ReadingAnswer = {
  paragraph_id: string
  answers: { mcq_id: string; selected_option: number }[]
}

type Question = {
  id: string
  question: string
  options: string[]
  correct_option: number
  paragraph_id?: string
  audio_id?: string
}

type WritingTask = {
  id: string
  section_id: string
  task_number: number
  prompt: string
  max_score: number
  created_at: string
}

type SpeakingTask = {
  task_id: string
  task_number: number
  prompt: string
  max_score: number
  submissions?: any[]
  created_at: string
}

type Section = {
  id: string
  title: string
  description?: string
  listening?: Array<{
    audio_id: string
    audio_url?: string
    mcqs: Question[]
  }>
  reading?: Array<{
    paragraph_id: string
    paragraph?: string
    mcqs: Question[]
  }>
  writing?: WritingTask[]
  speaking?: SpeakingTask[]
}

type WritingSubmission = {
  id: string
  task_id: string
  student_text: string
  teacher_score: number | null
  teacher_feedback: string | null
  submitted_at: string
  max_score: number
}

type SpeakingSubmission = {
  id: string
  task_id: string
  student_text?: string
  audio_url?: string
  marks: number | null
  feedback: string | null
  submitted_at: string
  max_score: number
  status?: string
  graded_by?: string | null
  graded_at?: string
}

type AssessmentResult = {
  submission_id: string
  assessment_id: string
  section_id?: string
  student_id: string
  student_email: string
  listening?: {
    answers: ListeningAnswer[]
    score: number
    total: number
  }
  reading?: {
    answers: ReadingAnswer[]
    score: number
    total: number
  }
  writing?: {
    submissions: WritingSubmission[]
    score: number
    total: number
  }
  speaking?: {
    submissions: SpeakingSubmission[]
    score: number
    total: number
  }
}

type AssessmentDetails = {
  id: string
  title: string
  sections: Section[]
}

export default function CheckAssessmentResultPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const submissionId = searchParams?.get("submission_id")
  
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [assessment, setAssessment] = useState<AssessmentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Used for smarter back navigation:
  const [backUrl, setBackUrl] = useState<string | null>(null)

  // Helper function to find question by ID
  const findQuestion = (mcqId: string): Question | null => {
    if (!assessment?.sections) return null
    
    for (const section of assessment.sections) {
      // Check listening questions
      if (section.listening) {
        for (const audioTask of section.listening) {
          const question = audioTask.mcqs?.find(q => q.id === mcqId)
          if (question) return question
        }
      }
      // Check reading questions
      if (section.reading) {
        for (const paragraph of section.reading) {
          const question = paragraph.mcqs?.find(q => q.id === mcqId)
          if (question) return question
        }
      }
    }
    return null
  }

  // Helper function to find writing task by ID
  const findWritingTask = (taskId: string): WritingTask | null => {
    if (!assessment?.sections) return null
    
    for (const section of assessment.sections) {
      if (section.writing) {
        const task = section.writing.find(t => t.id === taskId)
        if (task) return task
      }
    }
    return null
  }

  // Helper function to find speaking task by ID
  const findSpeakingTask = (taskId: string): SpeakingTask | null => {
    if (!assessment?.sections) return null
    
    for (const section of assessment.sections) {
      if (section.speaking) {
        const task = section.speaking.find(t => t.task_id === taskId)
        if (task) return task
      }
    }
    return null
  }

  // Determine where to go back:
  useEffect(() => {
    const urlParam = searchParams?.get("backUrl")
    if (urlParam) {
      setBackUrl(decodeURIComponent(urlParam))
    } else if (typeof window !== "undefined" && window.document && document.referrer) {
      try {
        const refUrl = new URL(document.referrer)
        if (
          refUrl.origin === window.location.origin &&
          refUrl.pathname.startsWith("/student/dashboard/")
        ) {
          setBackUrl(refUrl.pathname + (refUrl.search || ""))
        }
      } catch {}
    }
  }, [searchParams])

  useEffect(() => {
    async function fetchResult() {
      if (!submissionId) {
        setError("Submission ID is missing. Please navigate from the assignments page.")
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("authToken")
        if (!token) {
          throw new Error("Authentication required. Please login again.")
        }

        const submissionUrl = `${API_BASE_URL}/assessments/submission/${submissionId}/details`
        const submissionRes = await fetch(submissionUrl, {
          headers: {
            "accept": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        })

        if (!submissionRes.ok) {
          const errorData = await submissionRes.json().catch(() => ({}))
          const errorMessage = errorData.detail || errorData.message || `Error: ${submissionRes.status}`
          throw new Error(errorMessage)
        }

        const submissionData = await submissionRes.json()
        setResult(submissionData)

        if (submissionData.assessment_id) {
          const assessmentUrl = `${API_BASE_URL}/assessments/${submissionData.assessment_id}/details`
          const assessmentRes = await fetch(assessmentUrl, {
            headers: {
              "accept": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          })

          if (assessmentRes.ok) {
            const assessmentData = await assessmentRes.json()
            setAssessment(assessmentData)
          }
        }
      } catch (err: any) {
        setError(
          err?.message ||
            "Failed to load result. Please try again later."
        )
      } finally {
        setLoading(false)
      }
    }
    fetchResult()
  }, [submissionId])

  const handleBack = () => {
    if (backUrl) {
      router.push(backUrl)
      return
    }

    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back()
      setTimeout(() => {
        if (window.location.pathname === "/student/dashboard/checkAssessmentResult") {
          router.push("/student/dashboard/assignment")
        }
      }, 500)
      return
    }
    router.push("/student/dashboard/assignment")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={handleBack}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Assignments
        </Button>

        {/* Header Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h1 className="text-3xl font-bold mb-6 text-blue-700 dark:text-blue-400 text-center">
            Assessment Result
          </h1>
          
          {!submissionId && (
            <div className="text-center py-8">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <p className="text-yellow-600 dark:text-yellow-400 font-medium">
                  No submission ID provided. Please navigate from the assignments page.
                </p>
              </div>
            </div>
          )}
          
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700 mb-4"></div>
              <p className="text-blue-700 dark:text-blue-400 font-medium">Loading results...</p>
            </div>
          )}
          
          {error && (
            <div className="text-center py-8">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Student Email
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white break-all">
                    {result.student_email}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Submission ID
                  </p>
                  <p className="text-xs font-mono text-gray-900 dark:text-white break-all">
                    {result.submission_id}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Assessment ID
                  </p>
                  <p className="text-xs font-mono text-gray-900 dark:text-white break-all">
                    {result.assessment_id}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Listening Section */}
        {result && !loading && result.listening && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                Listening Section
              </h2>
              <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg px-4 py-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Score: </span>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  {result.listening?.score ?? "N/A"} / {result.listening?.total ?? "N/A"}
                </span>
              </div>
            </div>
            
            {result.listening.answers && result.listening.answers.length > 0 ? (
              <div className="space-y-6">
                {result.listening.answers.map((ans, taskIdx) => {
                  const audioSection = assessment?.sections?.find(s => 
                    s.listening?.some(a => a.audio_id === ans.audio_id)
                  )
                  const audioTask = audioSection?.listening?.find(a => a.audio_id === ans.audio_id)
                  
                  return (
                    <div key={ans.audio_id + taskIdx} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
                      <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Audio Task {taskIdx + 1}
                        </h3>
                        {audioTask && audioTask.audio_url && (
                          <audio controls className="w-full mt-2">
                            <source src={audioTask.audio_url} type="audio/mpeg" />
                            Your browser does not support the audio element.
                          </audio>
                        )}
                      </div>
                      <div className="space-y-4">
                        {ans.answers.map((answer, qIdx) => {
                          const question = findQuestion(answer.mcq_id)
                          const isCorrect = question && answer.selected_option === question.correct_option
                          
                          return (
                            <div key={answer.mcq_id + qIdx} className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-700">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                                      Question {qIdx + 1}
                                    </span>
                                    {isCorrect ? (
                                      <Badge variant="default" className="bg-green-600 text-white">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Correct
                                      </Badge>
                                    ) : (
                                      <Badge variant="default" className="bg-red-600 text-white">
                                        <XCircle className="w-3 h-3 mr-1" />
                                        Incorrect
                                      </Badge>
                                    )}
                                  </div>
                                  {question ? (
                                    <>
                                      <p className="text-base font-medium text-gray-900 dark:text-white mb-3">
                                        {question.question}
                                      </p>
                                      <div className="space-y-2">
                                        {question.options.map((option, optIdx) => {
                                          const isSelected = optIdx === answer.selected_option
                                          const isCorrectOption = optIdx === question.correct_option
                                          
                                          return (
                                            <div
                                              key={optIdx}
                                              className={`p-3 rounded-lg border-2 ${
                                                isCorrectOption
                                                  ? "bg-green-50 dark:bg-green-900/20 border-green-400 dark:border-green-600"
                                                  : isSelected
                                                  ? "bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-600"
                                                  : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                                              }`}
                                            >
                                              <div className="flex items-center gap-2">
                                                {isCorrectOption && (
                                                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                                                )}
                                                {isSelected && !isCorrectOption && (
                                                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                                                )}
                                                <span className={`flex-1 ${
                                                  isCorrectOption
                                                    ? "font-semibold text-green-900 dark:text-green-100"
                                                    : isSelected
                                                    ? "font-medium text-red-900 dark:text-red-100"
                                                    : "text-gray-700 dark:text-gray-300"
                                                }`}>
                                                  {String.fromCharCode(65 + optIdx)}. {option}
                                                </span>
                                                {isCorrectOption && (
                                                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 dark:bg-green-900/50 dark:text-green-300 text-xs">
                                                    Correct Answer
                                                  </Badge>
                                                )}
                                                {isSelected && !isCorrectOption && (
                                                  <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300 dark:bg-red-900/50 dark:text-red-300 text-xs">
                                                    Your Answer
                                                  </Badge>
                                                )}
                                              </div>
                                            </div>
                                          )
                                        })}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                      <p>Question ID: {answer.mcq_id}</p>
                                      <p>Selected Option: {answer.selected_option}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No answers available for this section.
              </p>
            )}
          </div>
        )}

        {/* Reading Section */}
        {result && !loading && result.reading && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-purple-600 dark:text-purple-400 flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
                Reading Section
              </h2>
              <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg px-4 py-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Score: </span>
                <span className="text-lg font-bold text-purple-700 dark:text-purple-400">
                  {result.reading.score ?? "N/A"} / {result.reading.total ?? "N/A"}
                </span>
              </div>
            </div>
            
            {result.reading.answers && result.reading.answers.length > 0 ? (
              <div className="space-y-6">
                {result.reading.answers.map((ans, paraIdx) => {
                  const readingSection = assessment?.sections?.find(s => 
                    s.reading?.some(p => p.paragraph_id === ans.paragraph_id)
                  )
                  const paragraph = readingSection?.reading?.find(p => p.paragraph_id === ans.paragraph_id)
                  
                  return (
                    <div key={ans.paragraph_id + paraIdx} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
                      <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Paragraph {paraIdx + 1}
                        </h3>
                        {paragraph && paragraph.paragraph && (
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mt-3">
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                              {paragraph.paragraph}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="space-y-4">
                        {ans.answers.map((answer, qIdx) => {
                          const question = findQuestion(answer.mcq_id)
                          const isCorrect = question && answer.selected_option === question.correct_option
                          
                          return (
                            <div key={answer.mcq_id + qIdx} className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-700">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                                      Question {qIdx + 1}
                                    </span>
                                    {isCorrect ? (
                                      <Badge variant="default" className="bg-green-600 text-white">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Correct
                                      </Badge>
                                    ) : (
                                      <Badge variant="default" className="bg-red-600 text-white">
                                        <XCircle className="w-3 h-3 mr-1" />
                                        Incorrect
                                      </Badge>
                                    )}
                                  </div>
                                  {question ? (
                                    <>
                                      <p className="text-base font-medium text-gray-900 dark:text-white mb-3">
                                        {question.question}
                                      </p>
                                      <div className="space-y-2">
                                        {question.options.map((option, optIdx) => {
                                          const isSelected = optIdx === answer.selected_option
                                          const isCorrectOption = optIdx === question.correct_option
                                          
                                          return (
                                            <div
                                              key={optIdx}
                                              className={`p-3 rounded-lg border-2 ${
                                                isCorrectOption
                                                  ? "bg-green-50 dark:bg-green-900/20 border-green-400 dark:border-green-600"
                                                  : isSelected
                                                  ? "bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-600"
                                                  : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                                              }`}
                                            >
                                              <div className="flex items-center gap-2">
                                                {isCorrectOption && (
                                                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                                                )}
                                                {isSelected && !isCorrectOption && (
                                                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                                                )}
                                                <span className={`flex-1 ${
                                                  isCorrectOption
                                                    ? "font-semibold text-green-900 dark:text-green-100"
                                                    : isSelected
                                                    ? "font-medium text-red-900 dark:text-red-100"
                                                    : "text-gray-700 dark:text-gray-300"
                                                }`}>
                                                  {String.fromCharCode(65 + optIdx)}. {option}
                                                </span>
                                                {isCorrectOption && (
                                                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 dark:bg-green-900/50 dark:text-green-300 text-xs">
                                                    Correct Answer
                                                  </Badge>
                                                )}
                                                {isSelected && !isCorrectOption && (
                                                  <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300 dark:bg-red-900/50 dark:text-red-300 text-xs">
                                                    Your Answer
                                                  </Badge>
                                                )}
                                              </div>
                                            </div>
                                          )
                                        })}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                      <p>Question ID: {answer.mcq_id}</p>
                                      <p>Selected Option: {answer.selected_option}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No answers available for this section.
              </p>
            )}
          </div>
        )}

        {/* Writing Section */}
        {result && !loading && result.writing && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-400 flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-600 rounded-full"></span>
                Writing Section
              </h2>
              <div className="bg-orange-100 dark:bg-orange-900/30 rounded-lg px-4 py-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Score: </span>
                <span className="text-lg font-bold text-orange-700 dark:text-orange-400">
                  {result.writing?.score ?? "N/A"} / {result.writing?.total ?? "N/A"}
                </span>
              </div>
            </div>
            
            {result.writing.submissions && result.writing.submissions.length > 0 ? (
              <div className="space-y-6">
                {result.writing.submissions.map((submission, idx) => {
                  const task = findWritingTask(submission.task_id)
                  
                  return (
                    <div key={submission.id + idx} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
                      <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Writing Task {task?.task_number || idx + 1}
                        </h3>
                        {task && (
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mt-3">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <strong>Prompt:</strong>
                            </p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                              {task.prompt}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-700">
                          <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <strong>Student's Response:</strong>
                            </p>
                            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {submission.student_text}
                              </p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide mb-1">
                                Max Score
                              </p>
                              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                                {submission.max_score}
                              </p>
                            </div>
                            <div className={`rounded-lg p-4 border ${
                              submission.teacher_score !== null && submission.teacher_score !== undefined
                                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700"
                                : "bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700"
                            }`}>
                              <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
                                submission.teacher_score !== null && submission.teacher_score !== undefined
                                  ? "text-green-700 dark:text-green-400"
                                  : "text-gray-700 dark:text-gray-400"
                              }`}>
                                Teacher Score
                              </p>
                              <p className={`text-2xl font-bold ${
                                submission.teacher_score !== null && submission.teacher_score !== undefined
                                  ? "text-green-700 dark:text-green-400"
                                  : "text-gray-500 dark:text-gray-400"
                              }`}>
                                {submission.teacher_score !== null && submission.teacher_score !== undefined
                                  ? submission.teacher_score
                                  : "Pending"}
                              </p>
                            </div>
                          </div>
                          
                          {submission.teacher_feedback && (
                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <strong>Teacher Feedback:</strong>
                              </p>
                              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 border border-yellow-200 dark:border-yellow-700">
                                <p className="text-sm text-yellow-900 dark:text-yellow-100 leading-relaxed">
                                  {submission.teacher_feedback}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No submissions available for this section.
              </p>
            )}
          </div>
        )}

        {/* Speaking Section */}
        {result && !loading && assessment && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                Speaking Section
              </h2>
              <div className="bg-green-100 dark:bg-green-900/30 rounded-lg px-4 py-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Score: </span>
                <span className="text-lg font-bold text-green-700 dark:text-green-400">
                  {result.speaking?.score ?? 0} / {result.speaking?.total ?? 0}
                </span>
              </div>
            </div>
            
            {/* Get speaking section from assessment */}
            {assessment.sections && assessment.sections.length > 0 && (() => {
              const speakingSection = assessment.sections.find(s => s.speaking && s.speaking.length > 0)
              return speakingSection && speakingSection.speaking && speakingSection.speaking.length > 0 ? (
                <div className="space-y-6">
                  {speakingSection.speaking.map((task, idx) => {
                    const submission = result.speaking?.submissions?.find(s => s.task_id === task.task_id)
                    // If submission exists but teacher_score === null, but score in total is present, show 0 if not attempted, otherwise show teacher_score, don't show Pending if score is present

                    const teacherScoreDisplay = (() => {
                      // If no submission or not attempted, show "Pending" (later fallback to "Not attempted")
                      if (!submission) return null
                      // If marks is a number (including 0), show that
                      if (
                        typeof submission.marks === "number" &&
                        !isNaN(submission.marks)
                      ) {
                        return submission.marks
                      }
                      // Else fallback Pending
                      return "Pending"
                    })()

                    return (
                      <div key={task.task_id || idx} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-5 border border-gray-200 dark:border-gray-700">
                        <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Speaking Task {task.task_number}
                          </h3>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mt-3">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <strong>Prompt:</strong>
                            </p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                              {task.prompt}
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          {submission ? (
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-700">
                              {submission.audio_url && (
                                <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <strong>Student's Recording:</strong>
                                  </p>
                                  <audio controls className="w-full">
                                    <source src={submission.audio_url} type="audio/mpeg" />
                                    Your browser does not support the audio element.
                                  </audio>
                                </div>
                              )}
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide mb-1">
                                    Max Score
                                  </p>
                                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                                    {submission.max_score}
                                  </p>
                                </div>
                                <div className={`rounded-lg p-4 border ${
                                  teacherScoreDisplay !== null && teacherScoreDisplay !== "Pending"
                                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700"
                                    : "bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700"
                                }`}>
                                  <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
                                    teacherScoreDisplay !== null && teacherScoreDisplay !== "Pending"
                                      ? "text-green-700 dark:text-green-400"
                                      : "text-gray-700 dark:text-gray-400"
                                  }`}>
                                    Teacher Score
                                  </p>
                                  <p className={`text-2xl font-bold ${
                                    teacherScoreDisplay !== null && teacherScoreDisplay !== "Pending"
                                      ? "text-green-700 dark:text-green-400"
                                      : "text-gray-500 dark:text-gray-400"
                                  }`}>
                                    {teacherScoreDisplay !== null
                                      ? (teacherScoreDisplay !== "Pending" ? teacherScoreDisplay : "Pending")
                                      : "Pending"}
                                  </p>
                                </div>
                              </div>
                              
                              {submission.feedback && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <strong>Teacher Feedback:</strong>
                                  </p>
                                  <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 border border-yellow-200 dark:border-yellow-700">
                                    <p className="text-sm text-yellow-900 dark:text-yellow-100 leading-relaxed">
                                      {submission.feedback}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-700">
                              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                <strong>Status:</strong> Not attempted
                              </p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide mb-1">
                                    Max Score
                                  </p>
                                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                                    {task.max_score}
                                  </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-400 uppercase tracking-wide mb-1">
                                    Score Obtained
                                  </p>
                                  <p className="text-2xl font-bold text-gray-500 dark:text-gray-400">
                                    0
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No speaking tasks available for this assessment.
                </p>
              )
            })()}
          </div>
        )}
      </div>
    </div>
  )
}
