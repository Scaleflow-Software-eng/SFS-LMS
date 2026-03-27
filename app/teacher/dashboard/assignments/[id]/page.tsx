"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  FileText,
  Clock,
  Award,
  Target,
  Volume2,
  BookOpen,
  PenTool,
  ChevronDown,
  ChevronUp,
  Edit,
  Trash2,
  X,
  Plus,
  CheckCircle
} from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

interface MCQ {
  id: string
  question?: string
  question_text?: string
  options: string[]
  marks?: number
  correct_option?: number
  audio_id?: string
  audio_url?: string
}

interface ListeningItem {
  audio_id: string
  audio_url: string
  filename: string
  file_size?: number
  mcqs: MCQ[]
}

interface ReadingItem {
  paragraph_id: string
  paragraph?: string
  mcqs: MCQ[]
}

interface WritingItem {
  id: string
  task_number?: number
  prompt?: string
  max_score?: number
}

interface SpeakingItem {
  id: string
  task_number?: number
  prompt?: string
  max_score?: number
  submissions?: SpeakingSubmissionItem[]
}

interface SpeakingSubmissionItem {
  id: string
  task_id: string
  student_id: string
  marks?: number
  feedback?: string
  status?: string
  graded_by?: string
  created_at?: string
  updated_at?: string
}

interface Section {
  id: string
  assessment_id: string
  title: string
  description?: string
  listening: ListeningItem[]
  reading: ReadingItem[]
  writing: WritingItem[]
  speaking: SpeakingItem[]
  created_at?: string
  updated_at?: string
}

interface Assessment {
  id: string
  title: string
  description?: string
  course_id: string
  level: string
  duration: number
  total_score: number
  passing_score: number
  created_by?: string
  status?: string
  created_at?: string
  updated_at?: string
  sections?: Section[]
}

interface Course {
  id: string
  title: string
}

