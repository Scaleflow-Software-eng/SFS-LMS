"use client"

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft, ArrowRight, Save, Loader2, AlertCircle, CheckCircle, X,
  FileText, Upload, Volume2, Edit, Trash2, Plus, FileCheck,
  ChevronDown, ChevronUp, Eye, List, Copy, ClipboardList,
  BookOpen, PenTool, RefreshCw, Clock, Award, Target,
} from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Course       { id: string; title: string; category?: string }
interface Module       { id: string; title: string }

interface AssessmentListItem {
  id: string; title: string; description?: string; course_id: string
  level?: string; duration?: number; total_score?: number
  passing_score?: number; passing_percentage?: number
  status?: string; is_published?: boolean; created_at?: string
}

// Detail types
interface MCQDetail {
  id: string; question?: string; question_text?: string
  options: string[]; marks?: number; correct_option?: number
}
interface ListeningItem { audio_id: string; audio_url: string; filename: string; file_size?: number; mcqs: MCQDetail[] }
interface ReadingItem   { paragraph_id: string; paragraph?: string; mcqs: MCQDetail[] }
interface WritingItem   { id: string; task_number?: number; prompt?: string; max_score?: number }
interface SpeakingSubmission { id: string; task_id: string; student_id: string; marks?: number; feedback?: string; status?: string }
interface SpeakingItem { id: string; task_number?: number; prompt?: string; max_score?: number; submissions?: SpeakingSubmission[] }
interface Section {
  id: string; assessment_id: string; title: string; description?: string
  listening: ListeningItem[]; reading: ReadingItem[]; writing: WritingItem[]; speaking: SpeakingItem[]
}
interface AssessmentDetail {
  id: string; title: string; description?: string; course_id: string
  level: string; duration: number; total_score: number; passing_score: number
  status?: string; sections?: Section[]
}

// Create-flow types
interface MCQQuestion     { id: string; question_text: string; options: string[]; correct_answer: number; marks: number }
interface WritingQuestion { id: string; prompt: string; marks: number }
interface SpeakingQuestion{ id: string; prompt: string }
interface ListeningQuestion{ id: string; question_text: string; options: string[]; correct_answer: number; marks: number; audioFile: File|null; audioFileName: string }

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getToken() { return localStorage.getItem("access_token") || "" }
function authHeaders(json = true): Record<string, string> {
  const h: Record<string, string> = { Authorization: `Bearer ${getToken()}` }
  if (json) h["Content-Type"] = "application/json"
  return h
}
async function apiPost(path: string, body: object) {
  const r = await fetch(`${API_BASE_URL}${path}`, { method:"POST", headers: authHeaders(), body: JSON.stringify(body) })
  if (!r.ok) { const e = await r.json().catch(()=>({})); throw new Error(e.detail || `Error ${r.status}`) }
  return r.json()
}
async function apiDelete(path: string) {
  const r = await fetch(`${API_BASE_URL}${path}`, { method:"DELETE", headers: authHeaders() })
  if (!r.ok) { const e = await r.json().catch(()=>({})); throw new Error(e.detail || `Error ${r.status}`) }
}

// ─── Small UI pieces ───────────────────────────────────────────────────────────

function ErrorBanner({ msg, onClose }: { msg: string; onClose?: () => void }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
      <span className="text-sm text-red-700 dark:text-red-300 flex-1">{msg}</span>
      {onClose && <button onClick={onClose}><X className="w-4 h-4 text-red-500" /></button>}
    </div>
  )
}
function SuccessBanner({ msg, onClose }: { msg: string; onClose?: () => void }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
      <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
      <span className="text-sm text-green-800 dark:text-green-300 flex-1">{msg}</span>
      {onClose && <button onClick={onClose}><X className="w-4 h-4 text-green-500" /></button>}
    </div>
  )
}
function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>{children}</div>
}
function DFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">{children}</div>
}

