"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  X,
  FileText,
  Upload,
  Volume2,
  Trash2,
  Plus,
  BookOpen,
  Pen
} from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

// Types
interface AssessmentData {
  title: string
  description: string
  course_id: string
  level: string
  duration: number
  total_score: number
  passing_score: number
}

interface Section {
  id: string
  title: string
  description: string
  mcqs: MCQQuestion[]
  listening: ListeningQuestion[]
  reading: ReadingQuestion[]
  writing: WritingTask[]
}

interface MCQQuestion {
  question_text: string
  options: { option_text: string; is_correct: boolean }[]
  marks: number
  audio_url?: string
}

interface ListeningQuestion {
  id?: string
  audio_url: string
  filename: string
  mcqs: { question: string; options: string[]; correct_option: number }[]
}

interface ReadingQuestion {
  id?: string
  paragraph: string
  mcqs: { question: string; options: string[]; correct_option: number }[]
}

interface WritingTask {
  id?: string
  task_number: number
  prompt: string
  max_score: number
}

// Utility for dark mode
function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ")
}

export default function CreateAssignmentPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({
    title: "",
    description: "",
    course_id: "",
    level: "beginner",
    duration: 60,
    total_score: 100,
    passing_score: 50,
  })
  const [assessmentId, setAssessmentId] = useState("")
  const [sections, setSections] = useState<Section[]>([])
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)
  const [courses, setCourses] = useState<any[]>([])

  // Dialog states
  const [showSectionDialog, setShowSectionDialog] = useState(false)
  const [showMCQDialog, setShowMCQDialog] = useState(false)
  const [showListeningDialog, setShowListeningDialog] = useState(false)
  const [showReadingDialog, setShowReadingDialog] = useState(false)
  const [showWritingDialog, setShowWritingDialog] = useState(false)

  // Form states for dialogs
  const [newSection, setNewSection] = useState({ title: "", description: "" })
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [mcqQuestions, setMcqQuestions] = useState([
    { question: "", options: ["", "", "", ""], correct_option: 0, marks: 1 }
  ])
  const [listeningMCQs, setListeningMCQs] = useState([
    { question: "", options: ["", "", "", ""], correct_option: 0 }
  ])
  const [readingData, setReadingData] = useState({
    paragraph: "",
    mcqs: [{ question: "", options: ["", "", "", ""], correct_option: 0 }]
  })
  const [writingTask, setWritingTask] = useState({
    task_number: 1,
    prompt: "",
    max_score: 7
  })
  const [writingTasks, setWritingTasks] = useState<WritingTask[]>([])

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("access_token")
        const response = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          }
        })
        if (response.ok) {
          const data = await response.json()
          setCourses(data.courses || [])
        }
      } catch (err) {
        console.error("Error fetching courses:", err)
      }
    }
    fetchCourses()
  }, [])

  const handleAssessmentChange = (field: string, value: any) => {
    setAssessmentData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleCreateAssessment = async () => {
    if (!assessmentData.title || !assessmentData.course_id) {
      setError("Title and Course are required")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const response = await fetch(`${API_BASE_URL}/assessments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(assessmentData),
      })
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || "Failed to create assessment")
      }
      const data = await response.json()
      setAssessmentId(data.assessment.id)
      setSections([])
      setStep(2)
      setSuccess("Assessment created successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating assessment")
    } finally {
      setLoading(false)
    }
  }

  const handleAddSection = async () => {
    if (!newSection.title) {
      setError("Section title is required")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/assessments/sections`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          assessment_id: assessmentId,
          title: newSection.title,
          description: newSection.description,
        }),
      })
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || "Failed to create section")
      }
      const data = await response.json()
      const newSectionObj: Section = {
        id: data.section.id,
        title: newSection.title,
        description: newSection.description,
        mcqs: [],
        listening: [],
        reading: [],
        writing: []
      }
      setSections(prev => [...prev, newSectionObj])
      setNewSection({ title: "", description: "" })
      setShowSectionDialog(false)
      setSuccess("Section added successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding section")
    } finally {
      setLoading(false)
    }
  }

  const handleParseMCQCSV = async () => {
    if (!csvFile) {
      setError("Please select a CSV file")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const formData = new FormData()
      formData.append("file", csvFile)
      
      // Step 1: Parse CSV
      const parseResponse = await fetch(`${API_BASE_URL}/assessments/parse-mcq-csv`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData,
      })
      if (!parseResponse.ok) {
        const errData = await parseResponse.json()
        throw new Error(errData.detail || "Failed to parse CSV")
      }
      const parseData = await parseResponse.json()
      
      // Step 2: Save each question to database with marks
      const sectionId = sections[currentSectionIndex].id
      const addedQuestions = []
      
      for (const question of parseData.questions) {
        const saveResponse = await fetch(`${API_BASE_URL}/assessments/sections/mcqs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            section_id: sectionId,
            question_text: question.question_text,
            options: question.options,
            marks: question.marks
          }),
        })
        
        if (!saveResponse.ok) {
          const errData = await saveResponse.json()
          throw new Error(errData.detail || "Failed to save question with marks")
        }
        
        const savedQuestion = await saveResponse.json()
        addedQuestions.push(savedQuestion.question || question)
      }
      
      // Step 3: Update UI with saved questions
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].mcqs.push(...addedQuestions)
        return updated
      })
      
      setCsvFile(null)
      setShowMCQDialog(false)
      setSuccess(`${parseData.total_questions} MCQs added successfully! Total marks: ${parseData.total_marks}`)
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error parsing CSV")
    } finally {
      setLoading(false)
    }
  }

  const handleAddMCQQuestions = async () => {
    if (!mcqQuestions.length || !mcqQuestions.some(q => q.question.trim())) {
      setError("Please add at least one MCQ question")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const sectionId = sections[currentSectionIndex].id
      const questionsToAdd = mcqQuestions
        .filter(q => q.question.trim())
        .map(q => ({
          question_text: q.question,
          options: q.options.map((opt, idx) => ({
            option_text: opt,
            is_correct: idx === q.correct_option
          })),
          marks: q.marks || 1
        }))
      const addedQuestions = []
      for (const question of questionsToAdd) {
        const response = await fetch(`${API_BASE_URL}/assessments/sections/mcqs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            section_id: sectionId,
            ...question
          }),
        })
        if (!response.ok) {
          const errData = await response.json()
          throw new Error(errData.detail || "Failed to add MCQ question")
        }
        const data = await response.json()
        addedQuestions.push(data.question || question)
      }
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].mcqs.push(...addedQuestions)
        return updated
      })
      setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0, marks: 1 }])
      setShowMCQDialog(false)
      setSuccess(`${addedQuestions.length} MCQ question(s) added successfully!`)
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding MCQ questions")
    } finally {
      setLoading(false)
    }
  }

  const handleUploadAudioWithMCQs = async () => {
    if (!audioFile || listeningMCQs.length === 0) {
      setError("Please select audio file and add at least one MCQ")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const audioFormData = new FormData()
      audioFormData.append("file", audioFile)
      const sectionId = sections[currentSectionIndex].id
      const audioResponse = await fetch(`${API_BASE_URL}/assessments/sections/audio?section_id=${sectionId}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: audioFormData,
      })
      if (!audioResponse.ok) {
        const errData = await audioResponse.json()
        throw new Error(errData.detail || "Failed to upload audio")
      }
      const audioData = await audioResponse.json()
      const mcqResponse = await fetch(`${API_BASE_URL}/assessments/sections/audio/mcqs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          audio_id: audioData.audio_id,
          mcqs: listeningMCQs,
        }),
      })
      if (!mcqResponse.ok) {
        const errData = await mcqResponse.json()
        throw new Error(errData.detail || "Failed to add MCQs")
      }
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].listening.push({
          id: audioData.audio_id,
          audio_url: audioData.audio_url,
          filename: audioData.file_name,
          mcqs: listeningMCQs,
        })
        return updated
      })
      setAudioFile(null)
      setListeningMCQs([{ question: "", options: ["", "", "", ""], correct_option: 0 }])
      setShowListeningDialog(false)
      setSuccess("Audio and MCQs added successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error uploading audio")
    } finally {
      setLoading(false)
    }
  }

  const handleAddReadingSection = async () => {
    if (!readingData.paragraph || readingData.mcqs.length === 0) {
      setError("Please add paragraph and at least one MCQ")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const response = await fetch(`${API_BASE_URL}/assessments/sections/reading`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          section_id: sections[currentSectionIndex].id,
          paragraph: readingData.paragraph,
          mcqs: readingData.mcqs,
        }),
      })
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || "Failed to add reading section")
      }
      const data = await response.json()
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].reading.push({
          id: data.paragraph_id,
          paragraph: readingData.paragraph,
          mcqs: readingData.mcqs,
        })
        return updated
      })
      setReadingData({ paragraph: "", mcqs: [{ question: "", options: ["", "", "", ""], correct_option: 0 }] })
      setShowReadingDialog(false)
      setSuccess("Reading section added successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding reading section")
    } finally {
      setLoading(false)
    }
  }

  const handleAddWritingTask = async () => {
    if (!writingTask.prompt) {
      setError("Please enter a writing prompt")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const response = await fetch(`${API_BASE_URL}/assessments/sections/writing/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          section_id: sections[currentSectionIndex].id,
          task_number: writingTask.task_number,
          prompt: writingTask.prompt,
          max_score: writingTask.max_score,
        }),
      })
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || "Failed to add writing task")
      }
      const data = await response.json()
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].writing.push({
          id: data.task.id,
          ...writingTask,
        })
        return updated
      })
      setWritingTask({ task_number: 1, prompt: "", max_score: 7 })
      setShowWritingDialog(false)
      setSuccess("Writing task added successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding writing task")
    } finally {
      setLoading(false)
    }
  }

  const handleAddWritingTasks = async () => {
    if (!writingTasks.length || !writingTasks.some(t => t.prompt.trim())) {
      setError("Please enter at least one writing prompt")
      return
    }
    setLoading(true)
    setError("")
    try {
      const token = localStorage.getItem("access_token")
      const sectionId = sections[currentSectionIndex].id
      const addedTasks = []
      for (const task of writingTasks) {
        if (!task.prompt.trim()) continue
        const response = await fetch(`${API_BASE_URL}/assessments/sections/writing/tasks`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            section_id: sectionId,
            task_number: task.task_number,
            prompt: task.prompt,
            max_score: task.max_score,
          }),
        })
        if (!response.ok) {
          const errData = await response.json()
          throw new Error(errData.detail || `Failed to add writing task ${task.task_number}`)
        }
        const data = await response.json()
        addedTasks.push({
          id: data.task.id,
          ...task,
        })
      }
      setSections(prev => {
        const updated = [...prev]
        updated[currentSectionIndex].writing.push(...addedTasks)
        return updated
      })
      setWritingTasks([])
      setShowWritingDialog(false)
      setSuccess(`${addedTasks.length} writing task(s) added successfully!`)
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding writing tasks")
    } finally {
      setLoading(false)
    }
  }

  const handleFinish = () => {
    setSuccess("Assessment created successfully!")
    setTimeout(() => {
      router.push(`/teacher/dashboard/assignments`)
    }, 1500)
  }

  // Wraps background/text colors with dark: alternatives.
  // If you want to use a color with a bright bg, set the appropriate dark: color.
  // You should consistently set both, for container bg and text, so dark mode always works.
  return (
    <div className="min-h-screen py-8 px-4 ">
      <div className="max-w-6xl mx-auto ">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/teacher/dashboard/assignments")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignments
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Create Assessment</h1>
        </div>

        {/* Error and Success Messages */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900 dark:text-red-200">Error</p>
              <p className="text-red-800 dark:text-red-100 text-sm">{error}</p>
            </div>
            <button onClick={() => setError("")} className="ml-auto text-red-600 dark:text-red-200 hover:text-red-700 dark:hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
            <div>
              <p className="font-semibold text-green-900 dark:text-green-200">Success</p>
              <p className="text-green-800 dark:text-green-100 text-sm">{success}</p>
            </div>
          </div>
        )}

        {/* Progress Indicator */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full text-white font-semibold",
              step >= 1 ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
            )}>1</div>
            <span className={cn(
              step >= 1 ? "text-gray-900 dark:text-gray-100 font-semibold" : "text-gray-500 dark:text-gray-400"
            )}>Assessment Details</span>
          </div>
          <div className={cn(
            "flex-1 h-1 mx-4",
            step >= 2 ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
          )} />
          <div className={cn(
            "flex items-center justify-center w-10 h-10 rounded-full text-white font-semibold",
            step >= 2 ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
          )}>2</div>
          <span className={cn(
            step >= 2 ? "text-gray-900 dark:text-gray-100 font-semibold" : "text-gray-500 dark:text-gray-400"
          )}>Sections & Questions</span>
        </div>

        {/* Step 1: Assessment Details */}
        {step === 1 && (
          <Card className="bg-white dark:bg-gray-800">
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <Label htmlFor="title" className="dark:text-gray-100">Assessment Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., IELTS Practice Test 1"
                    value={assessmentData.title}
                    onChange={(e) => handleAssessmentChange("title", e.target.value)}
                    className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <Label htmlFor="course" className="dark:text-gray-100">Course *</Label>
                  <Select value={assessmentData.course_id} onValueChange={value => handleAssessmentChange("course_id", value)}>
                    <SelectTrigger className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100">
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-900">
                      {courses.map(course => (
                        <SelectItem key={course.id} value={course.id} className="bg-white dark:bg-gray-900 dark:text-gray-100">
                          {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="level" className="dark:text-gray-100">Level</Label>
                    <Select value={assessmentData.level} onValueChange={value => handleAssessmentChange("level", value)}>
                      <SelectTrigger className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-900">
                        <SelectItem value="25%" className="bg-white dark:bg-gray-900 dark:text-gray-100">25%</SelectItem>
                        <SelectItem value="50%" className="bg-white dark:bg-gray-900 dark:text-gray-100">50%</SelectItem>
                        <SelectItem value="75%" className="bg-white dark:bg-gray-900 dark:text-gray-100">75%</SelectItem>
                        <SelectItem value="100%" className="bg-white dark:bg-gray-900 dark:text-gray-100">100%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="duration" className="dark:text-gray-100">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={assessmentData.duration}
                      onChange={e => handleAssessmentChange("duration", parseInt(e.target.value))}
                      className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="totalScore" className="dark:text-gray-100">Total Score</Label>
                    <Input
                      id="totalScore"
                      type="number"
                      value={assessmentData.total_score}
                      onChange={e => handleAssessmentChange("total_score", parseInt(e.target.value))}
                      className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <Label htmlFor="passingScore" className="dark:text-gray-100">Passing Score</Label>
                    <Input
                      id="passingScore"
                      type="number"
                      value={assessmentData.passing_score}
                      onChange={e => handleAssessmentChange("passing_score", parseInt(e.target.value))}
                      className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="dark:text-gray-100">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Optional description for this assessment"
                    value={assessmentData.description}
                    onChange={e => handleAssessmentChange("description", e.target.value)}
                    className="mt-2 min-h-24 bg-white dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>

                <Button
                  onClick={handleCreateAssessment}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                  {loading ? "Creating..." : "Continue to Sections"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Sections and Questions */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Add Section Button */}
            <Card className="bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                <Button
                  onClick={() => setShowSectionDialog(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Section
                </Button>
              </CardContent>
            </Card>

            {/* Sections List */}
            {sections.map((section, idx) => (
              <Card key={idx} className="overflow-hidden bg-white dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{section.title}</h3>
                      {section.description && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{section.description}</p>}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentSectionIndex(idx)}
                      className={cn(idx === currentSectionIndex ? "border-blue-600 text-blue-600 dark:border-blue-300 dark:text-blue-300" : "", "dark:bg-gray-700 dark:border-gray-600")}
                    >
                      {idx === currentSectionIndex ? "Editing" : "Edit"}
                    </Button>
                  </div>

                  {idx === currentSectionIndex && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-blue-200">MCQ Questions</span>
                          </div>
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">{section.mcqs.length}</p>
                        </div>

                        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Volume2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-purple-200">Listening</span>
                          </div>
                          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{section.listening.length}</p>
                        </div>

                        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <BookOpen className="w-4 h-4 text-green-600 dark:text-green-300" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-green-200">Reading</span>
                          </div>
                          <p className="text-2xl font-bold text-green-600 dark:text-green-300">{section.reading.length}</p>
                        </div>

                        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Pen className="w-4 h-4 text-orange-600 dark:text-orange-300" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-orange-200">Writing</span>
                          </div>
                          <p className="text-2xl font-bold text-orange-600 dark:text-orange-300">{section.writing.length}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Button
                          onClick={() => setShowMCQDialog(true)}
                          variant="outline"
                          className="border-blue-200 text-blue-600 dark:border-blue-300 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900"
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          Add MCQ Questions
                        </Button>

                        <Button
                          onClick={() => setShowListeningDialog(true)}
                          variant="outline"
                          className="border-purple-200 text-purple-600 dark:border-purple-400 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900"
                        >
                          <Volume2 className="w-4 h-4 mr-2" />
                          Add Listening
                        </Button>

                        <Button
                          onClick={() => setShowReadingDialog(true)}
                          variant="outline"
                          className="border-green-200 text-green-600 dark:border-green-300 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900"
                        >
                          <BookOpen className="w-4 h-4 mr-2" />
                          Add Reading
                        </Button>

                        <Button
                          onClick={() => setShowWritingDialog(true)}
                          variant="outline"
                          className="border-orange-200 text-orange-600 dark:border-orange-300 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900"
                        >
                          <Pen className="w-4 h-4 mr-2" />
                          Add Writing
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleFinish}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete Assessment
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add Section Dialog */}
      <Dialog open={showSectionDialog} onOpenChange={setShowSectionDialog}>
        <DialogContent className="bg-white dark:bg-gray-900" >
          <DialogHeader className="bg-white dark:bg-gray-900">
            <DialogTitle className="bg-white dark:bg-gray-900 dark:text-gray-100">Add New Section</DialogTitle>
          </DialogHeader>
          <DialogDescription className="bg-white dark:bg-gray-900 dark:text-gray-200">
            Add a new section to the assessment.
          </DialogDescription>
          <DialogContent className="bg-white dark:bg-gray-900">
            <div>
              <Label htmlFor="sectionTitle" className="dark:text-gray-100">Section Title *</Label>
              <Input
                id="sectionTitle"
                placeholder="e.g., Listening Section"
                value={newSection.title}
                onChange={(e) => setNewSection({ ...newSection, title: e.target.value })}
                className="mt-2 bg-white dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <Label htmlFor="sectionDesc" className="dark:text-gray-100">Description</Label>
              <Textarea
                id="sectionDesc"
                placeholder="Optional section description"
                value={newSection.description}
                onChange={(e) => setNewSection({ ...newSection, description: e.target.value })}
                className="mt-2 min-h-20 bg-white dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
          </DialogContent>
          <DialogFooter className="bg-white dark:bg-gray-900">
            <Button variant="outline" className="dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200" onClick={() => setShowSectionDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddSection} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {loading ? "Adding..." : "Add Section"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MCQ Dialog */}
      <Dialog open={showMCQDialog} onOpenChange={(open) => {
        setShowMCQDialog(open)
        if (!open) {
          setCsvFile(null)
          setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0, marks: 2 }])
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
          <DialogHeader className="bg-white dark:bg-gray-900">
            <DialogTitle className="bg-white dark:bg-gray-900 dark:text-gray-100">Add MCQ Questions</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* CSV Upload Section */}
            <div className="border-b pb-4 border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Option 1: Upload from CSV</h4>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    CSV Format: question_text, option_a, option_b, option_c, option_d, correct_answer (A/B/C/D), marks
                  </p>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded text-xs font-mono text-gray-700 dark:text-gray-200 mb-4 overflow-x-auto">
                    What is the capital of France?,Paris,London,Berlin,Madrid,A,1
                  </div>
                  <Label htmlFor="csvFile" className="dark:text-gray-100">Select CSV File *</Label>
                  <Input
                    id="csvFile"
                    type="file"
                    accept=".csv"
                    onChange={e => setCsvFile(e.target.files?.[0] || null)}
                    className="mt-2 bg-white dark:bg-gray-800 dark:text-gray-100"
                  />
                </div>
                <Button
                  onClick={handleParseMCQCSV}
                  disabled={loading || !csvFile}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                  {loading ? "Parsing..." : "Parse & Add from CSV"}
                </Button>
              </div>
            </div>

            {/* Individual Questions Section */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Option 2: Add Individual Questions</h4>
              <div className="space-y-4">
                {mcqQuestions.map((mcq, idx) => (
                  <Card key={idx} className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={`mcq-question-${idx}`} className="dark:text-gray-100">Question {idx + 1} *</Label>
                          {mcqQuestions.length > 1 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setMcqQuestions(mcqQuestions.filter((_, i) => i !== idx))}
                              className="text-red-600 dark:text-red-300 dark:bg-gray-700"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Remove
                            </Button>
                          )}
                        </div>
                        <Input
                          id={`mcq-question-${idx}`}
                          placeholder="Enter the question..."
                          value={mcq.question}
                          onChange={e => {
                            const updated = [...mcqQuestions]
                            updated[idx].question = e.target.value
                            setMcqQuestions(updated)
                          }}
                          className="bg-white dark:bg-gray-900 dark:text-gray-100"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          {mcq.options.map((opt, optIdx) => (
                            <Input
                              key={optIdx}
                              placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                              value={opt}
                              onChange={e => {
                                const updated = [...mcqQuestions]
                                updated[idx].options[optIdx] = e.target.value
                                setMcqQuestions(updated)
                              }}
                              className="bg-white dark:bg-gray-900 dark:text-gray-100"
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1">
                            <Label htmlFor={`mcq-correct-${idx}`} className="dark:text-gray-100">Correct Answer</Label>
                            <Select
                              value={mcq.correct_option.toString()}
                              onValueChange={val => {
                                const updated = [...mcqQuestions]
                                updated[idx].correct_option = parseInt(val)
                                setMcqQuestions(updated)
                              }}
                            >
                              <SelectTrigger className="bg-white dark:bg-gray-900 dark:text-gray-100 mt-2">
                                <SelectValue placeholder="Select correct answer" />
                              </SelectTrigger>
                              <SelectContent className="bg-white dark:bg-gray-900">
                                {mcq.options.map((_, optIdx) => (
                                  <SelectItem key={optIdx} value={optIdx.toString()} className="bg-white dark:bg-gray-900 dark:text-gray-100">
                                    Option {String.fromCharCode(65 + optIdx)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="w-32">
                            <Label htmlFor={`mcq-marks-${idx}`} className="dark:text-gray-100">Marks</Label>
                            <Input
                              id={`mcq-marks-${idx}`}
                              type="number"
                              min="1"
                              value={mcq.marks || 1}
                              onChange={e => {
                                const updated = [...mcqQuestions]
                                updated[idx].marks = parseInt(e.target.value) || 1
                                setMcqQuestions(updated)
                              }}
                              className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setMcqQuestions([...mcqQuestions, { question: "", options: ["", "", "", ""], correct_option: 0, marks: 1 }])}
                  className="w-full dark:bg-gray-800 dark:text-gray-100"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Another MCQ
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-900">
            <Button variant="outline" className="dark:bg-gray-800 dark:text-gray-100" onClick={() => {
              setShowMCQDialog(false)
              setCsvFile(null)
              setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0, marks: 1 }])
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddMCQQuestions}
              disabled={loading || !mcqQuestions.some(q => q.question.trim())}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {loading ? "Adding..." : "Add Questions"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Listening Dialog */}
      <Dialog open={showListeningDialog} onOpenChange={(open) => {
        setShowListeningDialog(open)
        if (!open) {
          setAudioFile(null)
          setListeningMCQs([{ question: "", options: ["", "", "", ""], correct_option: 0 }])
        }
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
          <DialogHeader className="bg-white dark:bg-gray-900">
            <DialogTitle className="bg-white dark:bg-gray-900 dark:text-gray-100">Add Listening Questions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="audioFile" className="dark:text-gray-100">Audio File *</Label>
              <Input
                id="audioFile"
                type="file"
                accept="audio/*"
                onChange={e => setAudioFile(e.target.files?.[0] || null)}
                className="mt-2 bg-white dark:bg-gray-800 dark:text-gray-100"
              />
              {audioFile && <p className="text-sm text-green-600 dark:text-green-300 mt-2">✓ {audioFile.name}</p>}
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">MCQs for this Audio</h4>
              <div className="space-y-4">
                {listeningMCQs.map((mcq, idx) => (
                  <Card key={idx} className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Input
                          placeholder="Question"
                          value={mcq.question}
                          onChange={e => {
                            const updated = [...listeningMCQs]
                            updated[idx].question = e.target.value
                            setListeningMCQs(updated)
                          }}
                          className="bg-white dark:bg-gray-900 dark:text-gray-100"
                        />
                        {mcq.options.map((opt, optIdx) => (
                          <Input
                            key={optIdx}
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                            value={opt}
                            onChange={e => {
                              const updated = [...listeningMCQs]
                              updated[idx].options[optIdx] = e.target.value
                              setListeningMCQs(updated)
                            }}
                            className="bg-white dark:bg-gray-900 dark:text-gray-100"
                          />
                        ))}
                        <Select
                          value={mcq.correct_option.toString()}
                          onValueChange={val => {
                            const updated = [...listeningMCQs]
                            updated[idx].correct_option = parseInt(val)
                            setListeningMCQs(updated)
                          }}
                        >
                          <SelectTrigger className="bg-white dark:bg-gray-900 dark:text-gray-100">
                            <SelectValue placeholder="Select correct answer" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-gray-900">
                            {mcq.options.map((_, optIdx) => (
                              <SelectItem key={optIdx} value={optIdx.toString()} className="bg-white dark:bg-gray-900 dark:text-gray-100">
                                Option {String.fromCharCode(65 + optIdx)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {listeningMCQs.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setListeningMCQs(listeningMCQs.filter((_, i) => i !== idx))}
                            className="text-red-600 dark:text-red-300 dark:bg-gray-700"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={() => setListeningMCQs([...listeningMCQs, { question: "", options: ["", "", "", ""], correct_option: 0 }])}
                className="w-full mt-3 dark:bg-gray-800 dark:text-gray-100"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Another MCQ
              </Button>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-900">
            <Button variant="outline" className="dark:bg-gray-800 dark:text-gray-100" onClick={() => {
              setShowListeningDialog(false)
              setAudioFile(null)
              setListeningMCQs([{ question: "", options: ["", "", "", ""], correct_option: 0 }])
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleUploadAudioWithMCQs}
              disabled={loading || !audioFile || !listeningMCQs.some(m => m.question.trim())}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
              {loading ? "Uploading..." : "Upload & Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reading Dialog */}
      <Dialog open={showReadingDialog} onOpenChange={(open) => {
        setShowReadingDialog(open)
        if (!open) {
          setReadingData({ paragraph: "", mcqs: [{ question: "", options: ["", "", "", ""], correct_option: 0 }] })
        }
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
          <DialogHeader className="bg-white dark:bg-gray-900">
            <DialogTitle className="bg-white dark:bg-gray-900 dark:text-gray-100">Add Reading Section</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="paragraph" className="dark:text-gray-100">Reading Paragraph *</Label>
              <Textarea
                id="paragraph"
                placeholder="Enter the reading passage here..."
                value={readingData.paragraph}
                onChange={e => setReadingData({ ...readingData, paragraph: e.target.value })}
                className="mt-2 min-h-32 bg-white dark:bg-gray-800 dark:text-gray-100"
              />
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">MCQs for this Passage</h4>
              <div className="space-y-4">
                {readingData.mcqs.map((mcq, idx) => (
                  <Card key={idx} className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Input
                          placeholder="Question"
                          value={mcq.question}
                          onChange={e => {
                            const updated = [...readingData.mcqs]
                            updated[idx].question = e.target.value
                            setReadingData({ ...readingData, mcqs: updated })
                          }}
                          className="bg-white dark:bg-gray-900 dark:text-gray-100"
                        />
                        {mcq.options.map((opt, optIdx) => (
                          <Input
                            key={optIdx}
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                            value={opt}
                            onChange={e => {
                              const updated = [...readingData.mcqs]
                              updated[idx].options[optIdx] = e.target.value
                              setReadingData({ ...readingData, mcqs: updated })
                            }}
                            className="bg-white dark:bg-gray-900 dark:text-gray-100"
                          />
                        ))}
                        <Select
                          value={mcq.correct_option.toString()}
                          onValueChange={val => {
                            const updated = [...readingData.mcqs]
                            updated[idx].correct_option = parseInt(val)
                            setReadingData({ ...readingData, mcqs: updated })
                          }}
                        >
                          <SelectTrigger className="bg-white dark:bg-gray-900 dark:text-gray-100">
                            <SelectValue placeholder="Select correct answer" />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-gray-900">
                            {mcq.options.map((_, optIdx) => (
                              <SelectItem key={optIdx} value={optIdx.toString()} className="bg-white dark:bg-gray-900 dark:text-gray-100">
                                Option {String.fromCharCode(65 + optIdx)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {readingData.mcqs.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setReadingData({ ...readingData, mcqs: readingData.mcqs.filter((_, i) => i !== idx) })}
                            className="text-red-600 dark:text-red-300 dark:bg-gray-700"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={() => setReadingData({ ...readingData, mcqs: [...readingData.mcqs, { question: "", options: ["", "", "", ""], correct_option: 0 }] })}
                className="w-full mt-3 dark:bg-gray-800 dark:text-gray-100"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Another MCQ
              </Button>
            </div>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-900">
            <Button variant="outline" className="dark:bg-gray-800 dark:text-gray-100" onClick={() => {
              setShowReadingDialog(false)
              setReadingData({ paragraph: "", mcqs: [{ question: "", options: ["", "", "", ""], correct_option: 0 }] })
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddReadingSection}
              disabled={loading || !readingData.paragraph.trim() || !readingData.mcqs.some(m => m.question.trim())}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
              {loading ? "Saving..." : "Save Reading"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Writing Dialog */}
      <Dialog open={showWritingDialog} onOpenChange={(open) => {
        setShowWritingDialog(open)
        if (open && writingTasks.length === 0) {
          setWritingTasks([{ task_number: 1, prompt: "", max_score: 7 }])
        } else if (!open) {
          setWritingTasks([])
        }
      }}>
        <DialogContent className="bg-white dark:bg-gray-900">
          <DialogHeader className="bg-white dark:bg-gray-900">
            <DialogTitle className="bg-white dark:bg-gray-900 dark:text-gray-100">Add Writing Tasks</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {writingTasks.map((task, idx) => (
              <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded p-4 mb-2 bg-gray-50 dark:bg-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor={`taskNumber-${idx}`} className="dark:text-gray-100">Task Number</Label>
                  {writingTasks.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 dark:text-red-300 ml-2"
                      title="Remove Task"
                      onClick={() => {
                        setWritingTasks(writingTasks.filter((_, i) => i !== idx))
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <Select
                  value={task.task_number?.toString() || ""}
                  onValueChange={val => {
                    const newTasks = [...writingTasks];
                    newTasks[idx] = { ...newTasks[idx], task_number: parseInt(val) }
                    setWritingTasks(newTasks)
                  }}
                >
                  <SelectTrigger className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-900">
                    <SelectItem value="1" className="bg-white dark:bg-gray-900 dark:text-gray-100">Task 1</SelectItem>
                    <SelectItem value="2" className="bg-white dark:bg-gray-900 dark:text-gray-100">Task 2</SelectItem>
                    <SelectItem value="13" className="bg-white dark:bg-gray-900 dark:text-gray-100">Task 13</SelectItem>
                    <SelectItem value="14" className="bg-white dark:bg-gray-900 dark:text-gray-100">Task 14</SelectItem>
                  </SelectContent>
                </Select>

                <div className="mt-4">
                  <Label htmlFor={`prompt-${idx}`} className="dark:text-gray-100">Writing Prompt *</Label>
                  <Textarea
                    id={`prompt-${idx}`}
                    placeholder="Enter the writing task prompt..."
                    value={task.prompt || ""}
                    onChange={e => {
                      const newTasks = [...writingTasks]
                      newTasks[idx] = { ...newTasks[idx], prompt: e.target.value }
                      setWritingTasks(newTasks)
                    }}
                    className="mt-2 min-h-24 bg-white dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>

                <div className="mt-4">
                  <Label htmlFor={`maxScore-${idx}`} className="dark:text-gray-100">Max Score</Label>
                  <Input
                    id={`maxScore-${idx}`}
                    type="number"
                    min="1"
                    value={task.max_score || 7}
                    onChange={e => {
                      const newTasks = [...writingTasks]
                      newTasks[idx] = { ...newTasks[idx], max_score: parseInt(e.target.value) || 7 }
                      setWritingTasks(newTasks)
                    }}
                    className="mt-2 bg-white dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            ))}
            <Button
              variant="outline"
              className="w-full dark:bg-gray-800 dark:text-gray-100"
              onClick={() => setWritingTasks([
                ...writingTasks,
                { task_number: 1, prompt: "", max_score: 7 }
              ])}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Another Task
            </Button>
          </div>
          <DialogFooter className="bg-white dark:bg-gray-900">
            <Button variant="outline" className="dark:bg-gray-800 dark:text-gray-100" onClick={() => {
              setShowWritingDialog(false)
              setWritingTasks([])
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddWritingTasks}
              disabled={loading || !writingTasks.some(t => t.prompt?.trim())}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              {loading ? "Adding..." : "Add Tasks"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}