export default function AssessmentDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const assessmentId = Array.isArray(params?.id) ? params.id[0] : (params?.id as string | undefined)

  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  // ✅ FIX: Start loading=true so the spinner shows immediately on mount,
  //    preventing a flash of empty/error state before assessmentId resolves.
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())

  // Section Type Selection Dialog
  const [showSectionTypeDialog, setShowSectionTypeDialog] = useState(false)
  const [selectedSectionType, setSelectedSectionType] = useState<"audio" | "reading" | "writing" | "speaking" | null>(null)

  // Audio Section State
  const [showAudioDialog, setShowAudioDialog] = useState(false)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [audioTitle, setAudioTitle] = useState("")
  const [audioDescription, setAudioDescription] = useState("")
  const [audioMCQs, setAudioMCQs] = useState<Array<{question: string, options: [string, string, string, string], correct_option: number}>>([])
  const [uploadingAudio, setUploadingAudio] = useState(false)

  // Reading Section State
  const [showReadingDialog, setShowReadingDialog] = useState(false)
  const [readingTitle, setReadingTitle] = useState("")
  const [readingDescription, setReadingDescription] = useState("")
  const [readingParagraph, setReadingParagraph] = useState("")
  const [readingMCQs, setReadingMCQs] = useState<Array<{question: string, options: [string, string, string, string], correct_option: number}>>([])
  const [creatingReading, setCreatingReading] = useState(false)

  // Writing Section State
  const [showWritingDialog, setShowWritingDialog] = useState(false)
  const [writingTitle, setWritingTitle] = useState("")
  const [writingDescription, setWritingDescription] = useState("")
  const [writingTaskNumber, setWritingTaskNumber] = useState<13 | 14>(13)
  const [writingPrompt, setWritingPrompt] = useState("")
  const [writingMaxScore, setWritingMaxScore] = useState(7)
  const [creatingWriting, setCreatingWriting] = useState(false)

  // Speaking Section State
  const [showSpeakingDialog, setShowSpeakingDialog] = useState(false)
  const [speakingTitle, setSpeakingTitle] = useState("")
  const [speakingDescription, setSpeakingDescription] = useState("")
  const [speakingTaskNumber, setSpeakingTaskNumber] = useState(1)
  const [speakingPrompt, setSpeakingPrompt] = useState("")
  const [speakingMaxScore, setSpeakingMaxScore] = useState(9)
  const [creatingSpeaking, setCreatingSpeaking] = useState(false)

  // Speaking Grading State
  const [showSpeakingGradingDialog, setShowSpeakingGradingDialog] = useState(false)
  const [selectedSpeakingTask, setSelectedSpeakingTask] = useState<SpeakingItem | null>(null)
  const [selectedStudentForGrading, setSelectedStudentForGrading] = useState<string | null>(null)
  const [gradingMarks, setGradingMarks] = useState(0)
  const [gradingFeedback, setGradingFeedback] = useState("")
  const [gradingSpeaking, setGradingSpeaking] = useState(false)

  const [deletingAssessment, setDeletingAssessment] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [dialogError, setDialogError] = useState("")

  // MCQ Addition State
  const [showAddAudioMCQDialog, setShowAddAudioMCQDialog] = useState(false)
  const [showAddReadingMCQDialog, setShowAddReadingMCQDialog] = useState(false)
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null)
  const [selectedReadingId, setSelectedReadingId] = useState<string | null>(null)
  const [mcqQuestions, setMcqQuestions] = useState<Array<{
    question: string
    options: [string, string, string, string]
    correct_option: number
    marks?: number
  }>>([{ question: "", options: ["", "", "", ""], correct_option: 0, marks: 1 }])
  const [addingMCQs, setAddingMCQs] = useState(false)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [parsingCSV, setParsingCSV] = useState(false)
  const [showCSVOption, setShowCSVOption] = useState(false)

  // Add-to-existing-section state
  const [selectedSectionIdForAudio, setSelectedSectionIdForAudio] = useState<string | null>(null)
  const [selectedSectionIdForReading, setSelectedSectionIdForReading] = useState<string | null>(null)
  const [selectedSectionIdForWriting, setSelectedSectionIdForWriting] = useState<string | null>(null)
  const [selectedSectionIdForSpeaking, setSelectedSectionIdForSpeaking] = useState<string | null>(null)

  const getToken = () =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("authToken") ||
    ""

  const fetchCourses = useCallback(async () => {
    try {
      const token = getToken()
      if (!token) return
      const response = await fetch(`${API_BASE_URL}/courses`, {
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setCourses(data.courses || [])
      }
    } catch (err) {
      console.error("Error fetching courses:", err)
    }
  }, [])

  const fetchAssessmentDetails = useCallback(async () => {
    if (!assessmentId) return

    try {
      setLoading(true)
      setError("")
      const token = getToken()
      if (!token) {
        setError("Authentication required. Please log in.")
        setLoading(false)
        return
      }

      const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/details`, {
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || errorData.message || `Failed to fetch assessment (${response.status})`)
      }

      const data = await response.json()
      setAssessment(data.assessment || data)
    } catch (err: any) {
      console.error("Error fetching assessment:", err)
      setError(err.message || "Failed to fetch assessment details")
    } finally {
      setLoading(false)
    }
  }, [assessmentId])

  useEffect(() => {
    // ✅ FIX: If assessmentId is still not resolved (undefined), keep showing
    //    the loading spinner — don't set loading=false yet.
    if (!assessmentId) return

    fetchCourses()
    fetchAssessmentDetails()
  }, [assessmentId, fetchCourses, fetchAssessmentDetails])

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const createSection = async (
    _type: "audio" | "reading" | "writing" | "speaking",
    title: string,
    description: string
  ) => {
    const response = await fetch(`${API_BASE_URL}/assessments/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
      body: JSON.stringify({ assessment_id: assessmentId, title, description: description || null }),
    })
    if (!response.ok) {
      const e = await response.json().catch(() => ({}))
      throw new Error(e.detail || "Failed to create section")
    }
    const data = await response.json()
    return data.section.id as string
  }

  // ── Audio ────────────────────────────────────────────────────────────────────
  const handleAddAudio = async () => {
    try {
      setDialogError(""); setUploadingAudio(true)
      if (!audioFile) { setDialogError("Please select an audio file"); return }
      if (!audioTitle.trim()) { setDialogError("Section title is required"); return }
      const sectionId = await createSection("audio", audioTitle, audioDescription)
      const formData = new FormData(); formData.append("file", audioFile)
      const uploadRes = await fetch(`${API_BASE_URL}/assessments/sections/audio?section_id=${sectionId}`, {
        method: "POST", headers: { "Authorization": `Bearer ${getToken()}` }, body: formData,
      })
      if (!uploadRes.ok) { const e = await uploadRes.json().catch(() => ({})); throw new Error(e.detail || "Failed to upload audio") }
      const uploadData = await uploadRes.json(); const audioId = uploadData.audio_id
      if (audioMCQs.length > 0) {
        await fetch(`${API_BASE_URL}/assessments/sections/audio/mcqs`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
          body: JSON.stringify({ audio_id: audioId, mcqs: audioMCQs }),
        })
      }
      await fetchAssessmentDetails()
      setAudioFile(null); setAudioTitle(""); setAudioDescription(""); setAudioMCQs([])
      setShowAudioDialog(false); setShowSectionTypeDialog(false)
      setSuccessMessage("Audio section created successfully!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add audio section") }
    finally { setUploadingAudio(false) }
  }

  const handleAddAnotherAudio = async () => {
    try {
      setDialogError(""); setUploadingAudio(true)
      if (!audioFile) { setDialogError("Please select an audio file"); return }
      if (!selectedSectionIdForAudio) { setDialogError("No section selected"); return }
      const formData = new FormData(); formData.append("file", audioFile)
      const uploadRes = await fetch(`${API_BASE_URL}/assessments/sections/audio?section_id=${selectedSectionIdForAudio}`, {
        method: "POST", headers: { "Authorization": `Bearer ${getToken()}` }, body: formData,
      })
      if (!uploadRes.ok) { const e = await uploadRes.json().catch(() => ({})); throw new Error(e.detail || "Failed to upload audio") }
      const uploadData = await uploadRes.json(); const audioId = uploadData.audio_id
      await fetchAssessmentDetails()
      setAudioFile(null); setAudioTitle(""); setAudioDescription(""); setShowAudioDialog(false); setSelectedSectionIdForAudio(null)
      setSuccessMessage("Audio added! You can now add MCQs to it."); setTimeout(() => setSuccessMessage(""), 3000)
      setTimeout(() => { setSelectedAudioId(audioId); setShowAddAudioMCQDialog(true); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]) }, 500)
    } catch (err: any) { setDialogError(err.message || "Failed to add audio") }
    finally { setUploadingAudio(false) }
  }

  // ── Reading ───────────────────────────────────────────────────────────────────
  const handleAddReading = async () => {
    try {
      setDialogError(""); setCreatingReading(true)
      if (!readingTitle.trim()) { setDialogError("Section title is required"); return }
      if (!readingParagraph.trim()) { setDialogError("Reading paragraph is required"); return }
      const sectionId = await createSection("reading", readingTitle, readingDescription)
      const response = await fetch(`${API_BASE_URL}/assessments/sections/reading`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: sectionId, paragraph: readingParagraph, mcqs: readingMCQs.length > 0 ? readingMCQs : [] }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to create reading section") }
      await fetchAssessmentDetails()
      setReadingTitle(""); setReadingDescription(""); setReadingParagraph(""); setReadingMCQs([])
      setShowReadingDialog(false); setShowSectionTypeDialog(false)
      setSuccessMessage("Reading section created successfully!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add reading section") }
    finally { setCreatingReading(false) }
  }

  const handleAddAnotherReading = async () => {
    try {
      setDialogError(""); setCreatingReading(true)
      if (!readingParagraph.trim()) { setDialogError("Reading paragraph is required"); return }
      if (!selectedSectionIdForReading) { setDialogError("No section selected"); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/reading`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: selectedSectionIdForReading, paragraph: readingParagraph, mcqs: [] }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to add reading") }
      const readingData = await response.json(); const readingId = readingData.paragraph_id || readingData.id
      await fetchAssessmentDetails()
      setReadingTitle(""); setReadingDescription(""); setReadingParagraph(""); setShowReadingDialog(false); setSelectedSectionIdForReading(null)
      setSuccessMessage("Reading added! You can now add MCQs to it."); setTimeout(() => setSuccessMessage(""), 3000)
      setTimeout(() => { setSelectedReadingId(readingId); setShowAddReadingMCQDialog(true); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]) }, 500)
    } catch (err: any) { setDialogError(err.message || "Failed to add reading") }
    finally { setCreatingReading(false) }
  }

  // ── Writing ───────────────────────────────────────────────────────────────────
  const handleAddWriting = async () => {
    try {
      setDialogError(""); setCreatingWriting(true)
      if (!writingTitle.trim()) { setDialogError("Section title is required"); return }
      if (!writingPrompt.trim()) { setDialogError("Task prompt is required"); return }
      const sectionId = await createSection("writing", writingTitle, writingDescription)
      const response = await fetch(`${API_BASE_URL}/assessments/sections/writing/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: sectionId, task_number: writingTaskNumber, prompt: writingPrompt, max_score: writingMaxScore }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to create writing task") }
      await fetchAssessmentDetails()
      setWritingTitle(""); setWritingDescription(""); setWritingTaskNumber(13); setWritingPrompt(""); setWritingMaxScore(7)
      setShowWritingDialog(false); setShowSectionTypeDialog(false)
      setSuccessMessage("Writing section created successfully!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add writing section") }
    finally { setCreatingWriting(false) }
  }

  const handleAddAnotherWriting = async () => {
    try {
      setDialogError(""); setCreatingWriting(true)
      if (!writingPrompt.trim()) { setDialogError("Task prompt is required"); return }
      if (!selectedSectionIdForWriting) { setDialogError("No section selected"); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/writing/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: selectedSectionIdForWriting, task_number: writingTaskNumber, prompt: writingPrompt, max_score: writingMaxScore }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to add writing task") }
      await fetchAssessmentDetails()
      setWritingTitle(""); setWritingDescription(""); setWritingTaskNumber(13); setWritingPrompt(""); setWritingMaxScore(7)
      setShowWritingDialog(false); setSelectedSectionIdForWriting(null)
      setSuccessMessage("Writing task added!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add writing task") }
    finally { setCreatingWriting(false) }
  }

  // ── Speaking ──────────────────────────────────────────────────────────────────
  const handleAddSpeaking = async () => {
    try {
      setDialogError(""); setCreatingSpeaking(true)
      if (!speakingTitle.trim()) { setDialogError("Section title is required"); return }
      if (!speakingPrompt.trim()) { setDialogError("Task prompt is required"); return }
      const sectionId = await createSection("speaking", speakingTitle, speakingDescription)
      const response = await fetch(`${API_BASE_URL}/assessments/sections/speaking/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: sectionId, task_number: speakingTaskNumber, prompt: speakingPrompt, max_score: speakingMaxScore }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to create speaking task") }
      await fetchAssessmentDetails()
      setSpeakingTitle(""); setSpeakingDescription(""); setSpeakingTaskNumber(1); setSpeakingPrompt(""); setSpeakingMaxScore(9)
      setShowSpeakingDialog(false); setShowSectionTypeDialog(false)
      setSuccessMessage("Speaking task created!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add speaking task") }
    finally { setCreatingSpeaking(false) }
  }

  const handleAddAnotherSpeaking = async () => {
    try {
      setDialogError(""); setCreatingSpeaking(true)
      if (!speakingPrompt.trim()) { setDialogError("Task prompt is required"); return }
      if (!selectedSectionIdForSpeaking) { setDialogError("No section selected"); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/speaking/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ section_id: selectedSectionIdForSpeaking, task_number: speakingTaskNumber, prompt: speakingPrompt, max_score: speakingMaxScore }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to add speaking task") }
      await fetchAssessmentDetails()
      setSpeakingTitle(""); setSpeakingDescription(""); setSpeakingTaskNumber(1); setSpeakingPrompt(""); setSpeakingMaxScore(9)
      setShowSpeakingDialog(false); setSelectedSectionIdForSpeaking(null)
      setSuccessMessage("Speaking task added!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add speaking task") }
    finally { setCreatingSpeaking(false) }
  }

  const handleGradeSpeaking = async () => {
    try {
      setDialogError(""); setGradingSpeaking(true)
      if (!selectedSpeakingTask || !selectedStudentForGrading) { setDialogError("Missing required information"); return }
      if (gradingMarks < 0 || gradingMarks > (selectedSpeakingTask.max_score || 9)) { setDialogError(`Marks must be between 0 and ${selectedSpeakingTask.max_score || 9}`); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/speaking/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ task_id: selectedSpeakingTask.id, student_id: selectedStudentForGrading, marks: gradingMarks, feedback: gradingFeedback || null }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to grade speaking task") }
      await fetchAssessmentDetails()
      setShowSpeakingGradingDialog(false); setSelectedSpeakingTask(null); setSelectedStudentForGrading(null); setGradingMarks(0); setGradingFeedback("")
      setSuccessMessage("Speaking task graded!"); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to grade speaking task") }
    finally { setGradingSpeaking(false) }
  }

  // ── MCQs ──────────────────────────────────────────────────────────────────────
  const handleAddAudioMCQs = async () => {
    try {
      setDialogError(""); setAddingMCQs(true)
      if (!selectedAudioId) { setDialogError("No audio selected"); return }
      const validMCQs = mcqQuestions.filter(mcq => mcq.question.trim())
      if (validMCQs.length === 0) { setDialogError("Please add at least one question"); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/audio/mcqs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ audio_id: selectedAudioId, mcqs: validMCQs.map(m => ({ question: m.question, options: m.options, correct_option: m.correct_option, marks: m.marks || 1 })) }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to add MCQs") }
      await fetchAssessmentDetails()
      setShowAddAudioMCQDialog(false); setSelectedAudioId(null); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }])
      setSuccessMessage(`${validMCQs.length} MCQs added!`); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add MCQs") }
    finally { setAddingMCQs(false) }
  }

  const handleAddReadingMCQs = async () => {
    try {
      setDialogError(""); setAddingMCQs(true)
      if (!selectedReadingId) { setDialogError("No reading passage selected"); return }
      const validMCQs = mcqQuestions.filter(mcq => mcq.question.trim())
      if (validMCQs.length === 0) { setDialogError("Please add at least one question"); return }
      const response = await fetch(`${API_BASE_URL}/assessments/sections/reading/mcqs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({ paragraph_id: selectedReadingId, mcqs: validMCQs.map(m => ({ question: m.question, options: m.options, correct_option: m.correct_option, marks: m.marks || 1 })) }),
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to add MCQs") }
      await fetchAssessmentDetails()
      setShowAddReadingMCQDialog(false); setSelectedReadingId(null); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }])
      setSuccessMessage(`${validMCQs.length} MCQs added!`); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to add MCQs") }
    finally { setAddingMCQs(false) }
  }

  const handleParseCSV = async () => {
    try {
      setDialogError(""); setParsingCSV(true)
      if (!csvFile) { setDialogError("Please select a CSV file"); return }
      const formData = new FormData(); formData.append("file", csvFile)
      const response = await fetch(`${API_BASE_URL}/assessments/parse-mcq-csv`, {
        method: "POST", headers: { "Authorization": `Bearer ${getToken()}` }, body: formData,
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to parse CSV") }
      const data = await response.json()
      const parsedQuestions = data.questions.map((q: any) => {
        const options: [string, string, string, string] = [q.options[0]?.option_text || "", q.options[1]?.option_text || "", q.options[2]?.option_text || "", q.options[3]?.option_text || ""]
        const correctIndex = q.options.findIndex((o: any) => o.is_correct)
        return { question: q.question_text, options, correct_option: correctIndex >= 0 ? correctIndex : 0, marks: q.marks || 1 }
      })
      setMcqQuestions(parsedQuestions); setCsvFile(null); setShowCSVOption(false)
      setSuccessMessage(`${parsedQuestions.length} questions imported!`); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setDialogError(err.message || "Failed to parse CSV") }
    finally { setParsingCSV(false) }
  }

  // ── Delete Handlers ───────────────────────────────────────────────────────────
  const deleteWithConfirm = async (msg: string, url: string, successMsg: string) => {
    if (!window.confirm(msg)) return
    try {
      const response = await fetch(url, { method: "DELETE", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` } })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Delete failed") }
      await fetchAssessmentDetails()
      setSuccessMessage(successMsg); setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err: any) { setError(err.message || "Delete failed") }
  }

  const handleDeleteSection = (id: string) => deleteWithConfirm("Delete this section and all its content? This cannot be undone.", `${API_BASE_URL}/assessments/sections/${id}`, "Section deleted!")
  const handleDeleteAudio = (id: string) => deleteWithConfirm("Delete this audio and all its MCQs?", `${API_BASE_URL}/assessments/audio/${id}`, "Audio deleted!")
  const handleDeleteAudioMCQs = (id: string) => deleteWithConfirm("Delete all MCQs for this audio?", `${API_BASE_URL}/assessments/audio-mcqs/${id}`, "Audio MCQs deleted!")
  const handleDeleteSingleAudioMCQ = (id: string) => deleteWithConfirm("Delete this MCQ?", `${API_BASE_URL}/assessments/mcqs/audio/${id}`, "MCQ deleted!")
  const handleDeleteSingleReadingMCQ = (id: string) => deleteWithConfirm("Delete this MCQ?", `${API_BASE_URL}/assessments/mcqs/reading/${id}`, "MCQ deleted!")
  const handleDeleteReading = (id: string) => deleteWithConfirm("Delete this reading passage and all its MCQs?", `${API_BASE_URL}/assessments/reading/${id}`, "Reading passage deleted!")
  const handleDeleteReadingMCQs = (id: string) => deleteWithConfirm("Delete all MCQs for this reading passage?", `${API_BASE_URL}/assessments/reading-mcqs/${id}`, "Reading MCQs deleted!")
  const handleDeleteWritingTask = (id: string) => deleteWithConfirm("Delete this writing task and all its submissions?", `${API_BASE_URL}/assessments/writing/tasks/${id}`, "Writing task deleted!")
  const handleDeleteSpeakingTask = (id: string) => deleteWithConfirm("Delete this speaking task and all its submissions?", `${API_BASE_URL}/assessments/speaking/tasks/${id}`, "Speaking task deleted!")

  const handleDeleteAssessment = async () => {
    if (!window.confirm(`Delete assessment "${assessment?.title}"? This cannot be undone.`)) return
    try {
      setDeletingAssessment(true)
      const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}`, {
        method: "DELETE", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
      })
      if (!response.ok) { const e = await response.json().catch(() => ({})); throw new Error(e.detail || "Failed to delete assessment") }
      setSuccessMessage("Assessment deleted! Redirecting...")
      setTimeout(() => router.push("/teacher/dashboard/assignments"), 1500)
    } catch (err: any) { setError(err.message || "Failed to delete assessment"); setDeletingAssessment(false) }
  }

  // ── UI helpers ────────────────────────────────────────────────────────────────
  const toggleSection = (sectionId: string) => {
    const next = new Set(expandedSections)
    next.has(sectionId) ? next.delete(sectionId) : next.add(sectionId)
    setExpandedSections(next)
  }

  const getCourseTitle = (courseId: string) => courses.find(c => c.id === courseId)?.title || "Unknown Course"

  const getLevelColor = (level: string | undefined) => {
    if (!level) return "bg-gray-100 text-gray-700 border-gray-200"
    switch (level.toLowerCase()) {
      case "beginner": return "bg-green-100 text-green-700 border-green-200"
      case "intermediate": return "bg-blue-100 text-blue-700 border-blue-200"
      case "advanced": return "bg-purple-100 text-purple-700 border-purple-200"
      default: return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const getSectionIcon = (section: Section) => {
    if (section.listening?.length > 0) return <Volume2 className="w-5 h-5" />
    if (section.reading?.length > 0) return <BookOpen className="w-5 h-5" />
    if (section.writing?.length > 0) return <PenTool className="w-5 h-5" />
    return <FileText className="w-5 h-5" />
  }

  const getSectionType = (section: Section) => {
    if (section.listening?.length > 0) return "Listening"
    if (section.reading?.length > 0) return "Reading"
    if (section.writing?.length > 0) return "Writing"
    if (section.speaking?.length > 0) return "Speaking"
    return "Unknown"
  }

  // ── Reusable MCQ form ─────────────────────────────────────────────────────────
  const MCQForm = () => (
    <>
      {mcqQuestions.map((mcq, idx) => (
        <div key={idx} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-gray-900 dark:text-white">Question {idx + 1}</h5>
            {mcqQuestions.length > 1 && (
              <Button size="sm" variant="ghost" onClick={() => setMcqQuestions(mcqQuestions.filter((_, i) => i !== idx))} className="text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Question Text *</label>
              <Input placeholder="Enter the question" value={mcq.question} onChange={(e) => { const n = [...mcqQuestions]; n[idx].question = e.target.value; setMcqQuestions(n) }} disabled={addingMCQs} className="text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((optIdx) => (
                <div key={optIdx}>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Option {String.fromCharCode(65 + optIdx)} {mcq.correct_option === optIdx && <span className="text-green-600">✓</span>}
                  </label>
                  <Input placeholder={`Option ${String.fromCharCode(65 + optIdx)}`} value={mcq.options[optIdx]} onChange={(e) => { const n = [...mcqQuestions]; n[idx].options[optIdx] = e.target.value; setMcqQuestions(n) }} disabled={addingMCQs} className="text-sm" />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Correct Answer *</label>
              <select value={mcq.correct_option} onChange={(e) => { const n = [...mcqQuestions]; n[idx].correct_option = Number(e.target.value); setMcqQuestions(n) }} disabled={addingMCQs} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white">
                {["A","B","C","D"].map((l,i) => <option key={i} value={i}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Marks</label>
              <Input type="number" placeholder="e.g., 1" value={mcq.marks || ""} onChange={(e) => { const n = [...mcqQuestions]; n[idx].marks = Number(e.target.value) || 0; setMcqQuestions(n) }} disabled={addingMCQs} className="text-sm" min="0" />
            </div>
          </div>
        </div>
      ))}
      <Button onClick={() => setMcqQuestions([...mcqQuestions, { question: "", options: ["", "", "", ""], correct_option: 0 }])} disabled={addingMCQs} variant="outline" className="w-full">
        <Plus className="w-4 h-4 mr-2" />Add Another Question
      </Button>
    </>
  )

  // ── Loading state — covers both "params not yet resolved" and "fetching data" ─
  // ✅ FIX: loading starts true, so this spinner shows immediately on page load.
  //    It only stops showing once fetchAssessmentDetails completes (or errors).
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading assessment details...</p>
        </div>
      </div>
    )
  }

  // ── Error state ───────────────────────────────────────────────────────────────
  if (error && !assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <Button variant="outline" onClick={() => router.back()} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <AlertCircle className="w-12 h-12 text-red-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Failed to load assessment</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 text-center max-w-md">{error}</p>
              <div className="flex gap-3">
                <Button onClick={() => { setError(""); fetchAssessmentDetails() }} className="bg-blue-600 hover:bg-blue-700 text-white">
                  Try Again
                </Button>
                <Button variant="outline" onClick={() => router.push("/teacher/dashboard/assignments")}>
                  <ArrowLeft className="w-4 h-4 mr-2" />Back to Assessments
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!assessment) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />Back
        </Button>

        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{assessment.title}</h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{getCourseTitle(assessment.course_id)}</p>
                </div>
              </div>
              {assessment.description && <p className="text-gray-600 dark:text-gray-400 mt-4">{assessment.description}</p>}
            </div>
            <Badge variant="outline" className={getLevelColor(assessment.level)}>{assessment.level}</Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: <Clock className="w-4 h-4 text-gray-400" />, label: "Duration", value: assessment.duration, unit: "minutes" },
              { icon: <Award className="w-4 h-4 text-gray-400" />, label: "Total Marks", value: assessment.total_score, unit: "" },
              { icon: <Target className="w-4 h-4 text-gray-400" />, label: "Passing Score", value: assessment.passing_score, unit: "" },
              { icon: <FileText className="w-4 h-4 text-gray-400" />, label: "Sections", value: assessment.sections?.length || 0, unit: "" },
            ].map((item, i) => (
              <div key={i} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">{item.icon}<p className="text-xs font-medium text-gray-500 dark:text-gray-400">{item.label}</p></div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.value}</p>
                {item.unit && <p className="text-xs text-gray-500 dark:text-gray-400">{item.unit}</p>}
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6 flex-wrap">
            <Dialog open={showSectionTypeDialog} onOpenChange={setShowSectionTypeDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />Add Section
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <DialogHeader className="">
                  <DialogTitle className="">Add Section Type</DialogTitle>
                  <DialogDescription className="">Choose the type of section you want to add</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-3 py-4">className=""
                  {[
                    { type: "audio" as const, icon: <Volume2 className="w-6 h-6 text-blue-600" />, label: "Audio / Listening", desc: "Upload audio and add listening MCQs", open: () => { setShowSectionTypeDialog(false); setShowAudioDialog(true) } },
                    { type: "reading" as const, icon: <BookOpen className="w-6 h-6 text-green-600" />, label: "Reading", desc: "Add reading passage and comprehension MCQs", open: () => { setShowSectionTypeDialog(false); setShowReadingDialog(true) } },
                    { type: "writing" as const, icon: <PenTool className="w-6 h-6 text-purple-600" />, label: "Writing", desc: "Add writing tasks (Task 13 or 14)", open: () => { setShowSectionTypeDialog(false); setShowWritingDialog(true) } },
                    { type: "speaking" as const, icon: <Volume2 className="w-6 h-6 text-cyan-600" />, label: "Speaking", desc: "Add speaking tasks for assessment", open: () => { setShowSectionTypeDialog(false); setShowSpeakingDialog(true) } },
                  ].map((item) => (
                    <button key={item.type} onClick={() => { setSelectedSectionType(item.type); item.open() }} className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-left">
                      <div className="flex items-center gap-3">{item.icon}<div><p className="font-semibold text-gray-900 dark:text-white">{item.label}</p><p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p></div></div>
                    </button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            <Button onClick={() => router.push(`/teacher/dashboard/assignments/${assessment.id}/edit`)} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white">
              <Edit className="w-4 h-4 mr-2" />Edit Assessment
            </Button>
            <Button variant="outline" onClick={handleDeleteAssessment} disabled={deletingAssessment} className="border-red-300 text-red-600 hover:bg-red-50">
              {deletingAssessment ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</> : <><Trash2 className="w-4 h-4 mr-2" />Delete</>}
            </Button>
          </div>
        </div>

        {/* Banners */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1"><p className="font-semibold text-red-900 dark:text-red-300">Error</p><p className="text-sm text-red-800 dark:text-red-400">{error}</p></div>
            <button onClick={() => setError("")} className="text-red-600 hover:text-red-700"><X className="w-4 h-4" /></button>
          </div>
        )}
        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1"><p className="font-semibold text-green-900 dark:text-green-300">{successMessage}</p></div>
            <button onClick={() => setSuccessMessage("")} className="text-green-600 hover:text-green-700"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Sections */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Assessment Sections</h2>

          {assessment.sections && assessment.sections.length > 0 ? (
            assessment.sections.map((section, index) => (
              <Card key={section.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors" onClick={() => toggleSection(section.id)}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                        {getSectionIcon(section)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Section {index + 1}: {section.title}</h3>
                          <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">{getSectionType(section)}</Badge>
                        </div>
                        {section.description && <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{section.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); handleDeleteSection(section.id) }} className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      {expandedSections.has(section.id) ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                    </div>
                  </div>
                </div>

                {expandedSections.has(section.id) && (
                  <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-900/50 space-y-6">

                    {/* Listening */}
                    {section.listening && section.listening.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4"><Volume2 className="w-4 h-4" />Listening Questions</h4>
                        <div className="space-y-4">
                          {section.listening.map((audio, audioIdx) => (
                            <div key={audio.audio_id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                              <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Audio {audioIdx + 1}:</p>
                                  {section.listening.length < 5 && (
                                    <Button size="sm" variant="outline" onClick={() => { setSelectedSectionIdForAudio(section.id); setAudioFile(null); setAudioTitle(""); setAudioDescription(""); setShowAudioDialog(true) }} className="h-7 text-xs">
                                      <Plus className="w-3 h-3 mr-1" />Add Another Audio
                                    </Button>
                                  )}
                                </div>
                                <audio controls className="w-full h-10 rounded-lg" src={audio.audio_url} />
                                <p className="text-xs text-gray-500 mt-2">{audio.filename} ({audio.file_size ? (audio.file_size / 1024).toFixed(2) + ' KB' : 'Unknown size'})</p>
                              </div>
                              <div className="flex gap-2 mb-4">
                                <Button size="sm" onClick={() => { if (!audio?.audio_id) { alert("Error: Audio ID not found. Please refresh."); return } setSelectedAudioId(audio.audio_id); setShowAddAudioMCQDialog(true); setShowCSVOption(false); setCsvFile(null); setDialogError(""); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]) }} className="bg-blue-500 hover:bg-blue-600 text-white h-8 flex-1">
                                  <Plus className="w-3 h-3 mr-1" />Add MCQs to This Audio
                                </Button>
                                {audio.mcqs && audio.mcqs.length > 0 && <Button size="sm" variant="outline" onClick={() => handleDeleteAudioMCQs(audio.audio_id)} className="text-orange-600 h-8"><Trash2 className="w-3 h-3" /></Button>}
                                <Button size="sm" variant="outline" onClick={() => handleDeleteAudio(audio.audio_id)} className="text-red-600 h-8"><Trash2 className="w-3 h-3" /></Button>
                              </div>
                              {audio.mcqs && audio.mcqs.length > 0 && (
                                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Questions ({audio.mcqs.length})</p>
                                  <div className="space-y-3">
                                    {audio.mcqs.map((mcq, idx) => (
                                      <div key={mcq.id} className="bg-gray-50 dark:bg-gray-900 rounded p-3">
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                          <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">Q{idx + 1}. {mcq.question || mcq.question_text || '(Empty)'}</p>
                                            {mcq.marks && <p className="text-xs text-blue-600 mt-1 font-semibold">Marks: {mcq.marks}</p>}
                                          </div>
                                          <Button size="sm" variant="ghost" onClick={() => handleDeleteSingleAudioMCQ(mcq.id)} className="text-red-600 hover:bg-red-50 h-6 flex-shrink-0"><Trash2 className="w-3 h-3" /></Button>
                                        </div>
                                        <div className="space-y-1 ml-4">
                                          {(Array.isArray(mcq.options) ? mcq.options : []).map((option, optIdx) => (
                                            <div key={optIdx} className={`text-xs p-2 rounded ${mcq.correct_option === optIdx ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
                                              {String.fromCharCode(65 + optIdx)}) {option || '(Empty)'}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reading */}
                    {section.reading && section.reading.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4"><BookOpen className="w-4 h-4" />Reading Passages</h4>
                        <div className="space-y-4">
                          {section.reading.map((reading, readIdx) => (
                            <div key={reading.paragraph_id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                              {reading.paragraph && (
                                <div className="mb-4">
                                  <div className="flex items-center justify-between mb-3">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Passage {readIdx + 1}:</p>
                                    {section.reading.length < 5 && (
                                      <Button size="sm" variant="outline" onClick={() => { setSelectedSectionIdForReading(section.id); setReadingParagraph(""); setReadingTitle(""); setReadingDescription(""); setShowReadingDialog(true) }} className="h-7 text-xs">
                                        <Plus className="w-3 h-3 mr-1" />Add Another Reading
                                      </Button>
                                    )}
                                  </div>
                                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-300 leading-relaxed border">{reading.paragraph}</div>
                                </div>
                              )}
                              <div className="flex gap-2 mb-4">
                                <Button size="sm" onClick={() => { if (!reading?.paragraph_id) { alert("Error: Reading ID not found. Please refresh."); return } setSelectedReadingId(reading.paragraph_id); setShowAddReadingMCQDialog(true); setShowCSVOption(false); setCsvFile(null); setDialogError(""); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]) }} className="bg-green-500 hover:bg-green-600 text-white h-8 flex-1">
                                  <Plus className="w-3 h-3 mr-1" />Add MCQs to This Reading
                                </Button>
                                {reading.mcqs && reading.mcqs.length > 0 && <Button size="sm" variant="outline" onClick={() => handleDeleteReadingMCQs(reading.paragraph_id)} className="text-orange-600 h-8"><Trash2 className="w-3 h-3" /></Button>}
                                <Button size="sm" variant="outline" onClick={() => handleDeleteReading(reading.paragraph_id)} className="text-red-600 h-8"><Trash2 className="w-3 h-3" /></Button>
                              </div>
                              {Array.isArray(reading?.mcqs) && reading.mcqs.length > 0 && (
                                <div className={reading.paragraph ? "pt-4 border-t border-gray-200 dark:border-gray-700" : ""}>
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Questions ({reading.mcqs.length})</p>
                                  <div className="space-y-3">
                                    {reading.mcqs.map((mcq, idx) => {
                                      const question = mcq?.question || mcq?.question_text || '(Empty question)'
                                      const options = Array.isArray(mcq?.options) ? mcq.options : []
                                      return (
                                        <div key={mcq.id ?? idx} className="bg-gray-50 dark:bg-gray-900 rounded p-3">
                                          <div className="flex items-start justify-between gap-3 mb-2">
                                            <div className="flex-1">
                                              <p className="text-sm font-medium text-gray-900 dark:text-white">Q{idx + 1}. {question}</p>
                                              {mcq?.marks && <p className="text-xs text-blue-600 mt-1 font-semibold">Marks: {mcq.marks}</p>}
                                            </div>
                                            <Button size="sm" variant="ghost" onClick={() => handleDeleteSingleReadingMCQ(mcq.id)} className="text-red-600 hover:bg-red-50 h-6 flex-shrink-0"><Trash2 className="w-3 h-3" /></Button>
                                          </div>
                                          <div className="space-y-1 ml-4">
                                            {options.length > 0 ? options.map((option, optIdx) => (
                                              <div key={optIdx} className={`text-xs p-2 rounded ${mcq?.correct_option === optIdx ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
                                                {String.fromCharCode(65 + optIdx)}) {option || '(Empty)'}
                                              </div>
                                            )) : <p className="text-xs text-gray-400 italic">No options available</p>}
                                          </div>
                                        </div>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Writing */}
                    {section.writing && section.writing.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><PenTool className="w-4 h-4" />Writing Tasks</h4>
                          {section.writing.length < 5 && (
                            <Button size="sm" variant="outline" onClick={() => { setSelectedSectionIdForWriting(section.id); setWritingTaskNumber(13); setWritingPrompt(""); setWritingMaxScore(7); setWritingTitle(""); setWritingDescription(""); setShowWritingDialog(true) }} className="h-7 text-xs">
                              <Plus className="w-3 h-3 mr-1" />Add Another Task
                            </Button>
                          )}
                        </div>
                        <div className="space-y-3">
                          {section.writing.map((task, idx) => (
                            <div key={task.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <p className="font-medium text-gray-900 dark:text-white">Task {task.task_number || idx + 1}</p>
                                <div className="flex items-center gap-2">
                                  {task.max_score && <Badge variant="secondary" className="bg-green-100 text-green-700">Max {task.max_score} marks</Badge>}
                                  <Button size="sm" variant="ghost" onClick={() => handleDeleteWritingTask(task.id)} className="text-red-600 hover:bg-red-50 h-8"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </div>
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{task.prompt || '(No prompt)'}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Speaking */}
                    {section.speaking && section.speaking.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Volume2 className="w-4 h-4" />Speaking Tasks</h4>
                          {section.speaking.length < 5 && (
                            <Button size="sm" variant="outline" onClick={() => { setSelectedSectionIdForSpeaking(section.id); setSpeakingTaskNumber(1); setSpeakingPrompt(""); setSpeakingMaxScore(9); setSpeakingTitle(""); setSpeakingDescription(""); setShowSpeakingDialog(true) }} className="h-7 text-xs">
                              <Plus className="w-3 h-3 mr-1" />Add Another Task
                            </Button>
                          )}
                        </div>
                        <div className="space-y-3">
                          {section.speaking.map((task, idx) => (
                            <div key={task.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <p className="font-medium text-gray-900 dark:text-white">Task {task.task_number || idx + 1}</p>
                                <div className="flex items-center gap-2">
                                  {task.max_score && <Badge variant="secondary" className="bg-blue-100 text-blue-700">Max {task.max_score} marks</Badge>}
                                  <Button size="sm" variant="ghost" onClick={() => handleDeleteSpeakingTask(task.id)} className="text-red-600 hover:bg-red-50 h-8"><Trash2 className="w-4 h-4" /></Button>
                                </div>
                              </div>
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{task.prompt || '(No prompt)'}</p>
                              {task.submissions && task.submissions.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-3">Student Submissions ({task.submissions.length})</p>
                                  <div className="space-y-2">
                                    {task.submissions.map((sub) => (
                                      <div key={sub.id} className="bg-gray-50 dark:bg-gray-700/50 rounded p-3 flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Student: {sub.student_id.slice(0, 8)}...</p>
                                          <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-500">Status:</span>
                                            <Badge variant="outline" className={sub.status === 'graded' ? 'bg-green-100 text-green-700 text-xs' : 'bg-yellow-100 text-yellow-700 text-xs'}>{sub.status || 'Submitted'}</Badge>
                                          </div>
                                          {sub.marks !== undefined && <p className="text-xs text-gray-600 mt-1">Marks: <span className="font-semibold">{sub.marks}/{task.max_score || 9}</span></p>}
                                          {sub.feedback && <p className="text-xs text-gray-600 mt-2 italic">Feedback: {sub.feedback}</p>}
                                        </div>
                                        <Button size="sm" onClick={() => { setSelectedSpeakingTask(task); setSelectedStudentForGrading(sub.student_id); setGradingMarks(sub.marks || 0); setGradingFeedback(sub.feedback || ""); setShowSpeakingGradingDialog(true) }} className="bg-blue-600 hover:bg-blue-700 text-white">
                                          {sub.marks !== undefined ? "Edit" : "Grade"}
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))
          ) : (
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="w-12 h-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No sections added yet</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Add questions and sections to complete this assessment.</p>
                <Button onClick={() => router.push(`/teacher/dashboard/assignments/${assessment.id}/edit`)} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                  <Edit className="w-4 h-4 mr-2" />Add Sections
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* ════ Audio Dialog ════ */}
      <Dialog open={showAudioDialog} onOpenChange={setShowAudioDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className=""><DialogTitle className="">{selectedSectionIdForAudio ? "Add Another Audio" : "Add Audio Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!selectedSectionIdForAudio && (
              <>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Section Title *</label><Input placeholder="e.g., Listening Section 1" value={audioTitle} onChange={(e) => setAudioTitle(e.target.value)} disabled={uploadingAudio} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label><Input placeholder="e.g., Listen to the conversation" value={audioDescription} onChange={(e) => setAudioDescription(e.target.value)} disabled={uploadingAudio} /></div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Audio File * (MP3, WAV, OGG, M4A, AAC)</label>
              <input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} disabled={uploadingAudio} className="block w-full text-sm border border-gray-300 rounded-lg p-2 bg-white" />
              {audioFile && <p className="text-xs text-gray-500 mt-2">Selected: {audioFile.name}</p>}
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowAudioDialog(false); setAudioTitle(""); setAudioDescription(""); setAudioFile(null); setAudioMCQs([]); setSelectedSectionIdForAudio(null); setDialogError("") }} disabled={uploadingAudio}>Cancel</Button>
              <Button onClick={selectedSectionIdForAudio ? handleAddAnotherAudio : handleAddAudio} disabled={uploadingAudio || !audioFile || (!selectedSectionIdForAudio && !audioTitle.trim())} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                {uploadingAudio ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...</> : <><Plus className="w-4 h-4 mr-2" />{selectedSectionIdForAudio ? "Add Audio" : "Add Audio Section"}</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Reading Dialog ════ */}
      <Dialog open={showReadingDialog} onOpenChange={setShowReadingDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className=""><DialogTitle className="">{selectedSectionIdForReading ? "Add Another Reading" : "Add Reading Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!selectedSectionIdForReading && (
              <>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Section Title *</label><Input placeholder="e.g., Reading Passage 1" value={readingTitle} onChange={(e) => setReadingTitle(e.target.value)} disabled={creatingReading} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label><Input placeholder="e.g., Read the passage carefully" value={readingDescription} onChange={(e) => setReadingDescription(e.target.value)} disabled={creatingReading} /></div>
              </>
            )}
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Reading Paragraph *</label><textarea placeholder="Paste the reading passage here..." value={readingParagraph} onChange={(e) => setReadingParagraph(e.target.value)} disabled={creatingReading} rows={6} className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowReadingDialog(false); setReadingTitle(""); setReadingDescription(""); setReadingParagraph(""); setReadingMCQs([]); setSelectedSectionIdForReading(null); setDialogError("") }} disabled={creatingReading}>Cancel</Button>
              <Button onClick={selectedSectionIdForReading ? handleAddAnotherReading : handleAddReading} disabled={creatingReading || !readingParagraph.trim() || (!selectedSectionIdForReading && !readingTitle.trim())} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                {creatingReading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : <><Plus className="w-4 h-4 mr-2" />{selectedSectionIdForReading ? "Add Reading" : "Add Reading Section"}</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Writing Dialog ════ */}
      <Dialog open={showWritingDialog} onOpenChange={setShowWritingDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className=""><DialogTitle className="">{selectedSectionIdForWriting ? "Add Another Writing Task" : "Add Writing Task"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!selectedSectionIdForWriting && (
              <>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Section Title *</label><Input placeholder="e.g., Writing Tasks" value={writingTitle} onChange={(e) => setWritingTitle(e.target.value)} disabled={creatingWriting} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label><Input placeholder="e.g., Complete the writing tasks" value={writingDescription} onChange={(e) => setWritingDescription(e.target.value)} disabled={creatingWriting} /></div>
              </>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Task Number *</label><select value={writingTaskNumber} onChange={(e) => setWritingTaskNumber(Number(e.target.value) as 13 | 14)} disabled={creatingWriting} className="w-full p-2 border border-gray-300 rounded-lg bg-white text-gray-900"><option value={13}>Task 13</option><option value={14}>Task 14</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Max Score</label><Input type="number" value={writingMaxScore} onChange={(e) => setWritingMaxScore(Number(e.target.value))} disabled={creatingWriting} min="1" /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Task Prompt *</label><textarea placeholder="Write the task prompt here..." value={writingPrompt} onChange={(e) => setWritingPrompt(e.target.value)} disabled={creatingWriting} rows={6} className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowWritingDialog(false); setWritingTitle(""); setWritingDescription(""); setWritingTaskNumber(13); setWritingPrompt(""); setWritingMaxScore(7); setSelectedSectionIdForWriting(null); setDialogError("") }} disabled={creatingWriting}>Cancel</Button>
              <Button onClick={selectedSectionIdForWriting ? handleAddAnotherWriting : handleAddWriting} disabled={creatingWriting || !writingPrompt.trim() || (!selectedSectionIdForWriting && !writingTitle.trim())} className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                {creatingWriting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : <><Plus className="w-4 h-4 mr-2" />{selectedSectionIdForWriting ? "Add Task" : "Add Writing Task"}</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Speaking Dialog ════ */}
      <Dialog open={showSpeakingDialog} onOpenChange={setShowSpeakingDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className=""><DialogTitle className="">{selectedSectionIdForSpeaking ? "Add Another Speaking Task" : "Add Speaking Task"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!selectedSectionIdForSpeaking && (
              <>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Section Title *</label><Input placeholder="e.g., Speaking Tasks" value={speakingTitle} onChange={(e) => setSpeakingTitle(e.target.value)} disabled={creatingSpeaking} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label><Input placeholder="e.g., Complete the speaking tasks" value={speakingDescription} onChange={(e) => setSpeakingDescription(e.target.value)} disabled={creatingSpeaking} /></div>
              </>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Task Number *</label><Input type="number" value={speakingTaskNumber} onChange={(e) => setSpeakingTaskNumber(Number(e.target.value))} disabled={creatingSpeaking} min="1" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Max Score</label><Input type="number" value={speakingMaxScore} onChange={(e) => setSpeakingMaxScore(Number(e.target.value))} disabled={creatingSpeaking} min="1" max="9" /></div>
            </div>
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Task Prompt *</label><textarea placeholder="Write the speaking task prompt here..." value={speakingPrompt} onChange={(e) => setSpeakingPrompt(e.target.value)} disabled={creatingSpeaking} rows={6} className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowSpeakingDialog(false); setSpeakingTitle(""); setSpeakingDescription(""); setSpeakingTaskNumber(1); setSpeakingPrompt(""); setSpeakingMaxScore(9); setSelectedSectionIdForSpeaking(null); setDialogError("") }} disabled={creatingSpeaking}>Cancel</Button>
              <Button onClick={selectedSectionIdForSpeaking ? handleAddAnotherSpeaking : handleAddSpeaking} disabled={creatingSpeaking || !speakingPrompt.trim() || (!selectedSectionIdForSpeaking && !speakingTitle.trim())} className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white">
                {creatingSpeaking ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : <><Plus className="w-4 h-4 mr-2" />{selectedSectionIdForSpeaking ? "Add Task" : "Add Speaking Task"}</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Speaking Grading Dialog ════ */}
      <Dialog open={showSpeakingGradingDialog} onOpenChange={setShowSpeakingGradingDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className=""><DialogTitle className="">Grade Speaking Task</DialogTitle><DialogDescription className="">Provide marks and feedback for the student's speaking submission</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {selectedSpeakingTask && (
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-gray-700"><span className="font-semibold">Task {selectedSpeakingTask.task_number || 1}:</span> {selectedSpeakingTask.prompt}</p>
                <p className="text-xs text-gray-600 mt-2">Student: {selectedStudentForGrading?.slice(0, 12)}...</p>
              </div>
            )}
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Marks * (out of {selectedSpeakingTask?.max_score || 9})</label><Input type="number" value={gradingMarks} onChange={(e) => setGradingMarks(Number(e.target.value))} disabled={gradingSpeaking} min="0" max={selectedSpeakingTask?.max_score || 9} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-2">Feedback (Optional)</label><textarea placeholder="Provide constructive feedback..." value={gradingFeedback} onChange={(e) => setGradingFeedback(e.target.value)} disabled={gradingSpeaking} rows={4} className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900" /></div>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowSpeakingGradingDialog(false); setSelectedSpeakingTask(null); setSelectedStudentForGrading(null); setGradingMarks(0); setGradingFeedback(""); setDialogError("") }} disabled={gradingSpeaking}>Cancel</Button>
              <Button onClick={handleGradeSpeaking} disabled={gradingSpeaking} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                {gradingSpeaking ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : <><CheckCircle className="w-4 h-4 mr-2" />Submit Grade</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Add MCQs to Audio Dialog ════ */}
      <Dialog open={showAddAudioMCQDialog} onOpenChange={setShowAddAudioMCQDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-4xl">
          <DialogHeader className=""><DialogTitle className="">Add MCQs to Audio</DialogTitle><DialogDescription className="">Add multiple choice questions for this audio</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!showCSVOption ? (
              <div className="flex gap-2 mb-4"><Button onClick={() => setShowCSVOption(true)} variant="outline" className="flex-1">📥 Import from CSV</Button></div>
            ) : (
              <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3 mb-4">
                <div className="flex items-center justify-between"><h5 className="font-medium text-gray-900">Import from CSV</h5><Button size="sm" variant="ghost" onClick={() => { setShowCSVOption(false); setCsvFile(null) }} className="text-xs">✕ Back to Manual</Button></div>
                <p className="text-xs text-gray-600">CSV Format: question_text, option_a, option_b, option_c, option_d, correct_answer (A/B/C/D), marks</p>
                <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} disabled={parsingCSV} className="block w-full text-sm border border-gray-300 rounded-lg p-2 bg-white" />
                {csvFile && <p className="text-xs text-gray-500">Selected: {csvFile.name}</p>}
                <Button onClick={handleParseCSV} disabled={parsingCSV || !csvFile} className="w-full bg-blue-500 hover:bg-blue-600 text-white h-8">
                  {parsingCSV ? <><Loader2 className="w-3 h-3 mr-2 animate-spin" />Parsing...</> : <><Plus className="w-3 h-3 mr-1" />Parse CSV</>}
                </Button>
              </div>
            )}
            <MCQForm />
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowAddAudioMCQDialog(false); setSelectedAudioId(null); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]); setDialogError("") }} disabled={addingMCQs}>Cancel</Button>
              <Button onClick={handleAddAudioMCQs} disabled={addingMCQs} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                {addingMCQs ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</> : <><Plus className="w-4 h-4 mr-2" />Add MCQs</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ════ Add MCQs to Reading Dialog ════ */}
      <Dialog open={showAddReadingMCQDialog} onOpenChange={setShowAddReadingMCQDialog}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-4xl">
          <DialogHeader className=""><DialogTitle className="">Add MCQs to Reading</DialogTitle><DialogDescription className="">Add comprehension questions for this reading passage</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
            {dialogError && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3"><AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" /><p className="text-sm text-red-700">{dialogError}</p></div>}
            {!showCSVOption ? (
              <div className="flex gap-2 mb-4"><Button onClick={() => setShowCSVOption(true)} variant="outline" className="flex-1">📥 Import from CSV</Button></div>
            ) : (
              <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3 mb-4">
                <div className="flex items-center justify-between"><h5 className="font-medium text-gray-900">Import from CSV</h5><Button size="sm" variant="ghost" onClick={() => { setShowCSVOption(false); setCsvFile(null) }} className="text-xs">✕ Back to Manual</Button></div>
                <p className="text-xs text-gray-600">CSV Format: question_text, option_a, option_b, option_c, option_d, correct_answer (A/B/C/D), marks</p>
                <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} disabled={parsingCSV} className="block w-full text-sm border border-gray-300 rounded-lg p-2 bg-white" />
                {csvFile && <p className="text-xs text-gray-500">Selected: {csvFile.name}</p>}
                <Button onClick={handleParseCSV} disabled={parsingCSV || !csvFile} className="w-full bg-green-500 hover:bg-green-600 text-white h-8">
                  {parsingCSV ? <><Loader2 className="w-3 h-3 mr-2 animate-spin" />Parsing...</> : <><Plus className="w-3 h-3 mr-1" />Parse CSV</>}
                </Button>
              </div>
            )}
            <MCQForm />
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => { setShowAddReadingMCQDialog(false); setSelectedReadingId(null); setShowCSVOption(false); setCsvFile(null); setMcqQuestions([{ question: "", options: ["", "", "", ""], correct_option: 0 }]); setDialogError("") }} disabled={addingMCQs}>Cancel</Button>
              <Button onClick={handleAddReadingMCQs} disabled={addingMCQs} className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                {addingMCQs ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</> : <><Plus className="w-4 h-4 mr-2" />Add MCQs</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}