// ─── MCQ list inside detail view ───────────────────────────────────────────────
function MCQList({ mcqs, onDelete }: { mcqs: MCQDetail[]; onDelete: (id: string) => void }) {
  if (!mcqs?.length) return null
  return (
    <div className="pt-3 border-t border-gray-200 dark:border-gray-700 mt-3">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Questions ({mcqs.length})</p>
      <div className="space-y-2">
        {mcqs.map((mcq, i) => (
          <div key={mcq.id ?? i} className="bg-gray-50 dark:bg-gray-900 rounded p-2.5">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">Q{i+1}. {mcq.question ?? mcq.question_text ?? "(empty)"}</p>
              <button onClick={() => onDelete(mcq.id)} className="text-red-400 hover:text-red-600 flex-shrink-0 mt-0.5"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-1 ml-3">
              {(mcq.options ?? []).map((opt, oi) => (
                <div key={oi} className={`text-xs px-2 py-1 rounded ${mcq.correct_option === oi ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 font-medium" : "text-gray-600 dark:text-gray-400"}`}>
                  {String.fromCharCode(65+oi)}) {opt || "(empty)"}{mcq.correct_option === oi && " ✓"}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── MCQ Draft editor ─────────────────────────────────────────────────────────
interface MCQDraft { question: string; options: [string,string,string,string]; correct_option: number }
const BLANK_MCQ: MCQDraft = { question: "", options: ["","","",""], correct_option: 0 }

function MCQEditor({ drafts, setDrafts, showCsv, setShowCsv, csvFile, setCsvFile, onParseCSV, busy }:
  { drafts: MCQDraft[]; setDrafts: React.Dispatch<React.SetStateAction<MCQDraft[]>>; showCsv: boolean; setShowCsv: (v:boolean)=>void; csvFile: File|null; setCsvFile: (f:File|null)=>void; onParseCSV: ()=>void; busy: boolean }) {

  function updateOption(qi: number, oi: number, val: string) {
    setDrafts(p => p.map((d,i) => { if (i!==qi) return d; const opts=[...d.options] as [string,string,string,string]; opts[oi]=val; return {...d,options:opts} }))
  }

  return (
    <div className="space-y-4">
      {!showCsv
        ? <button onClick={()=>setShowCsv(true)} className="text-xs text-blue-600 dark:text-blue-400 underline">📥 Import from CSV</button>
        : (
          <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-3 bg-blue-50 dark:bg-blue-900/20 space-y-2">
            <div className="flex justify-between"><p className="text-sm font-medium text-gray-900 dark:text-white">Import from CSV</p><button onClick={()=>{setShowCsv(false);setCsvFile(null)}} className="text-xs text-gray-400">✕</button></div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Format: question_text, option_a, option_b, option_c, option_d, correct_answer (A–D)</p>
            <input type="file" accept=".csv" onChange={e=>setCsvFile(e.target.files?.[0]??null)} className="block w-full text-xs border border-gray-300 dark:border-gray-600 rounded p-1.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            <Button onClick={onParseCSV} disabled={busy||!csvFile} className="w-full h-8 text-xs bg-blue-600 text-white">
              {busy ? <><Loader2 className="w-3 h-3 mr-1 animate-spin"/>Parsing…</> : "Parse CSV"}
            </Button>
          </div>
        )
      }
      {drafts.map((mcq, qi) => (
        <div key={qi} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Q{qi+1}</p>
            {drafts.length>1 && <button onClick={()=>setDrafts(p=>p.filter((_,i)=>i!==qi))} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4"/></button>}
          </div>
          <div className="space-y-2">
            <Input placeholder="Question *" value={mcq.question} onChange={e=>setDrafts(p=>p.map((d,i)=>i===qi?{...d,question:e.target.value}:d))} className="text-sm"/>
            <div className="grid grid-cols-2 gap-2">
              {([0,1,2,3] as const).map(oi=>(
                <div key={oi}>
                  <p className="text-xs text-gray-500 mb-0.5">Option {String.fromCharCode(65+oi)}{mcq.correct_option===oi?" ✓":""}</p>
                  <Input placeholder={`Option ${String.fromCharCode(65+oi)}`} value={mcq.options[oi]} onChange={e=>updateOption(qi,oi,e.target.value)} className="text-sm"/>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Correct Answer</p>
              <select value={mcq.correct_option} onChange={e=>setDrafts(p=>p.map((d,i)=>i===qi?{...d,correct_option:Number(e.target.value)}:d))}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white">
                {[0,1,2,3].map(oi=><option key={oi} value={oi}>{String.fromCharCode(65+oi)}</option>)}
              </select>
            </div>
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={()=>setDrafts(p=>[...p,{...BLANK_MCQ}])} className="w-full text-sm">
        <Plus className="w-4 h-4 mr-2"/>Add Another Question
      </Button>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ─── DETAIL VIEW (inline, no navigation) ─────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════

function AssessmentDetail({
  assessmentId, courses, onBack, onDeleted,
}: {
  assessmentId: string
  courses: Course[]
  onBack: () => void
  onDeleted: () => void
}) {
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null)
  const [loading, setLoading]       = useState(true)
  const [fetchErr, setFetchErr]     = useState("")
  const [retryN, setRetryN]         = useState(0)
  const [successMsg, setSuccessMsg] = useState("")
  const [actionErr, setActionErr]   = useState("")
  const [dialogErr, setDialogErr]   = useState("")
  const [busyMap, setBusyMap]       = useState<Record<string,boolean>>({})
  const [expanded, setExpanded]     = useState<Set<string>>(new Set())
  const [deletingAll, setDeletingAll] = useState(false)
  const abortRef = useRef<AbortController|null>(null)

  // Add-section dialogs
  const [sectionPicker, setSectionPicker] = useState(false)
  const [audioDialog,   setAudioDialog]   = useState<{open:boolean;sectionId:string|null}>({open:false,sectionId:null})
  const [readingDialog, setReadingDialog] = useState<{open:boolean;sectionId:string|null}>({open:false,sectionId:null})
  const [writingDialog, setWritingDialog] = useState<{open:boolean;sectionId:string|null}>({open:false,sectionId:null})
  const [speakingDialog,setSpeakingDialog]= useState<{open:boolean;sectionId:string|null}>({open:false,sectionId:null})
  const [mcqDialog,     setMcqDialog]     = useState<{open:boolean;type:"audio"|"reading";targetId:string|null}>({open:false,type:"audio",targetId:null})
  const [gradeDialog,   setGradeDialog]   = useState<{open:boolean;task:SpeakingItem|null;studentId:string|null}>({open:false,task:null,studentId:null})

  // Form state
  const [audioFile,   setAudioFile]   = useState<File|null>(null)
  const [audioTitle,  setAudioTitle]  = useState(""); const [audioDesc,  setAudioDesc]  = useState("")
  const [readingTitle,setReadingTitle]= useState(""); const [readingDesc,setReadingDesc]= useState(""); const [readingPara,setReadingPara]= useState("")
  const [writingTitle,setWritingTitle]= useState(""); const [writingDesc,setWritingDesc]= useState("")
  const [writingTask, setWritingTask] = useState<13|14>(13); const [writingPrompt,setWritingPrompt]=useState(""); const [writingMax,setWritingMax]=useState(7)
  const [speakingTitle,setSpeakingTitle]=useState(""); const [speakingDesc,setSpeakingDesc]=useState("")
  const [speakingTask,setSpeakingTask]=useState(1); const [speakingPrompt,setSpeakingPrompt]=useState(""); const [speakingMax,setSpeakingMax]=useState(9)
  const [mcqDrafts,   setMcqDrafts]  = useState<MCQDraft[]>([{...BLANK_MCQ}])
  const [showCsv,     setShowCsv]    = useState(false)
  const [csvFile,     setCsvFile]    = useState<File|null>(null)
  const [gradeMarks,  setGradeMarks] = useState(0); const [gradeFeedback,setGradeFeedback]=useState("")

  const busy = (k:string) => !!busyMap[k]
  const setBusy = (k:string,v:boolean) => setBusyMap(p=>({...p,[k]:v}))
  const toast = (msg:string,err=false) => { if(err){setActionErr(msg);setTimeout(()=>setActionErr(""),4000)}else{setSuccessMsg(msg);setTimeout(()=>setSuccessMsg(""),3000)} }
  const rde = () => setDialogErr("")
  const getCourseTitle = (id:string) => courses.find(c=>c.id===id)?.title??"—"

  // Fetch
  const fetchDetail = useCallback(async () => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setLoading(true); setFetchErr("")
    try {
      const r = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/details`, {
        headers: authHeaders(), signal: abortRef.current.signal,
      })
      if (!r.ok) { const e=await r.json().catch(()=>({})); throw new Error(e.detail||`Server error ${r.status}`) }
      const data = await r.json()
      setAssessment(data.assessment || data)
    } catch(e:unknown) {
      if ((e as Error).name==="AbortError") return
      setFetchErr(e instanceof Error ? e.message : "Failed to load")
    } finally { setLoading(false) }
  }, [assessmentId])

  useEffect(() => { fetchDetail(); return ()=>abortRef.current?.abort() }, [fetchDetail, retryN])

  // Toggle section expand
  const toggle = (id:string) => setExpanded(p=>{const n=new Set(p);n.has(id)?n.delete(id):n.add(id);return n})

  // Create section
  async function createSection(title:string, desc:string) {
    const d = await apiPost("/assessments/sections", { assessment_id: assessmentId, title, description: desc||null })
    return d.section.id as string
  }

  // ── Audio ──
  async function doAddAudio() {
    if (!audioFile) { setDialogErr("Please select an audio file"); return }
    if (!audioDialog.sectionId && !audioTitle.trim()) { setDialogErr("Section title is required"); return }
    setBusy("audio",true); rde()
    try {
      const sid = audioDialog.sectionId ?? await createSection(audioTitle, audioDesc)
      const fd=new FormData(); fd.append("file",audioFile)
      const r=await fetch(`${API_BASE_URL}/assessments/sections/audio?section_id=${sid}`,{method:"POST",headers:{Authorization:`Bearer ${getToken()}`},body:fd})
      if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(e.detail||"Upload failed")}
      const {audio_id}=await r.json()
      await fetchDetail()
      setAudioDialog({open:false,sectionId:null}); setAudioFile(null); setAudioTitle(""); setAudioDesc("")
      toast("Audio added! Attach MCQs below.")
      setTimeout(()=>openMcq("audio",audio_id),400)
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("audio",false)}
  }

  // ── Reading ──
  async function doAddReading() {
    if (!readingDialog.sectionId && !readingTitle.trim()){setDialogErr("Title required");return}
    if (!readingPara.trim()){setDialogErr("Paragraph required");return}
    setBusy("reading",true); rde()
    try {
      const sid=readingDialog.sectionId??await createSection(readingTitle,readingDesc)
      const d=await apiPost("/assessments/sections/reading",{section_id:sid,paragraph:readingPara,mcqs:[]})
      const rid=d.paragraph_id||d.id
      await fetchDetail()
      setReadingDialog({open:false,sectionId:null}); setReadingPara(""); setReadingTitle(""); setReadingDesc("")
      toast("Passage added!")
      setTimeout(()=>openMcq("reading",rid),400)
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("reading",false)}
  }

  // ── Writing ──
  async function doAddWriting() {
    if (!writingDialog.sectionId && !writingTitle.trim()){setDialogErr("Title required");return}
    if (!writingPrompt.trim()){setDialogErr("Prompt required");return}
    setBusy("writing",true); rde()
    try {
      const sid=writingDialog.sectionId??await createSection(writingTitle,writingDesc)
      await apiPost("/assessments/sections/writing/tasks",{section_id:sid,task_number:writingTask,prompt:writingPrompt,max_score:writingMax})
      await fetchDetail()
      setWritingDialog({open:false,sectionId:null}); setWritingPrompt(""); setWritingTitle(""); setWritingDesc("")
      toast("Writing task added!")
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("writing",false)}
  }

  // ── Speaking ──
  async function doAddSpeaking() {
    if (!speakingDialog.sectionId && !speakingTitle.trim()){setDialogErr("Title required");return}
    if (!speakingPrompt.trim()){setDialogErr("Prompt required");return}
    setBusy("speaking",true); rde()
    try {
      const sid=speakingDialog.sectionId??await createSection(speakingTitle,speakingDesc)
      await apiPost("/assessments/sections/speaking/tasks",{section_id:sid,task_number:speakingTask,prompt:speakingPrompt,max_score:speakingMax})
      await fetchDetail()
      setSpeakingDialog({open:false,sectionId:null}); setSpeakingPrompt(""); setSpeakingTitle(""); setSpeakingDesc("")
      toast("Speaking task added!")
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("speaking",false)}
  }

  // ── MCQ ──
  function openMcq(type:"audio"|"reading",targetId:string){
    setMcqDrafts([{...BLANK_MCQ}]); setCsvFile(null); setShowCsv(false); rde()
    setMcqDialog({open:true,type,targetId})
  }
  async function doParseCSV(){
    if(!csvFile){setDialogErr("Select a CSV file");return}
    setBusy("csv",true); rde()
    try {
      const fd=new FormData(); fd.append("file",csvFile)
      const r=await fetch(`${API_BASE_URL}/assessments/parse-mcq-csv`,{method:"POST",headers:{Authorization:`Bearer ${getToken()}`},body:fd})
      if(!r.ok){const e=await r.json().catch(()=>({}));throw new Error(e.detail||"Parse failed")}
      const {questions}=await r.json()
      setMcqDrafts(questions.map((q:any)=>({
        question:q.question_text,
        options:[q.options[0]?.option_text||"",q.options[1]?.option_text||"",q.options[2]?.option_text||"",q.options[3]?.option_text||""] as [string,string,string,string],
        correct_option:q.options.findIndex((o:any)=>o.is_correct)??0,
      })))
      setShowCsv(false); setCsvFile(null); toast(`${questions.length} questions imported`)
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("csv",false)}
  }
  async function doSubmitMCQs(){
    const {type,targetId}=mcqDialog
    if(!targetId) return
    const valid=mcqDrafts.filter(d=>d.question.trim())
    if(!valid.length){setDialogErr("Add at least one question");return}
    setBusy("mcq",true); rde()
    try {
      if(type==="audio") await apiPost("/assessments/sections/audio/mcqs",{audio_id:targetId,mcqs:valid})
      else               await apiPost("/assessments/sections/reading/mcqs",{paragraph_id:targetId,mcqs:valid})
      await fetchDetail()
      setMcqDialog({open:false,type:"audio",targetId:null})
      toast(`${valid.length} MCQ(s) added!`)
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("mcq",false)}
  }

  // ── Grade ──
  async function doGrade(){
    const {task,studentId}=gradeDialog
    if(!task||!studentId) return
    if(gradeMarks<0||gradeMarks>(task.max_score??9)){setDialogErr(`Marks must be 0–${task.max_score??9}`);return}
    setBusy("grade",true); rde()
    try {
      await apiPost("/assessments/sections/speaking/grade",{task_id:task.id,student_id:studentId,marks:gradeMarks,feedback:gradeFeedback||null})
      await fetchDetail()
      setGradeDialog({open:false,task:null,studentId:null})
      toast("Graded successfully!")
    } catch(e:unknown){setDialogErr(e instanceof Error?e.message:"Failed")}
    finally{setBusy("grade",false)}
  }

  // ── Deletes ──
  async function confirmDel(msg:string,fn:()=>Promise<void>){
    if(!window.confirm(msg)) return
    try{await fn(); await fetchDetail(); toast("Deleted.")}
    catch(e:unknown){toast(e instanceof Error?e.message:"Delete failed",true)}
  }
  const delSection    =(id:string)=>confirmDel("Delete this entire section and all its content?",()=>apiDelete(`/assessments/sections/${id}`))
  const delAudio      =(id:string)=>confirmDel("Delete this audio and its MCQs?",()=>apiDelete(`/assessments/audio/${id}`))
  const delAudioMCQs  =(id:string)=>confirmDel("Clear all MCQs for this audio?",()=>apiDelete(`/assessments/audio-mcqs/${id}`))
  const delAudioMCQ   =(id:string)=>confirmDel("Delete this MCQ?",()=>apiDelete(`/assessments/mcqs/audio/${id}`))
  const delReading    =(id:string)=>confirmDel("Delete this passage and its MCQs?",()=>apiDelete(`/assessments/reading/${id}`))
  const delReadingMCQs=(id:string)=>confirmDel("Clear all MCQs for this reading?",()=>apiDelete(`/assessments/reading-mcqs/${id}`))
  const delReadingMCQ =(id:string)=>confirmDel("Delete this MCQ?",()=>apiDelete(`/assessments/mcqs/reading/${id}`))
  const delWriting    =(id:string)=>confirmDel("Delete this writing task?",()=>apiDelete(`/assessments/writing/tasks/${id}`))
  const delSpeaking   =(id:string)=>confirmDel("Delete this speaking task?",()=>apiDelete(`/assessments/speaking/tasks/${id}`))
  async function doDeleteAll(){
    if(!assessment) return
    if(!window.confirm(`Permanently delete "${assessment.title}" and ALL content? This cannot be undone.`)) return
    setDeletingAll(true)
    try{await apiDelete(`/assessments/${assessmentId}`); toast("Assessment deleted."); setTimeout(()=>onDeleted(),800)}
    catch(e:unknown){toast(e instanceof Error?e.message:"Failed",true); setDeletingAll(false)}
  }

  function getSectionType(s:Section){
    if(s.listening?.length) return "Listening"
    if(s.reading?.length)   return "Reading"
    if(s.writing?.length)   return "Writing"
    if(s.speaking?.length)  return "Speaking"
    return "Empty"
  }

  // ── Loading / Error ──
  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-blue-600"/>
      <p className="text-gray-500 dark:text-gray-400">Loading assessment…</p>
    </div>
  )
  if (fetchErr || !assessment) return (
    <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
      <AlertCircle className="w-12 h-12 text-red-500"/>
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Couldn't load assessment</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{fetchErr || "Assessment not found."}</p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack}><ArrowLeft className="w-4 h-4 mr-2"/>Back</Button>
        <Button onClick={()=>setRetryN(n=>n+1)} className="bg-blue-600 hover:bg-blue-700 text-white">
          <RefreshCw className="w-4 h-4 mr-2"/>Try Again
        </Button>
      </div>
    </div>
  )

  // ── Main detail render ──
  return (
    <div className="space-y-6">
      {/* Back + banners */}
      <Button variant="outline" onClick={onBack} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2"/>Back to All Assessments
      </Button>
      {actionErr  && <ErrorBanner   msg={actionErr}  onClose={()=>setActionErr("")}/>}
      {successMsg && <SuccessBanner msg={successMsg} onClose={()=>setSuccessMsg("")}/>}

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
          <div className="flex items-start gap-4 flex-1">
            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-white"/>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{assessment.title}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{getCourseTitle(assessment.course_id)}</p>
              {assessment.description && <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{assessment.description}</p>}
            </div>
          </div>
          {assessment.level && <Badge variant="outline" className={undefined}>{assessment.level}</Badge>}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            {icon:<Clock className="w-4 h-4"/>,  label:"Duration",     value:assessment.duration,     unit:"min"},
            {icon:<Award className="w-4 h-4"/>,  label:"Total Marks",  value:assessment.total_score,  unit:""},
            {icon:<Target className="w-4 h-4"/>, label:"Passing Score",value:assessment.passing_score,unit:""},
            {icon:<FileText className="w-4 h-4"/>,label:"Sections",    value:assessment.sections?.length??0,unit:""},
          ].map(s=>(
            <div key={s.label} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1 text-gray-400">{s.icon}<p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p></div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}{s.unit&&<span className="text-xs font-normal ml-1 text-gray-400">{s.unit}</span>}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          {/* Add Section picker */}
          <Dialog open={sectionPicker} onOpenChange={setSectionPicker}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="w-4 h-4 mr-2"/>Add Section</Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <DialogHeader className={""}><DialogTitle className={""}>Choose Section Type</DialogTitle></DialogHeader>
              <div className="grid gap-3 py-2">
                {[
                  {type:"audio"   as const,icon:<Volume2 className="w-5 h-5 text-blue-600"/>,   label:"Listening / Audio", desc:"Upload audio + MCQs"},
                  {type:"reading" as const,icon:<BookOpen className="w-5 h-5 text-green-600"/>, label:"Reading",           desc:"Passage + comprehension MCQs"},
                  {type:"writing" as const,icon:<PenTool  className="w-5 h-5 text-purple-600"/>,label:"Writing",           desc:"Writing tasks"},
                  {type:"speaking"as const,icon:<Volume2  className="w-5 h-5 text-cyan-600"/>,  label:"Speaking",          desc:"Speaking prompts"},
                ].map(item=>(
                  <button key={item.type} onClick={()=>{
                    setSectionPicker(false); rde()
                    if(item.type==="audio")    {setAudioTitle("");setAudioDesc("");setAudioFile(null);setAudioDialog({open:true,sectionId:null})}
                    if(item.type==="reading")  {setReadingTitle("");setReadingDesc("");setReadingPara("");setReadingDialog({open:true,sectionId:null})}
                    if(item.type==="writing")  {setWritingTitle("");setWritingDesc("");setWritingPrompt("");setWritingMax(7);setWritingTask(13);setWritingDialog({open:true,sectionId:null})}
                    if(item.type==="speaking") {setSpeakingTitle("");setSpeakingDesc("");setSpeakingPrompt("");setSpeakingMax(9);setSpeakingTask(1);setSpeakingDialog({open:true,sectionId:null})}
                  }}
                    className="p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-left">
                    <div className="flex items-center gap-3">
                      {item.icon}
                      <div><p className="font-semibold text-gray-900 dark:text-white text-sm">{item.label}</p><p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p></div>
                    </div>
                  </button>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={doDeleteAll} disabled={deletingAll} className="border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
            {deletingAll?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Deleting…</>:<><Trash2 className="w-4 h-4 mr-2"/>Delete Assessment</>}
          </Button>
        </div>
      </div>

      {/* Sections */}
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Sections</h2>

      {!assessment.sections?.length ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center py-16 text-center">
          <FileText className="w-10 h-10 text-gray-300 mb-3"/>
          <p className="font-semibold text-gray-700 dark:text-gray-300">No sections yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Section" above.</p>
        </div>
      ) : assessment.sections.map((section,si)=>(
        <div key={section.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Section header */}
          <div className="p-5 cursor-pointer select-none hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors" onClick={()=>toggle(section.id)}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                  {section.listening?.length?<Volume2 className="w-4 h-4"/>:section.reading?.length?<BookOpen className="w-4 h-4"/>:section.writing?.length?<PenTool className="w-4 h-4"/>:<Volume2 className="w-4 h-4"/>}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900 dark:text-white text-sm">Section {si+1}: {section.title}</span>
                    <Badge variant="secondary" className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">{getSectionType(section)}</Badge>
                  </div>
                  {section.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{section.description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={e=>{e.stopPropagation();delSection(section.id)}} className="text-red-400 hover:text-red-600 p-1"><Trash2 className="w-4 h-4"/></button>
                {expanded.has(section.id)?<ChevronUp className="w-4 h-4 text-gray-400"/>:<ChevronDown className="w-4 h-4 text-gray-400"/>}
              </div>
            </div>
          </div>

          {/* Section body */}
          {expanded.has(section.id) && (
            <div className="border-t border-gray-200 dark:border-gray-700 p-5 bg-gray-50 dark:bg-gray-900/50 space-y-6">

              {/* Listening */}
              {!!section.listening?.length && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Volume2 className="w-4 h-4"/>Listening ({section.listening.length})</h4>
                    {section.listening.length<5 && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={()=>{setAudioFile(null);setAudioTitle("");setAudioDesc("");rde();setAudioDialog({open:true,sectionId:section.id})}}><Plus className="w-3 h-3 mr-1"/>Add Audio</Button>}
                  </div>
                  <div className="space-y-3">
                    {section.listening.map((audio,ai)=>(
                      <div key={audio.audio_id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Audio {ai+1}: {audio.filename}</p>
                        <audio controls src={audio.audio_url} className="w-full h-9 mb-3"/>
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Button size="sm" onClick={()=>openMcq("audio",audio.audio_id)} className="bg-blue-600 hover:bg-blue-700 text-white h-7 text-xs"><Plus className="w-3 h-3 mr-1"/>Add MCQs</Button>
                          {!!audio.mcqs?.length && <Button size="sm" variant="outline" onClick={()=>delAudioMCQs(audio.audio_id)} className="text-orange-600 h-7 text-xs"><Trash2 className="w-3 h-3 mr-1"/>Clear MCQs</Button>}
                          <Button size="sm" variant="outline" onClick={()=>delAudio(audio.audio_id)} className="text-red-600 h-7 text-xs"><Trash2 className="w-3 h-3 mr-1"/>Delete</Button>
                        </div>
                        <MCQList mcqs={audio.mcqs??[]} onDelete={delAudioMCQ}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reading */}
              {!!section.reading?.length && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2"><BookOpen className="w-4 h-4"/>Reading ({section.reading.length})</h4>
                    {section.reading.length<5 && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={()=>{setReadingPara("");setReadingTitle("");setReadingDesc("");rde();setReadingDialog({open:true,sectionId:section.id})}}><Plus className="w-3 h-3 mr-1"/>Add Passage</Button>}
                  </div>
                  <div className="space-y-3">
                    {section.reading.map((r,ri)=>(
                      <div key={r.paragraph_id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Passage {ri+1}</p>
                        {r.paragraph && <div className="bg-gray-50 dark:bg-gray-900 rounded p-3 text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3 border border-gray-200 dark:border-gray-700">{r.paragraph}</div>}
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Button size="sm" onClick={()=>openMcq("reading",r.paragraph_id)} className="bg-green-600 hover:bg-green-700 text-white h-7 text-xs"><Plus className="w-3 h-3 mr-1"/>Add MCQs</Button>
                          {!!r.mcqs?.length && <Button size="sm" variant="outline" onClick={()=>delReadingMCQs(r.paragraph_id)} className="text-orange-600 h-7 text-xs"><Trash2 className="w-3 h-3 mr-1"/>Clear MCQs</Button>}
                          <Button size="sm" variant="outline" onClick={()=>delReading(r.paragraph_id)} className="text-red-600 h-7 text-xs"><Trash2 className="w-3 h-3 mr-1"/>Delete</Button>
                        </div>
                        <MCQList mcqs={r.mcqs??[]} onDelete={delReadingMCQ}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Writing */}
              {!!section.writing?.length && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2"><PenTool className="w-4 h-4"/>Writing ({section.writing.length})</h4>
                    {section.writing.length<5 && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={()=>{setWritingPrompt("");setWritingTitle("");setWritingDesc("");setWritingTask(13);setWritingMax(7);rde();setWritingDialog({open:true,sectionId:section.id})}}><Plus className="w-3 h-3 mr-1"/>Add Task</Button>}
                  </div>
                  <div className="space-y-3">
                    {section.writing.map((task,ti)=>(
                      <div key={task.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-gray-900 dark:text-white text-sm">Task {task.task_number??ti+1}</p>
                              {task.max_score && <Badge variant="secondary" className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">Max {task.max_score}</Badge>}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{task.prompt||"(no prompt)"}</p>
                          </div>
                          <button onClick={()=>delWriting(task.id)} className="text-red-400 hover:text-red-600 flex-shrink-0"><Trash2 className="w-4 h-4"/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Speaking */}
              {!!section.speaking?.length && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2"><Volume2 className="w-4 h-4"/>Speaking ({section.speaking.length})</h4>
                    {section.speaking.length<5 && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={()=>{setSpeakingPrompt("");setSpeakingTitle("");setSpeakingDesc("");setSpeakingTask(1);setSpeakingMax(9);rde();setSpeakingDialog({open:true,sectionId:section.id})}}><Plus className="w-3 h-3 mr-1"/>Add Task</Button>}
                  </div>
                  <div className="space-y-3">
                    {section.speaking.map((task,ti)=>(
                      <div key={task.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 dark:text-white text-sm">Task {task.task_number??ti+1}</p>
                            {task.max_score && <Badge variant="secondary" className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">Max {task.max_score}</Badge>}
                          </div>
                          <button onClick={()=>delSpeaking(task.id)} className="text-red-400 hover:text-red-600 flex-shrink-0"><Trash2 className="w-4 h-4"/></button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{task.prompt||"(no prompt)"}</p>
                        {!!task.submissions?.length && (
                          <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                            <p className="text-xs font-semibold text-gray-500 mb-2">Submissions ({task.submissions.length})</p>
                            <div className="space-y-2">
                              {task.submissions.map(sub=>(
                                <div key={sub.id} className="flex items-center justify-between gap-3 bg-gray-50 dark:bg-gray-700/50 rounded p-3">
                                  <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">Student: {sub.student_id.slice(0,10)}…</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Badge variant="outline" className={sub.status==="graded"?"bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300":"bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"}>
                                        {sub.status??"Submitted"}
                                      </Badge>
                                      {sub.marks!==undefined && <span className="text-xs text-gray-500">{sub.marks}/{task.max_score??9} marks</span>}
                                    </div>
                                    {sub.feedback && <p className="text-xs text-gray-400 mt-1 italic">{sub.feedback}</p>}
                                  </div>
                                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap" onClick={()=>{
                                    setGradeDialog({open:true,task,studentId:sub.student_id})
                                    setGradeMarks(sub.marks??0); setGradeFeedback(sub.feedback??""); rde()
                                  }}>{sub.marks!==undefined?"Edit":"Grade"}</Button>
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
        </div>
      ))}

      {/* ── Dialogs ── */}

      {/* Audio */}
      <Dialog open={audioDialog.open} onOpenChange={o=>{if(!o)setAudioDialog({open:false,sectionId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-md">
          <DialogHeader className={""}><DialogTitle className={""}>{audioDialog.sectionId?"Add Another Audio":"Add Audio Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto py-2">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            {!audioDialog.sectionId && <>
              <FieldRow label="Section Title *"><Input value={audioTitle} onChange={e=>setAudioTitle(e.target.value)} placeholder="e.g. Listening Section 1"/></FieldRow>
              <FieldRow label="Description"><Input value={audioDesc} onChange={e=>setAudioDesc(e.target.value)} placeholder="Optional"/></FieldRow>
            </>}
            <FieldRow label="Audio File * (MP3, WAV, OGG)">
              <input type="file" accept="audio/*" onChange={e=>setAudioFile(e.target.files?.[0]??null)} className="block w-full text-sm border border-gray-300 dark:border-gray-600 rounded-lg p-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"/>
              {audioFile && <p className="text-xs text-gray-400 mt-1">{audioFile.name}</p>}
            </FieldRow>
            <DFooter>
              <Button variant="outline" onClick={()=>setAudioDialog({open:false,sectionId:null})} disabled={busy("audio")}>Cancel</Button>
              <Button onClick={doAddAudio} disabled={busy("audio")||!audioFile||(!audioDialog.sectionId&&!audioTitle.trim())} className="bg-blue-600 text-white">
                {busy("audio")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Uploading…</>:<><Plus className="w-4 h-4 mr-2"/>Add</>}
              </Button>
            </DFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reading */}
      <Dialog open={readingDialog.open} onOpenChange={o=>{if(!o)setReadingDialog({open:false,sectionId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-lg">
          <DialogHeader className={""}><DialogTitle className={""}>{readingDialog.sectionId?"Add Another Passage":"Add Reading Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto py-2">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            {!readingDialog.sectionId && <>
              <FieldRow label="Section Title *"><Input value={readingTitle} onChange={e=>setReadingTitle(e.target.value)} placeholder="e.g. Reading Passage 1"/></FieldRow>
              <FieldRow label="Description"><Input value={readingDesc} onChange={e=>setReadingDesc(e.target.value)} placeholder="Optional"/></FieldRow>
            </>}
            <FieldRow label="Reading Paragraph *">
              <textarea rows={6} value={readingPara} onChange={e=>setReadingPara(e.target.value)} placeholder="Paste passage here…" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"/>
            </FieldRow>
            <DFooter>
              <Button variant="outline" onClick={()=>setReadingDialog({open:false,sectionId:null})} disabled={busy("reading")}>Cancel</Button>
              <Button onClick={doAddReading} disabled={busy("reading")||!readingPara.trim()||(!readingDialog.sectionId&&!readingTitle.trim())} className="bg-green-600 text-white">
                {busy("reading")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Creating…</>:<><Plus className="w-4 h-4 mr-2"/>Add</>}
              </Button>
            </DFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Writing */}
      <Dialog open={writingDialog.open} onOpenChange={o=>{if(!o)setWritingDialog({open:false,sectionId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-lg">
          <DialogHeader className={""}><DialogTitle className={""}>{writingDialog.sectionId?"Add Another Task":"Add Writing Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto py-2">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            {!writingDialog.sectionId && <>
              <FieldRow label="Section Title *"><Input value={writingTitle} onChange={e=>setWritingTitle(e.target.value)} placeholder="e.g. Writing Tasks"/></FieldRow>
              <FieldRow label="Description"><Input value={writingDesc} onChange={e=>setWritingDesc(e.target.value)} placeholder="Optional"/></FieldRow>
            </>}
            <div className="grid grid-cols-2 gap-4">
              <FieldRow label="Task Number">
                <select value={writingTask} onChange={e=>setWritingTask(Number(e.target.value) as 13|14)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                  <option value={13}>Task 13</option><option value={14}>Task 14</option>
                </select>
              </FieldRow>
              <FieldRow label="Max Score"><Input type="number" min="1" value={writingMax} onChange={e=>setWritingMax(Number(e.target.value))}/></FieldRow>
            </div>
            <FieldRow label="Prompt *">
              <textarea rows={5} value={writingPrompt} onChange={e=>setWritingPrompt(e.target.value)} placeholder="Task prompt…" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"/>
            </FieldRow>
            <DFooter>
              <Button variant="outline" onClick={()=>setWritingDialog({open:false,sectionId:null})} disabled={busy("writing")}>Cancel</Button>
              <Button onClick={doAddWriting} disabled={busy("writing")||!writingPrompt.trim()||(!writingDialog.sectionId&&!writingTitle.trim())} className="bg-purple-600 text-white">
                {busy("writing")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Creating…</>:<><Plus className="w-4 h-4 mr-2"/>Add</>}
              </Button>
            </DFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Speaking */}
      <Dialog open={speakingDialog.open} onOpenChange={o=>{if(!o)setSpeakingDialog({open:false,sectionId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-lg">
          <DialogHeader className={""}><DialogTitle className={""}>{speakingDialog.sectionId?"Add Another Task":"Add Speaking Section"}</DialogTitle></DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto py-2">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            {!speakingDialog.sectionId && <>
              <FieldRow label="Section Title *"><Input value={speakingTitle} onChange={e=>setSpeakingTitle(e.target.value)} placeholder="e.g. Speaking Tasks"/></FieldRow>
              <FieldRow label="Description"><Input value={speakingDesc} onChange={e=>setSpeakingDesc(e.target.value)} placeholder="Optional"/></FieldRow>
            </>}
            <div className="grid grid-cols-2 gap-4">
              <FieldRow label="Task Number"><Input type="number" min="1" value={speakingTask} onChange={e=>setSpeakingTask(Number(e.target.value))}/></FieldRow>
              <FieldRow label="Max Score"><Input type="number" min="1" max="9" value={speakingMax} onChange={e=>setSpeakingMax(Number(e.target.value))}/></FieldRow>
            </div>
            <FieldRow label="Prompt *">
              <textarea rows={5} value={speakingPrompt} onChange={e=>setSpeakingPrompt(e.target.value)} placeholder="Speaking prompt…" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"/>
            </FieldRow>
            <DFooter>
              <Button variant="outline" onClick={()=>setSpeakingDialog({open:false,sectionId:null})} disabled={busy("speaking")}>Cancel</Button>
              <Button onClick={doAddSpeaking} disabled={busy("speaking")||!speakingPrompt.trim()||(!speakingDialog.sectionId&&!speakingTitle.trim())} className="bg-cyan-600 text-white">
                {busy("speaking")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Creating…</>:<><Plus className="w-4 h-4 mr-2"/>Add</>}
              </Button>
            </DFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* MCQ */}
      <Dialog open={mcqDialog.open} onOpenChange={o=>{if(!o)setMcqDialog({open:false,type:"audio",targetId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-2xl">
          <DialogHeader className={""}>
            <DialogTitle className={""}>Add MCQs — {mcqDialog.type==="audio"?"Audio":"Reading"}</DialogTitle>
            <DialogDescription className={""}>Add questions. Use CSV import for bulk entry.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto py-2 pr-1">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            <MCQEditor drafts={mcqDrafts} setDrafts={setMcqDrafts} showCsv={showCsv} setShowCsv={setShowCsv} csvFile={csvFile} setCsvFile={setCsvFile} onParseCSV={doParseCSV} busy={busy("csv")}/>
          </div>
          <DFooter>
            <Button variant="outline" onClick={()=>setMcqDialog({open:false,type:"audio",targetId:null})} disabled={busy("mcq")}>Cancel</Button>
            <Button onClick={doSubmitMCQs} disabled={busy("mcq")} className={mcqDialog.type==="audio"?"bg-blue-600 text-white":"bg-green-600 text-white"}>
              {busy("mcq")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Saving…</>:<><Plus className="w-4 h-4 mr-2"/>Save {mcqDrafts.filter(d=>d.question.trim()).length} MCQ(s)</>}
            </Button>
          </DFooter>
        </DialogContent>
      </Dialog>

      {/* Grade Speaking */}
      <Dialog open={gradeDialog.open} onOpenChange={o=>{if(!o)setGradeDialog({open:false,task:null,studentId:null})}}>
        <DialogContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-md">
          <DialogHeader className={""}><DialogTitle className={""}>Grade Speaking</DialogTitle><DialogDescription className={""}>Student: {gradeDialog.studentId?.slice(0,12)}…</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            {dialogErr && <ErrorBanner msg={dialogErr}/>}
            {gradeDialog.task && <div className="bg-blue-50 dark:bg-blue-900/20 rounded p-3 text-sm text-gray-700 dark:text-gray-300 border border-blue-200 dark:border-blue-800"><span className="font-semibold">Task {gradeDialog.task.task_number}:</span> {gradeDialog.task.prompt}</div>}
            <FieldRow label={`Marks * (0–${gradeDialog.task?.max_score??9})`}><Input type="number" min="0" max={gradeDialog.task?.max_score??9} value={gradeMarks} onChange={e=>setGradeMarks(Number(e.target.value))}/></FieldRow>
            <FieldRow label="Feedback (optional)"><textarea rows={3} value={gradeFeedback} onChange={e=>setGradeFeedback(e.target.value)} className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"/></FieldRow>
          </div>
          <DFooter>
            <Button variant="outline" onClick={()=>setGradeDialog({open:false,task:null,studentId:null})} disabled={busy("grade")}>Cancel</Button>
            <Button onClick={doGrade} disabled={busy("grade")} className="bg-green-600 text-white">
              {busy("grade")?<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Saving…</>:<><CheckCircle className="w-4 h-4 mr-2"/>Submit Grade</>}
            </Button>
          </DFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ─── MAIN PAGE (list + create + inline detail) ───────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════

export default function CreateAssignmentPage() {
  const router = useRouter()

  // "view" state — when set, show inline detail view instead of tabs
  const [viewingId, setViewingId] = useState<string | null>(null)

  const [activeTab,    setActiveTab]    = useState<"all"|"create">("all")
  const [currentStep,  setCurrentStep]  = useState(1)
  const totalSteps = 6

  // Duplicate dialog
  const [dupDialog,    setDupDialog]    = useState(false)
  const [dupSource,    setDupSource]    = useState<AssessmentListItem|null>(null)
  const [dupTitle,     setDupTitle]     = useState("")
  const [dupCourses,   setDupCourses]   = useState<string[]>([])
  const [duplicating,  setDuplicating]  = useState(false)

  // List state
  const [assessments,  setAssessments]  = useState<AssessmentListItem[]>([])
  const [loadingList,  setLoadingList]  = useState(true)
  const [listErr,      setListErr]      = useState("")
  const [searchTerm,   setSearchTerm]   = useState("")
  const [courseFilter, setCourseFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  // Step 1
  const [title,          setTitle]          = useState("")
  const [selectedCourse, setSelectedCourse] = useState("")
  const [selectedModule, setSelectedModule] = useState("")
  const [level,          setLevel]          = useState("")
  const [duration,       setDuration]       = useState("")
  const [passingScore,   setPassingScore]   = useState("50")
  const [instructions,   setInstructions]   = useState("")

  // Question states
  const [mcqQuestions,      setMcqQuestions]      = useState<MCQQuestion[]>([])
  const [writingQuestions,  setWritingQuestions]  = useState<WritingQuestion[]>([])
  const [speakingQuestions, setSpeakingQuestions] = useState<SpeakingQuestion[]>([])
  const [listeningQuestions,setListeningQuestions]= useState<ListeningQuestion[]>([])

  // Edit forms
  const [editMcq,      setEditMcq]      = useState<MCQQuestion|null>(null)
  const [editWriting,  setEditWriting]  = useState<WritingQuestion|null>(null)
  const [editSpeaking, setEditSpeaking] = useState<SpeakingQuestion|null>(null)
  const [editListening,setEditListening]= useState<ListeningQuestion|null>(null)

  // Expand
  const [expandedMcq,      setExpandedMcq]      = useState<string|null>(null)
  const [expandedListening,setExpandedListening] = useState<string|null>(null)

  // Extract states
  const [extractingMCQ,      setExtractingMCQ]      = useState(false)
  const [extractingWriting,  setExtractingWriting]  = useState(false)
  const [extractingSpeaking, setExtractingSpeaking] = useState(false)
  const [extractingListening,setExtractingListening]= useState(false)

  // File refs
  const mcqFileRef      = useRef<HTMLInputElement>(null)
  const writingFileRef  = useRef<HTMLInputElement>(null)
  const speakingFileRef = useRef<HTMLInputElement>(null)
  const listeningFileRef= useRef<HTMLInputElement>(null)

  // Data
  const [courses, setCourses] = useState<Course[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [loadingCourses, setLoadingCourses] = useState(false)
  const [loadingModules, setLoadingModules] = useState(false)

  // Submit state
  const [submitting,   setSubmitting]   = useState(false)
  const [submitErr,    setSubmitErr]    = useState("")
  const [submitOk,     setSubmitOk]     = useState("")

  // ── Fetch courses ──
  useEffect(() => {
    (async () => {
      setLoadingCourses(true)
      try {
        const r = await fetch(`${API_BASE_URL}/courses`, { headers: authHeaders() })
        if (r.ok) { const d=await r.json(); setCourses(Array.isArray(d.courses||d)?d.courses||d:[]) }
      } catch {} finally { setLoadingCourses(false) }
    })()
  }, [])

  // ── Fetch assessments ──
  const fetchAssessments = useCallback(async () => {
    setLoadingList(true); setListErr("")
    try {
      const r = await fetch(`${API_BASE_URL}/assessments`, { headers: authHeaders() })
      if (!r.ok) throw new Error("Failed to fetch")
      const d = await r.json()
      setAssessments(d.assessments || [])
    } catch(e:unknown) { setListErr(e instanceof Error?e.message:"Failed"); setAssessments([]) }
    finally { setLoadingList(false) }
  }, [])

  useEffect(() => { fetchAssessments() }, [fetchAssessments])

  // ── Fetch modules ──
  useEffect(() => {
    if (!selectedCourse) { setModules([]); setSelectedModule(""); return }
    (async () => {
      setLoadingModules(true)
      try {
        const r=await fetch(`${API_BASE_URL}/courses/${selectedCourse}/modules`,{headers:authHeaders()})
        if(r.ok){const d=await r.json();setModules(Array.isArray(d.modules||d)?d.modules||d:[])}
      } catch {} finally { setLoadingModules(false) }
    })()
  }, [selectedCourse])

  // ── Helpers ──
  const isPublished = (a:AssessmentListItem) => typeof a.is_published==="boolean"?a.is_published:a.status==="published"
  const getCourseTitle = (id:string) => courses.find(c=>c.id===id)?.title??"—"
  const formatDate = (s?:string) => !s?"—":new Date(s).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"})

  const filtered = useMemo(()=>assessments.filter(a=>{
    if (courseFilter && a.course_id!==courseFilter) return false
    if (statusFilter==="published"  && !isPublished(a)) return false
    if (statusFilter==="unpublished" && isPublished(a)) return false
    const q=(searchTerm||"").toLowerCase()
    return !q||(a.title||"").toLowerCase().includes(q)||(a.description||"").toLowerCase().includes(q)
  }),[assessments,courseFilter,statusFilter,searchTerm])

  // ── Duplicate ──
  function openDup(a:AssessmentListItem){ setDupSource(a); setDupTitle(`Copy of ${a.title}`); setDupCourses([]); setListErr(""); setDupDialog(true) }
  function closeDup(){ setDupDialog(false); setDupSource(null); setDupTitle(""); setDupCourses([]); setListErr("") }
  async function doDuplicate(){
    if(!dupSource||!dupCourses.length){setListErr("Select at least one target course");return}
    setDuplicating(true); setListErr("")
    try {
      let failed=0
      for(const cid of dupCourses){
        const r=await fetch(`${API_BASE_URL}/assessments/${dupSource.id}/duplicate`,{method:"POST",headers:authHeaders(),body:JSON.stringify({target_course_id:cid,new_title:dupTitle.trim()||`Copy of ${dupSource.title}`})})
        if(!r.ok) failed++
      }
      if(failed===0){closeDup();await fetchAssessments();setSubmitOk(`Duplicated to ${dupCourses.length} course(s)!`);setTimeout(()=>setSubmitOk(""),3000)}
      else setListErr(`Failed for ${failed} course(s)`)
    } catch(e:unknown){setListErr(e instanceof Error?e.message:"Error")}
    finally{setDuplicating(false)}
  }

  // ── Validate ──
  const validateStep = useCallback((step:number):string|null=>{
    if(step===1){
      if(!title.trim()) return "Title required"
      if(!selectedCourse) return "Select a course"
      const ps=parseFloat(passingScore)
      if(isNaN(ps)||ps<0||ps>100) return "Passing score must be 0–100"
    }
    return null
  },[title,selectedCourse,passingScore])

  // ── File extraction ──
  async function extractMCQ(file:File){
    setExtractingMCQ(true)
    try {
      const text=await file.text(); const ext=file.name.split(".").pop()?.toLowerCase()
      if(ext==="json"){
        const d=JSON.parse(text); const qs=Array.isArray(d)?d:(d.questions||d.mcq||[])
        setMcqQuestions(qs.map((q:any,i:number)=>({id:`mcq-${Date.now()}-${i}`,question_text:q.question_text||q.question||"",options:q.options||[],correct_answer:q.correct_answer??q.correctAnswer??0,marks:q.marks||1})))
      } else {
        const lines=text.split("\n").filter((l:string)=>l.trim()); const qs:MCQQuestion[]=[]
        let cur:any=null
        for(const l of lines){
          if(l.match(/^Q?\d+\./i)){if(cur)qs.push(cur);cur={id:`mcq-${Date.now()}-${qs.length}`,question_text:l.replace(/^Q?\d+\.\s*/i,"").trim(),options:[],correct_answer:0,marks:1}}
          else if(l.match(/^[A-D]\)/i)){if(cur)cur.options.push(l.substring(2).trim())}
          else if(l.toLowerCase().startsWith("correct:")){if(cur)cur.correct_answer=l.substring(8).trim().toUpperCase().charCodeAt(0)-65}
        }
        if(cur)qs.push(cur); setMcqQuestions(qs)
      }
    } catch(e:any){setSubmitErr(`MCQ extract failed: ${e.message}`)} finally{setExtractingMCQ(false)}
  }

  async function extractWriting(file:File){
    setExtractingWriting(true)
    try {
      const text=await file.text(); const ext=file.name.split(".").pop()?.toLowerCase()
      if(ext==="json"){const d=JSON.parse(text);const ps=Array.isArray(d)?d:(d.prompts||d.writing||[]);setWritingQuestions(ps.map((p:any,i:number)=>({id:`w-${Date.now()}-${i}`,prompt:typeof p==="string"?p:(p.prompt||p.text||""),marks:p.marks||10})))}
      else{const lines=text.split("\n").filter((l:string)=>l.trim());setWritingQuestions(lines.map((l:string,i:number)=>({id:`w-${Date.now()}-${i}`,prompt:l,marks:10})))}
    } catch(e:any){setSubmitErr(`Writing extract failed: ${e.message}`)} finally{setExtractingWriting(false)}
  }

  async function extractSpeaking(file:File){
    setExtractingSpeaking(true)
    try {
      const text=await file.text(); const ext=file.name.split(".").pop()?.toLowerCase()
      if(ext==="json"){const d=JSON.parse(text);const ps=Array.isArray(d)?d:(d.prompts||d.speaking||[]);setSpeakingQuestions(ps.map((p:any,i:number)=>({id:`sp-${Date.now()}-${i}`,prompt:typeof p==="string"?p:(p.prompt||p.text||"")})))}
      else{const lines=text.split("\n").filter((l:string)=>l.trim());setSpeakingQuestions(lines.map((l:string,i:number)=>({id:`sp-${Date.now()}-${i}`,prompt:l})))}
    } catch(e:any){setSubmitErr(`Speaking extract failed: ${e.message}`)} finally{setExtractingSpeaking(false)}
  }

  async function extractListening(file:File){
    setExtractingListening(true)
    try {
      const text=await file.text(); const ext=file.name.split(".").pop()?.toLowerCase()
      if(ext==="json"){const d=JSON.parse(text);const qs=Array.isArray(d)?d:(d.questions||d.listening||[]);setListeningQuestions(qs.map((q:any,i:number)=>({id:`li-${Date.now()}-${i}`,question_text:q.question_text||q.question||"",options:q.options||[],correct_answer:q.correct_answer??q.correctAnswer??0,marks:q.marks||1,audioFile:null,audioFileName:""})))}
      else{
        const lines=text.split("\n").filter((l:string)=>l.trim()); const qs:ListeningQuestion[]=[]
        let cur:any=null
        for(const l of lines){
          if(l.match(/^Q?\d+\./i)){if(cur)qs.push(cur);cur={id:`li-${Date.now()}-${qs.length}`,question_text:l.replace(/^Q?\d+\.\s*/i,"").trim(),options:[],correct_answer:0,marks:1,audioFile:null,audioFileName:""}}
          else if(l.match(/^[A-D]\)/i)){if(cur)cur.options.push(l.substring(2).trim())}
          else if(l.toLowerCase().startsWith("correct:")){if(cur)cur.correct_answer=l.substring(8).trim().toUpperCase().charCodeAt(0)-65}
        }
        if(cur)qs.push(cur); setListeningQuestions(qs)
      }
    } catch(e:any){setSubmitErr(`Listening extract failed: ${e.message}`)} finally{setExtractingListening(false)}
  }

  // ── Submit ──
  const handleSubmit = useCallback(async (isDraft=false)=>{
    setSubmitErr("")
    if(!isDraft){const err=validateStep(1);if(err){setSubmitErr(err);setCurrentStep(1);return}}
    setSubmitting(true)
    try {
      const audioUrls:{[k:string]:string}={}
      for(const q of listeningQuestions){
        if(q.audioFile){
          const fd=new FormData(); fd.append("file",q.audioFile)
          const r=await fetch(`${API_BASE_URL}/assessments/upload-audio`,{method:"POST",headers:{Authorization:`Bearer ${getToken()}`},body:fd})
          if(r.ok){const d=await r.json();audioUrls[q.id]=d.audio_url||d.url||""}
        }
      }
      const sections:any[]=[]
      if(mcqQuestions.length)      sections.push({name:"MCQ Section",     questions:mcqQuestions.map(q=>({question_text:q.question_text,marks:q.marks,options:q.options.map((o,i)=>({option_text:o,is_correct:i===q.correct_answer}))}))})
      if(writingQuestions.length)  sections.push({name:"Writing Section", questions:writingQuestions.map(q=>({question_text:q.prompt,marks:q.marks,options:[]}))})
      if(speakingQuestions.length) sections.push({name:"Speaking Section",questions:speakingQuestions.map(q=>({question_text:q.prompt,marks:0,options:[]}))})
      if(listeningQuestions.length)sections.push({name:"Listening Section",questions:listeningQuestions.map(q=>({question_text:q.question_text,marks:q.marks,audio_url:audioUrls[q.id],options:q.options.map((o,i)=>({option_text:o,is_correct:i===q.correct_answer}))}))})
      const payload={title:title.trim(),description:instructions.trim(),...(selectedCourse&&{course_id:selectedCourse}),...(selectedModule&&{module_id:selectedModule}),passing_percentage:parseFloat(passingScore),duration_minutes:duration?parseInt(duration):undefined,is_mandatory:true,sections}
      const r=await fetch(`${API_BASE_URL}/assessments`,{method:"POST",headers:authHeaders(),body:JSON.stringify(payload)})
      const d=await r.json()
      if(!r.ok) throw new Error(d.detail||d.message||"Failed to create")
      setSubmitOk("Assessment created successfully!"); setActiveTab("all"); fetchAssessments()
      setTimeout(()=>setSubmitOk(""),3000)
    } catch(e:any){setSubmitErr(e.message||"Failed")} finally{setSubmitting(false)}
  },[title,instructions,selectedCourse,selectedModule,passingScore,duration,mcqQuestions,writingQuestions,speakingQuestions,listeningQuestions,validateStep,fetchAssessments])

  const handleNext = useCallback(()=>{
    const err=validateStep(currentStep)
    if(err){setSubmitErr(err);return}
    setSubmitErr(""); if(currentStep<totalSteps) setCurrentStep(s=>s+1)
  },[currentStep,totalSteps,validateStep])

  const progress = useMemo(()=>(currentStep/totalSteps)*100,[currentStep,totalSteps])
  const audioUploaded = useMemo(()=>listeningQuestions.filter(q=>q.audioFile).length,[listeningQuestions])
  const totalQ = useMemo(()=>mcqQuestions.length+writingQuestions.length+speakingQuestions.length+listeningQuestions.length,[mcqQuestions,writingQuestions,speakingQuestions,listeningQuestions])

  // ── If viewing a specific assessment, show detail view ──
  if (viewingId) {
    return (
      <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-5xl mx-auto">
          <AssessmentDetail
            assessmentId={viewingId}
            courses={courses}
            onBack={() => setViewingId(null)}
            onDeleted={() => { setViewingId(null); fetchAssessments() }}
          />
        </div>
      </div>
    )
  }

  // ── Normal tabs view ──
  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        <Tabs value={activeTab} onValueChange={v=>setActiveTab(v as "all"|"create")} className="space-y-4">
          <TabsList className="bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 inline-flex">
            <TabsTrigger value="all" className="rounded-md px-4 py-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white gap-2"><List className="w-4 h-4"/>All Assessments</TabsTrigger>
            <TabsTrigger value="create" className="rounded-md px-4 py-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white gap-2"><Plus className="w-4 h-4"/>Create Assessment</TabsTrigger>
          </TabsList>

          {/* ══ All Assessments Tab ══ */}
          <TabsContent value="all" className="mt-4 space-y-4">
            <div className="rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">All Assessments</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View and manage assessments for all courses.</p>
                </div>
                <Button onClick={()=>setActiveTab("create")} className="bg-blue-600 hover:bg-blue-700 text-white gap-2"><Plus className="w-4 h-4"/>Create Assessment</Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Total</span>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">{filtered.length}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-green-50 dark:bg-green-900/20">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Published</span>
                  <span className="text-2xl font-bold text-green-700 dark:text-green-400">{filtered.filter(isPublished).length}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-amber-50 dark:bg-amber-900/20">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Draft</span>
                  <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">{filtered.filter(a=>!isPublished(a)).length}</span>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <Input placeholder="Search…" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="bg-white dark:bg-gray-700"/>
                <Select value={courseFilter||"all"} onValueChange={v=>setCourseFilter(v==="all"?"":v)}>
                  <SelectTrigger className="bg-white dark:bg-gray-700"><SelectValue placeholder="All courses"/></SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800"><SelectItem className={""} value="all">All courses</SelectItem>{courses.map(c=><SelectItem className={""} key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={statusFilter||"all"} onValueChange={v=>setStatusFilter(v==="all"?"":v)}>
                  <SelectTrigger className="bg-white dark:bg-gray-700"><SelectValue placeholder="All statuses"/></SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-800"><SelectItem className={""} value="all">All statuses</SelectItem><SelectItem className={""} value="published">Published</SelectItem><SelectItem className={""} value="unpublished">Unpublished</SelectItem></SelectContent>
                </Select>
              </div>

              {submitOk  && <div className="mb-4"><SuccessBanner msg={submitOk} onClose={()=>setSubmitOk("")}/></div>}
              {listErr   && <div className="mb-4"><ErrorBanner   msg={listErr}  onClose={()=>setListErr("")}/><Button variant="outline" size="sm" onClick={fetchAssessments} className="mt-2">Retry</Button></div>}

              {loadingList ? (
                <div className="flex items-center justify-center py-12 gap-3"><Loader2 className="w-7 h-7 animate-spin text-blue-600"/><span className="text-gray-500">Loading…</span></div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-600">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>{["Title","Course","Status","Duration","Passing","Created","Actions"].map(h=><th key={h} className="p-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                      {filtered.length===0 ? (
                        <tr><td colSpan={7} className="p-8 text-center text-gray-400">No assessments found. Create one from the "Create Assessment" tab.</td></tr>
                      ) : filtered.map(a=>(
                        <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="p-3 font-medium text-gray-900 dark:text-white max-w-[200px] truncate" title={a.title}>{a.title}</td>
                          <td className="p-3 text-gray-500 dark:text-gray-300">{getCourseTitle(a.course_id)}</td>
                          <td className="p-3">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${isPublished(a)?"bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300":"bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300"}`}>
                              {isPublished(a)?"Published":"Draft"}
                            </span>
                          </td>
                          <td className="p-3 text-gray-500 dark:text-gray-300 whitespace-nowrap">{a.duration!=null?`${a.duration} min`:"—"}</td>
                          <td className="p-3 text-gray-500 dark:text-gray-300">{a.passing_score!=null?a.passing_score:a.passing_percentage!=null?`${a.passing_percentage}%`:"—"}</td>
                          <td className="p-3 text-gray-400 whitespace-nowrap">{formatDate(a.created_at)}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {/* ✅ KEY FIX: View button sets viewingId — no navigation */}
                              <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => setViewingId(a.id)}>
                                <Eye className="w-4 h-4"/>View
                              </Button>
                              <Button variant="ghost" size="sm" className="h-8 gap-1"
                                onClick={()=>router.push(`/admin/subadmin/assignments/${a.id}/edit`)}>
                                <Edit className="w-4 h-4"/>Edit
                              </Button>
                              <Button variant="outline" size="sm" className="h-8 gap-1" onClick={()=>openDup(a)}>
                                <Copy className="w-4 h-4"/>Duplicate
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* ══ Create Assessment Tab ══ */}
          <TabsContent value="create" className="mt-4">
            {/* Progress */}
            <div className="mb-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
              <div className="flex items-center justify-between mb-2">
                {[1,2,3,4,5,6].map(step=>(
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${step<=currentStep?"bg-blue-600 text-white shadow":"bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}>
                        {step<currentStep?<CheckCircle className="w-5 h-5"/>:step}
                      </div>
                      <span className={`text-xs mt-1 text-center font-medium ${step<=currentStep?"text-blue-600":"text-gray-400"}`}>
                        {["Basic Details","MCQ","Writing","Speaking","Listening","Review"][step-1]}
                      </span>
                    </div>
                    {step<totalSteps && <div className={`flex-1 h-1 mx-2 rounded transition-all ${step<currentStep?"bg-blue-600":"bg-gray-200 dark:bg-gray-700"}`}/>}
                  </div>
                ))}
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-4">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300" style={{width:`${progress}%`}}/>
              </div>
            </div>

            {submitOk  && <div className="mb-4"><SuccessBanner msg={submitOk} onClose={()=>setSubmitOk("")}/></div>}
            {submitErr && (
              <div className="mb-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0"/><span>{submitErr}</span>
                <button onClick={()=>setSubmitErr("")} className="ml-auto"><X className="w-4 h-4"/></button>
              </div>
            )}

            <Card className="shadow-lg border-0 rounded-2xl mb-6 bg-white dark:bg-gray-800">
              <CardContent className="p-8">

                {/* Step 1 */}
                {currentStep===1 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Basic Details</h2><p className="text-gray-500 dark:text-gray-400">Enter the basic information for your assessment</p></div>
                    <div className="space-y-4">
                      <div><Label htmlFor="title" className="text-sm font-medium text-gray-700 dark:text-gray-300">Assessment Title *</Label><Input id="title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. French A1 Final Exam" className="mt-1"/></div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Course *</Label>
                          {loadingCourses?<div className="mt-1 p-3 border rounded-lg bg-gray-50 dark:bg-gray-700 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/><span className="text-sm text-gray-500">Loading…</span></div>:(
                            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                              <SelectTrigger className="mt-1 bg-white dark:bg-gray-700"><SelectValue placeholder="Select course"/></SelectTrigger>
                              <SelectContent className="bg-white dark:bg-gray-800">{courses.map(c=><SelectItem className={""} key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                            </Select>
                          )}
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Level</Label>
                          <Select value={level} onValueChange={setLevel}>
                            <SelectTrigger className="mt-1 bg-white dark:bg-gray-700"><SelectValue placeholder="Select level"/></SelectTrigger>
                            <SelectContent className="bg-white dark:bg-gray-800">{["25","50","75","100"].map(v=><SelectItem  className={""} key={v} value={v}>{v}%</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div><Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Duration (minutes)</Label><Input type="number" value={duration} onChange={e=>setDuration(e.target.value)} placeholder="60" className="mt-1" min="1"/></div>
                        <div><Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Passing Score (%) *</Label><Input type="number" min="0" max="100" value={passingScore} onChange={e=>setPassingScore(e.target.value)} placeholder="50" className="mt-1"/></div>
                      </div>
                      <div><Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Instructions</Label><Textarea value={instructions} onChange={e=>setInstructions(e.target.value)} placeholder="Assessment instructions for students…" rows={4} className="mt-1"/></div>
                    </div>
                  </div>
                )}

                {/* Steps 2–5: abbreviated for brevity — kept functionally identical to original */}
                {currentStep===2 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">MCQ Section</h2><p className="text-gray-500 dark:text-gray-400">Upload or add MCQ questions manually</p></div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Questions ({mcqQuestions.length})</h3>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={()=>mcqFileRef.current?.click()} disabled={extractingMCQ} className="gap-2">
                          {extractingMCQ?<Loader2 className="w-4 h-4 animate-spin"/>:<Upload className="w-4 h-4"/>}Upload File
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={()=>{const b:MCQQuestion={id:`mcq-${Date.now()}`,question_text:"",options:["","","",""],correct_answer:0,marks:1};setMcqQuestions(p=>[...p,b]);setEditMcq(b)}} className="gap-2"><Plus className="w-4 h-4"/>Add Manually</Button>
                      </div>
                      <input ref={mcqFileRef} type="file" accept=".txt,.json,.csv" onChange={e=>{const f=e.target.files?.[0];if(f)extractMCQ(f)}} className="hidden"/>
                    </div>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto">
                      {mcqQuestions.length===0?<div className="text-center py-8 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-2 opacity-40"/><p>No questions yet</p></div>
                        :mcqQuestions.map((q,i)=>(
                        <Card key={q.id} className="border border-gray-200 dark:border-gray-700">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">Q{i+1}</Badge>
                                  <Badge variant="outline" className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">{q.marks} mark{q.marks!==1?"s":""}</Badge>
                                  <Badge variant="outline" className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300">Correct: {String.fromCharCode(65+q.correct_answer)}</Badge>
                                </div>
                                <p className="text-gray-900 dark:text-white font-medium">{q.question_text||"Empty question"}</p>
                                {expandedMcq===q.id && (
                                  <div className="mt-3 pl-4 border-l-2 border-blue-200 dark:border-blue-800 space-y-1">
                                    {q.options.map((opt,oi)=>(
                                      <div key={oi} className="flex items-center gap-2">
                                        <span className={`text-sm font-medium ${oi===q.correct_answer?"text-green-600 dark:text-green-400":"text-gray-500 dark:text-gray-400"}`}>{String.fromCharCode(65+oi)}.</span>
                                        <span className={`text-sm ${oi===q.correct_answer?"text-green-700 dark:text-green-300 font-medium":"text-gray-600 dark:text-gray-300"}`}>{opt||"(empty)"}</span>
                                        {oi===q.correct_answer&&<CheckCircle className="w-4 h-4 text-green-600"/>}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <Button type="button" variant="ghost" size="sm" onClick={()=>setExpandedMcq(expandedMcq===q.id?null:q.id)}>{expandedMcq===q.id?<ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>}</Button>
                                <Button type="button" variant="ghost" size="sm" onClick={()=>setEditMcq({...q})}><Edit className="w-4 h-4"/></Button>
                                <Button type="button" variant="ghost" size="sm" onClick={()=>setMcqQuestions(p=>p.filter(qq=>qq.id!==q.id))}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep===3 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Writing Section</h2><p className="text-gray-500 dark:text-gray-400">Add writing prompts</p></div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Questions ({writingQuestions.length})</h3>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={()=>writingFileRef.current?.click()} disabled={extractingWriting}><Upload className="w-4 h-4 mr-1"/>Upload</Button>
                        <Button type="button" variant="outline" size="sm" onClick={()=>{const b:WritingQuestion={id:`w-${Date.now()}`,prompt:"",marks:10};setWritingQuestions(p=>[...p,b]);setEditWriting(b)}}><Plus className="w-4 h-4 mr-1"/>Add</Button>
                      </div>
                      <input ref={writingFileRef} type="file" accept=".txt,.json" onChange={e=>{const f=e.target.files?.[0];if(f)extractWriting(f)}} className="hidden"/>
                    </div>
                    {writingQuestions.length===0?<div className="text-center py-8 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-2 opacity-40"/><p>No writing prompts yet</p></div>
                      :writingQuestions.map((q,i)=>(
                      <Card key={q.id} className="border border-gray-200 dark:border-gray-700"><CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1"><Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 mb-2">Q{i+1} · {q.marks} marks</Badge><p className="text-gray-900 dark:text-white">{q.prompt||"(empty prompt)"}</p></div>
                          <div className="flex gap-1"><Button type="button" variant="ghost" size="sm" onClick={()=>setEditWriting({...q})}><Edit className="w-4 h-4"/></Button><Button type="button" variant="ghost" size="sm" onClick={()=>setWritingQuestions(p=>p.filter(qq=>qq.id!==q.id))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>
                        </div>
                      </CardContent></Card>
                    ))}
                  </div>
                )}

                {currentStep===4 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Speaking Section</h2><p className="text-gray-500 dark:text-gray-400">Add speaking prompts</p></div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Questions ({speakingQuestions.length})</h3>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={()=>speakingFileRef.current?.click()} disabled={extractingSpeaking}><Upload className="w-4 h-4 mr-1"/>Upload</Button>
                        <Button type="button" variant="outline" size="sm" onClick={()=>{const b:SpeakingQuestion={id:`sp-${Date.now()}`,prompt:""};setSpeakingQuestions(p=>[...p,b]);setEditSpeaking(b)}}><Plus className="w-4 h-4 mr-1"/>Add</Button>
                      </div>
                      <input ref={speakingFileRef} type="file" accept=".txt,.json" onChange={e=>{const f=e.target.files?.[0];if(f)extractSpeaking(f)}} className="hidden"/>
                    </div>
                    {speakingQuestions.length===0?<div className="text-center py-8 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-2 opacity-40"/><p>No speaking prompts yet</p></div>
                      :speakingQuestions.map((q,i)=>(
                      <Card key={q.id} className="border border-gray-200 dark:border-gray-700"><CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1"><Badge variant="outline" className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 mb-2">Q{i+1}</Badge><p className="text-gray-900 dark:text-white">{q.prompt||"(empty prompt)"}</p></div>
                          <div className="flex gap-1"><Button type="button" variant="ghost" size="sm" onClick={()=>setEditSpeaking({...q})}><Edit className="w-4 h-4"/></Button><Button type="button" variant="ghost" size="sm" onClick={()=>setSpeakingQuestions(p=>p.filter(qq=>qq.id!==q.id))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>
                        </div>
                      </CardContent></Card>
                    ))}
                  </div>
                )}

                {currentStep===5 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Listening Section</h2><p className="text-gray-500 dark:text-gray-400">Upload listening questions and audio files</p></div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Questions ({listeningQuestions.length})</h3>
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={()=>listeningFileRef.current?.click()} disabled={extractingListening}><Upload className="w-4 h-4 mr-1"/>Upload</Button>
                        <Button type="button" variant="outline" size="sm" onClick={()=>{const b:ListeningQuestion={id:`li-${Date.now()}`,question_text:"",options:["","","",""],correct_answer:0,marks:1,audioFile:null,audioFileName:""};setListeningQuestions(p=>[...p,b]);setEditListening(b)}}><Plus className="w-4 h-4 mr-1"/>Add</Button>
                      </div>
                      <input ref={listeningFileRef} type="file" accept=".txt,.json" onChange={e=>{const f=e.target.files?.[0];if(f)extractListening(f)}} className="hidden"/>
                    </div>
                    {listeningQuestions.length===0?<div className="text-center py-8 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-2 opacity-40"/><p>No listening questions yet</p></div>
                      :listeningQuestions.map((q,i)=>(
                      <Card key={q.id} className="border border-gray-200 dark:border-gray-700"><CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <Badge variant="outline" className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300">Q{i+1}</Badge>
                              <Badge variant="outline" className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">{q.marks} mark{q.marks!==1?"s":""}</Badge>
                              {q.audioFile&&<Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"><Volume2 className="w-3 h-3 mr-1"/>Audio</Badge>}
                            </div>
                            <p className="text-gray-900 dark:text-white font-medium mb-2">{q.question_text||"(empty question)"}</p>
                          </div>
                          <div className="flex flex-col gap-2 items-end">
                            <div className="flex gap-1">
                              <Button type="button" variant="ghost" size="sm" onClick={()=>setEditListening({...q})}><Edit className="w-4 h-4"/></Button>
                              <Button type="button" variant="ghost" size="sm" onClick={()=>setListeningQuestions(p=>p.filter(qq=>qq.id!==q.id))}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                            </div>
                            {q.audioFile
                              ?<div className="flex items-center gap-2 p-1.5 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800 text-xs text-gray-500"><Volume2 className="w-3 h-3 text-green-600"/>{q.audioFileName}<button onClick={()=>setListeningQuestions(p=>p.map(qq=>qq.id===q.id?{...qq,audioFile:null,audioFileName:""}:qq))}><X className="w-3 h-3 ml-1"/></button></div>
                              :<Button type="button" variant="outline" size="sm" onClick={()=>{const inp=document.createElement("input");inp.type="file";inp.accept="audio/*";inp.onchange=(e:any)=>{const f=e.target.files?.[0];if(f)setListeningQuestions(p=>p.map(qq=>qq.id===q.id?{...qq,audioFile:f,audioFileName:f.name}:qq))};inp.click()}} className="gap-1 h-7 text-xs"><Upload className="w-3 h-3"/>Audio</Button>
                            }
                          </div>
                        </div>
                      </CardContent></Card>
                    ))}
                  </div>
                )}

                {/* Step 6: Review */}
                {currentStep===6 && (
                  <div className="space-y-6">
                    <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Review & Submit</h2><p className="text-gray-500 dark:text-gray-400">Review all details before publishing</p></div>
                    <Card className="border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-gray-800"><CardContent className="p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FileCheck className="w-5 h-5 text-blue-600"/>Basic Details</h3>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div><Label className="text-xs text-gray-400 uppercase">Title</Label><p className="font-medium text-gray-900 dark:text-white mt-1">{title||"Untitled"}</p></div>
                        <div><Label className="text-xs text-gray-400 uppercase">Course</Label><p className="font-medium text-gray-900 dark:text-white mt-1">{courses.find(c=>c.id===selectedCourse)?.title||"—"}</p></div>
                        {level&&<div><Label className="text-xs text-gray-400 uppercase">Level</Label><p className="font-medium text-gray-900 dark:text-white mt-1">{level}%</p></div>}
                        {duration&&<div><Label className="text-xs text-gray-400 uppercase">Duration</Label><p className="font-medium text-gray-900 dark:text-white mt-1">{duration} min</p></div>}
                        <div><Label className="text-xs text-gray-400 uppercase">Passing Score</Label><p className="font-medium text-gray-900 dark:text-white mt-1">{passingScore}%</p></div>
                      </div>
                    </CardContent></Card>
                    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800"><CardContent className="p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FileCheck className="w-5 h-5"/>Summary</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {[{label:"Total Q",val:totalQ},{label:"MCQ",val:mcqQuestions.length},{label:"Writing",val:writingQuestions.length},{label:"Speaking",val:speakingQuestions.length},{label:"Listening",val:listeningQuestions.length},{label:"Audio uploaded",val:`${audioUploaded}/${listeningQuestions.length}`}].map(s=>(
                          <div key={s.label} className="flex items-center justify-between p-2 rounded-lg bg-white/60 dark:bg-gray-800/60">
                            <span className="text-gray-600 dark:text-gray-400">{s.label}</span>
                            <span className="font-semibold text-gray-900 dark:text-white">{s.val}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent></Card>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-5 sticky bottom-0 z-10 bg-white dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <Button type="button" variant="outline" onClick={()=>{if(currentStep>1)setCurrentStep(s=>s-1);else setActiveTab("all")}} disabled={submitting}><ArrowLeft className="w-4 h-4 mr-2"/>Back</Button>
                <div className="flex items-center gap-3">
                  {currentStep<totalSteps?(
                    <>
                      <Button type="button" variant="outline" onClick={()=>handleSubmit(true)} disabled={submitting} className="gap-2"><Save className="w-4 h-4"/>Save Draft</Button>
                      <Button type="button" onClick={handleNext} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">Save & Continue<ArrowRight className="w-4 h-4"/></Button>
                    </>
                  ):(
                    <>
                      <Button type="button" variant="outline" onClick={()=>handleSubmit(true)} disabled={submitting} className="gap-2"><Save className="w-4 h-4"/>Save as Draft</Button>
                      <Button type="button" onClick={()=>handleSubmit(false)} disabled={submitting} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white gap-2">
                        {submitting?<><Loader2 className="w-4 h-4 animate-spin"/>Publishing…</>:<><FileCheck className="w-4 h-4"/>Publish Assessment</>}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ══ Duplicate Dialog ══ */}
      <Dialog open={dupDialog} onOpenChange={o=>{if(!o)closeDup()}}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <DialogHeader className={""}><DialogTitle className="flex items-center gap-2"><ClipboardList className="w-5 h-5"/>Duplicate Assessment</DialogTitle><DialogDescription className={""}>Copy this assessment to one or more courses.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-gray-900 dark:text-white">Source</Label>
              <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="font-semibold text-gray-900 dark:text-white">{dupSource?.title}</p>
                <p className="text-xs text-gray-400 mt-1">Course: {dupSource?getCourseTitle(dupSource.course_id):"—"}</p>
              </div>
            </div>
            <div><Label className="text-gray-900 dark:text-white">New Title</Label><Input value={dupTitle} onChange={e=>setDupTitle(e.target.value)} placeholder="Copy of…" className="mt-1 bg-white dark:bg-gray-800"/></div>
            <div>
              <Label className="text-gray-900 dark:text-white">Target Courses <span className="text-xs font-normal text-gray-400">({dupCourses.length} selected)</span></Label>
              <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg p-3 mt-2 bg-gray-50 dark:bg-gray-700/30">
                {courses.map(c=>{
                  const checked=dupCourses.includes(c.id); const isSource=c.id===dupSource?.course_id
                  return(
                    <label key={c.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${checked?"bg-indigo-50 dark:bg-indigo-900/20":"hover:bg-gray-100 dark:hover:bg-gray-600/30"}`}>
                      <input type="checkbox" checked={checked} onChange={e=>{if(e.target.checked)setDupCourses(p=>[...p,c.id]);else setDupCourses(p=>p.filter(id=>id!==c.id))}} className="w-4 h-4 text-indigo-600 rounded"/>
                      <span className="font-medium text-gray-900 dark:text-white flex-1">{c.title||"Untitled"}</span>
                      {isSource&&<Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">Current</Badge>}
                    </label>
                  )
                })}
              </div>
            </div>
            {listErr && <ErrorBanner msg={listErr}/>}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeDup} disabled={duplicating}>Cancel</Button>
            <Button onClick={doDuplicate} disabled={duplicating||!dupCourses.length||!dupTitle.trim()} className="gap-2">
              {duplicating?<><Loader2 className="w-4 h-4 animate-spin"/>Duplicating…</>:<><Copy className="w-4 h-4"/>Duplicate to {dupCourses.length||0} course(s)</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ══ Edit MCQ Dialog ══ */}
      <Dialog open={!!editMcq} onOpenChange={o=>{if(!o){setEditMcq(null);setSubmitErr("")}}}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <DialogHeader className={""}><DialogTitle className={""}>Edit MCQ Question</DialogTitle></DialogHeader>
          {editMcq&&<div className="space-y-4">
            <div><Label>Question Text *</Label><Textarea value={editMcq.question_text} onChange={e=>setEditMcq({...editMcq,question_text:e.target.value})} rows={3} className="mt-1"/></div>
            <div><Label>Options *</Label>
              <div className="space-y-2 mt-1">
                {editMcq.options.map((opt,i)=>(
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 text-sm font-medium text-gray-500">{String.fromCharCode(65+i)}.</span>
                    <Input value={opt} onChange={e=>{const o=[...editMcq.options];o[i]=e.target.value;setEditMcq({...editMcq,options:o})}} placeholder={`Option ${String.fromCharCode(65+i)}`}/>
                    <Button type="button" variant={editMcq.correct_answer===i?"default":"outline"} size="sm" onClick={()=>setEditMcq({...editMcq,correct_answer:i})}>✓</Button>
                  </div>
                ))}
              </div>
            </div>
            <div><Label>Marks</Label><Input type="number" min="1" value={editMcq.marks} onChange={e=>setEditMcq({...editMcq,marks:parseInt(e.target.value)||1})} className="mt-1 w-32"/></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={()=>setEditMcq(null)}>Cancel</Button>
              <Button onClick={()=>{if(!editMcq.question_text.trim()){setSubmitErr("Question text required");return};setMcqQuestions(p=>p.map(q=>q.id===editMcq.id?editMcq:q));setEditMcq(null);setSubmitErr("")}}>Save</Button>
            </div>
          </div>}
        </DialogContent>
      </Dialog>

      {/* ══ Edit Writing Dialog ══ */}
      <Dialog open={!!editWriting} onOpenChange={o=>{if(!o)setEditWriting(null)}}>
        <DialogContent className="max-w-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <DialogHeader className={""}><DialogTitle className={""}>Edit Writing Question</DialogTitle></DialogHeader>
          {editWriting&&<div className="space-y-4">
            <div><Label>Prompt *</Label><Textarea value={editWriting.prompt} onChange={e=>setEditWriting({...editWriting,prompt:e.target.value})} rows={6} className="mt-1"/></div>
            <div><Label>Marks</Label><Input type="number" min="1" value={editWriting.marks} onChange={e=>setEditWriting({...editWriting,marks:parseInt(e.target.value)||10})} className="mt-1 w-32"/></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={()=>setEditWriting(null)}>Cancel</Button>
              <Button onClick={()=>{if(!editWriting.prompt.trim()) return;setWritingQuestions(p=>p.map(q=>q.id===editWriting.id?editWriting:q));setEditWriting(null)}}>Save</Button>
            </div>
          </div>}
        </DialogContent>
      </Dialog>

      {/* ══ Edit Speaking Dialog ══ */}
      <Dialog open={!!editSpeaking} onOpenChange={o=>{if(!o)setEditSpeaking(null)}}>
        <DialogContent className="max-w-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <DialogHeader className={""}><DialogTitle className={""}>Edit Speaking Question</DialogTitle></DialogHeader>
          {editSpeaking&&<div className="space-y-4">
            <div><Label>Prompt *</Label><Textarea value={editSpeaking.prompt} onChange={e=>setEditSpeaking({...editSpeaking,prompt:e.target.value})} rows={6} className="mt-1"/></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={()=>setEditSpeaking(null)}>Cancel</Button>
              <Button onClick={()=>{if(!editSpeaking.prompt.trim()) return;setSpeakingQuestions(p=>p.map(q=>q.id===editSpeaking.id?editSpeaking:q));setEditSpeaking(null)}}>Save</Button>
            </div>
          </div>}
        </DialogContent>
      </Dialog>

      {/* ══ Edit Listening Dialog ══ */}
      <Dialog open={!!editListening} onOpenChange={o=>{if(!o)setEditListening(null)}}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <DialogHeader className={""}><DialogTitle className={""}>Edit Listening Question</DialogTitle></DialogHeader>
          {editListening&&<div className="space-y-4">
            <div><Label>Question Text *</Label><Textarea value={editListening.question_text} onChange={e=>setEditListening({...editListening,question_text:e.target.value})} rows={3} className="mt-1"/></div>
            <div><Label>Options *</Label>
              <div className="space-y-2 mt-1">
                {editListening.options.map((opt,i)=>(
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 text-sm font-medium text-gray-500">{String.fromCharCode(65+i)}.</span>
                    <Input value={opt} onChange={e=>{const o=[...editListening.options];o[i]=e.target.value;setEditListening({...editListening,options:o})}} placeholder={`Option ${String.fromCharCode(65+i)}`}/>
                    <Button type="button" variant={editListening.correct_answer===i?"default":"outline"} size="sm" onClick={()=>setEditListening({...editListening,correct_answer:i})}>✓</Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Marks</Label><Input type="number" min="1" value={editListening.marks} onChange={e=>setEditListening({...editListening,marks:parseInt(e.target.value)||1})} className="mt-1"/></div>
            </div>
            <div>
              <Label>Audio File</Label>
              {editListening.audioFile
                ?<div className="mt-1 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 flex items-center justify-between"><div className="flex items-center gap-2 text-sm"><Volume2 className="w-4 h-4 text-green-600"/>{editListening.audioFileName}</div><Button type="button" variant="ghost" size="sm" onClick={()=>setEditListening({...editListening,audioFile:null,audioFileName:""})}><X className="w-4 h-4"/></Button></div>
                :<Button type="button" variant="outline" className="mt-1 w-full gap-2" onClick={()=>{const inp=document.createElement("input");inp.type="file";inp.accept="audio/*";inp.onchange=(e:any)=>{const f=e.target.files?.[0];if(f)setEditListening({...editListening,audioFile:f,audioFileName:f.name})};inp.click()}}><Upload className="w-4 h-4"/>Upload Audio</Button>
              }
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={()=>setEditListening(null)}>Cancel</Button>
              <Button onClick={()=>{if(!editListening.question_text.trim()) return;setListeningQuestions(p=>p.map(q=>q.id===editListening.id?editListening:q));setEditListening(null)}}>Save</Button>
            </div>
          </div>}
        </DialogContent>
      </Dialog>
    </div>
  )
}