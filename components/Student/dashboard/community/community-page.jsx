"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Users,
  MessageCircle,
  Search,
  Plus,
  Send,
  Loader2,
  AlertCircle,
  X,
  ArrowLeft,
  CheckCheck,
  Megaphone,
  BookOpen,
  ChevronRight,
  User,
  Image as ImageIcon,
  File as FileIcon,
  Download,
  Play,
  Mic,
  GraduationCap,
  BookMarked,
  Paperclip,
  FileText,
  FileVideo,
  FileDown,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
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
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const WS_BASE_URL = (API_BASE_URL || "")
  .replace(/^https/, "wss")
  .replace(/^http/, "ws");

// ─── File type configs ────────────────────────────────────────────────────────

const HOMEWORK_MIME_TYPES = [
  "image/jpeg", "image/png", "image/gif", "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const HOMEWORK_ACCEPT = HOMEWORK_MIME_TYPES.join(",");

// Discussion forum allows broader file types
const FORUM_FILE_ACCEPT = [
  "image/*", "video/*", "audio/*",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".zip",
].join(",");

const MAX_FILE_MB = 20;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

const API_ENDPOINTS = {
  getThreads: (courseId, params = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.append("status", params.status);
    if (params.sort_by) q.append("sort_by", params.sort_by);
    if (params.limit) q.append("limit", params.limit);
    if (params.offset) q.append("offset", params.offset);
    return `${API_BASE_URL}/course-discussion/courses/${courseId}/threads${q.toString() ? `?${q}` : ""}`;
  },
  getThreadDetails: (courseId, threadId, params = {}) => {
    const q = new URLSearchParams();
    if (params.limit) q.append("limit", params.limit);
    if (params.offset) q.append("offset", params.offset);
    return `${API_BASE_URL}/course-discussion/courses/${courseId}/threads/${threadId}${q.toString() ? `?${q}` : ""}`;
  },
  postMessage: (courseId, threadId) =>
    `${API_BASE_URL}/course-discussion/courses/${courseId}/threads/${threadId}/messages`,
  enrollments: `${API_BASE_URL}/enrollments/me`,
  courseCommunity: (courseId, sortBy = "recent") =>
    `${API_BASE_URL}/community/course/${courseId}/community?sort_by=${sortBy}`,
  doubtChat: {
    createConversation: `${API_BASE_URL}/doubt-chat/conversations`,
    getAllConversations: (status = null, sortBy = "recent") => {
      const p = new URLSearchParams({ sort_by: sortBy });
      if (status) p.append("status", status);
      return `${API_BASE_URL}/doubt-chat/conversations?${p}`;
    },
    getConversationDetails: (id) => `${API_BASE_URL}/doubt-chat/conversations/${id}`,
    sendMessage: (id) => `${API_BASE_URL}/doubt-chat/conversations/${id}/messages`,
    ws: (conversationId, userId) =>
      `${WS_BASE_URL}/doubt-chat/ws/${conversationId}/${userId}`,
  },
};

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function getAuthToken() {
  return localStorage.getItem("access_token") || localStorage.getItem("authToken");
}
function authHeaders() {
  return { Authorization: `Bearer ${getAuthToken()}`, "Content-Type": "application/json" };
}
function extractName(obj) {
  if (!obj) return null;
  if (typeof obj === "string" && obj.trim() && obj !== "Instructor") return obj.trim();
  if (typeof obj === "object") {
    const n =
      obj.name || obj.full_name || obj.username ||
      (obj.first_name || obj.last_name
        ? `${obj.first_name || ""} ${obj.last_name || ""}`.trim()
        : null) ||
      (obj.email ? obj.email.split("@")[0] : null);
    return n || null;
  }
  return null;
}
function extractId(obj) {
  if (!obj) return null;
  if (typeof obj === "string" || typeof obj === "number") return String(obj);
  return String(obj.teacher_id || obj.id || obj.user_id || obj.instructor_id || "");
}
function formatTime(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return "now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400)
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  if (diff < 604800) return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function humanSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getFileType(fileName) {
  if (!fileName) return "file";
  const ext = String(fileName).split(".").pop().toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) return "image";
  if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) return "video";
  if (["pdf"].includes(ext)) return "pdf";
  if (["doc", "docx", "txt", "odt"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv"].includes(ext)) return "spreadsheet";
  if (["zip", "rar", "7z"].includes(ext)) return "archive";
  return "file";
}

function getMimeCategory(mime) {
  if (!mime) return "file";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf" || mime === "pdf") return "pdf";
  if (mime.includes("word") || mime === "docx") return "doc";
  return "file";
}

function FileTypeIcon({ fileName, mime, className = "w-5 h-5" }) {
  const type = mime ? getMimeCategory(mime) : getFileType(fileName);
  if (type === "image") return <ImageIcon className={`${className} text-purple-400`} />;
  if (type === "video") return <FileVideo className={`${className} text-blue-400`} />;
  if (type === "pdf") return <FileText className={`${className} text-red-400`} />;
  if (type === "doc") return <FileText className={`${className} text-blue-400`} />;
  if (type === "audio") return <Mic className={`${className} text-green-400`} />;
  return <FileIcon className={`${className} text-gray-400`} />;
}

function extractFileFields(m) {
  const fileUrl =
    m.file_url || m.attachment_url || m.homework_url || m.media_url || m.document_url || null;
  let fileName = m.file_name || m.attachment_name || m.original_filename || null;
  if (!fileName && fileUrl) {
    try {
      const decoded = decodeURIComponent(fileUrl);
      const fbMatch = decoded.match(/\/o\/(.+?)(?:\?|$)/);
      fileName = fbMatch
        ? fbMatch[1].split("/").pop()
        : decoded.split("?")[0].split("/").pop();
    } catch { fileName = "attachment"; }
  }
  const isHomework =
    m.is_homework === true || m.is_homework === "true" || !!fileUrl;
  return { fileUrl, fileName, isHomework };
}

// ─── File Card (used inside message bubbles) ──────────────────────────────────
function FileAttachmentCard({ fileUrl, fileName, mime, isHomework, isMe }) {
  const [imgError, setImgError] = useState(false);
  const category = mime ? getMimeCategory(mime) : getFileType(fileName);
  const isImage = category === "image";
  const isVideo = category === "video";
  const displayName = fileName || "Attachment";

  const handleDownload = async () => {
    try {
      const res = await fetch(fileUrl, { mode: "cors" });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = displayName;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
        return;
      }
    } catch {}
    window.open(fileUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mt-1 space-y-1.5">
      {isHomework && (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
          <GraduationCap className="w-3 h-3" /> Homework
        </span>
      )}

      {isImage && !imgError ? (
        <div className="relative rounded-xl overflow-hidden max-w-[240px] border border-white/20 shadow-sm">
          <img src={fileUrl} alt={displayName} className="w-full h-auto object-cover max-h-52"
            onError={() => setImgError(true)} />
          <div className="absolute inset-0 flex items-end justify-end p-2 bg-gradient-to-t from-black/40 to-transparent opacity-0 hover:opacity-100 transition-opacity">
            <button onClick={handleDownload} className="bg-white text-gray-800 rounded-full p-1.5 shadow hover:bg-gray-100">
              <FileDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : isVideo ? (
        <video controls className="rounded-xl max-w-[240px] w-full" src={fileUrl} />
      ) : (
        <div className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 max-w-[240px] border ${
          isMe ? "bg-white/15 border-white/25" : "bg-gray-50 border-gray-200"
        }`}>
          <div className={`p-2 rounded-lg flex-shrink-0 ${isMe ? "bg-white/15" : "bg-white"}`}>
            <FileTypeIcon fileName={displayName} mime={mime} className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-semibold truncate ${isMe ? "text-white" : "text-gray-800"}`}>{displayName}</p>
            <p className={`text-[10px] mt-0.5 ${isMe ? "text-white/60" : "text-gray-500"}`}>
              {(category || "file").toUpperCase()} · Tap to open
            </p>
          </div>
        </div>
      )}

      <div className={`flex gap-1.5 ${isMe ? "justify-end" : "justify-start"}`}>
        <button onClick={() => window.open(fileUrl, "_blank", "noopener,noreferrer")}
          className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-medium transition-colors ${
            isMe ? "bg-white/20 text-white hover:bg-white/30 border border-white/25"
                 : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 shadow-sm"
          }`}>
          <ExternalLink className="w-3 h-3" /> View
        </button>
        <button onClick={handleDownload}
          className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-medium transition-colors ${
            isMe ? "bg-white/20 text-white hover:bg-white/30 border border-white/25"
                 : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm"
          }`}>
          <FileDown className="w-3 h-3" /> Download
        </button>
      </div>
    </div>
  );
}

// ─── File Preview Strip ───────────────────────────────────────────────────────
function FilePreviewStrip({ files, onRemove, isHomeworkMode }) {
  if (!files || files.length === 0) return null;
  return (
    <div className={`px-4 py-2 border-t flex gap-2 overflow-x-auto flex-wrap ${
      isHomeworkMode ? "bg-amber-50 border-amber-100" : "bg-gray-50 border-gray-100"
    }`}>
      {files.map((f, i) => {
        const isImage = f.type?.startsWith("image/");
        const url = URL.createObjectURL(f);
        return (
          <div key={i} className="relative flex-shrink-0 group">
            {isImage ? (
              <img src={url} alt={f.name} className="w-14 h-14 rounded-lg object-cover border border-gray-200" />
            ) : (
              <div className={`w-14 h-14 rounded-lg border flex flex-col items-center justify-center gap-1 ${
                isHomeworkMode ? "bg-amber-50 border-amber-200" : "bg-white border-gray-200"
              }`}>
                <FileTypeIcon mime={f.type} fileName={f.name} className="w-5 h-5" />
                <span className="text-[9px] text-gray-500 font-medium truncate w-full text-center px-0.5">
                  {f.name.split(".").pop()?.toUpperCase()}
                </span>
              </div>
            )}
            <div className="absolute -top-1.5 -right-1.5 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => onRemove(i)}
                className="bg-gray-700 text-white rounded-full w-4 h-4 flex items-center justify-center">
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
            <p className="text-[9px] text-gray-400 text-center mt-0.5 max-w-[56px] truncate">{f.name}</p>
          </div>
        );
      })}
    </div>
  );
}

// ─── WebSocket Hook ───────────────────────────────────────────────────────────
function useDoubtChatWS({ conversationId, userId, onMessage, enabled }) {
  const wsRef = useRef(null);
  const pingRef = useRef(null);
  useEffect(() => {
    if (!enabled || !conversationId || !userId) return;
    const wsUrl = API_ENDPOINTS.doubtChat.ws(conversationId, userId);
    let ws, reconnectTimeout;
    const connect = () => {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onopen = () => {
        pingRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send("ping");
        }, 25000);
      };
      ws.onmessage = (event) => {
        if (event.data === "pong") return;
        try {
          const payload = JSON.parse(event.data);
          if (payload.event === "new_message") onMessage(payload.message);
        } catch {}
      };
      ws.onerror = () => {};
      ws.onclose = () => {
        clearInterval(pingRef.current);
        reconnectTimeout = setTimeout(connect, 3000);
      };
    };
    connect();
    return () => {
      clearTimeout(reconnectTimeout);
      clearInterval(pingRef.current);
      ws?.close();
    };
  }, [enabled, conversationId, userId]);
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function StudentCommunityPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [view, setView] = useState("community");
  const [activeTab, setActiveTab] = useState("announcements");
  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [groupChats, setGroupChats] = useState([]);
  const [individualChats, setIndividualChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const [pendingFiles, setPendingFiles] = useState([]);
  const [isHomeworkMode, setIsHomeworkMode] = useState(false);

  const [showNewChat, setShowNewChat] = useState(false);
  const [availableTeachers, setAvailableTeachers] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [chatSubject, setChatSubject] = useState("");
  const [initialMessage, setInitialMessage] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);
  const [, setNow] = useState(Date.now());
  const [currentUserId, setCurrentUserId] = useState("");

  const confirmedTempIds = useRef(new Set());
  const messagesEndRef = useRef(null);
  const privateFileInputRef = useRef(null);
  const hwFileInputRef = useRef(null);
  const forumFileInputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
      setCurrentUserId(userData.id || userData.user_id || "");
    } catch {}
  }, []);

  useEffect(() => { fetchEnrolledCourses(); }, []);
  useEffect(() => {
    if (enrolledCourses.length > 0 && !selectedCourse) setSelectedCourse(enrolledCourses[0]);
  }, [enrolledCourses]);
  useEffect(() => { if (selectedCourse) fetchCourseData(); }, [selectedCourse]);
  useEffect(() => { if (showNewChat && enrolledCourses.length > 0) fetchAvailableTeachers(enrolledCourses); }, [showNewChat]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(interval);
  }, []);

  const isPrivateChat = selectedChat?.type === "individual";
  const wsConvId = isPrivateChat ? selectedChat?.id : null;

  useDoubtChatWS({
    conversationId: wsConvId,
    userId: currentUserId,
    enabled: view === "chat-detail" && isPrivateChat && !!wsConvId && !!currentUserId,
    onMessage: useCallback((msg) => {
      if (msg.sender?.id === currentUserId) return;
      const { fileUrl, fileName, isHomework } = extractFileFields(msg);
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, {
          id: msg.id,
          text: msg.content || msg.message || "",
          sender: msg.sender?.name || extractName(msg.sender) || "Teacher",
          isMe: false,
          time: msg.created_at,
          status: "read",
          fileUrl,
          fileName,
          fileMime: msg.file_type || "",
          isHomework,
        }];
      });
    }, [currentUserId]),
  });

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();
      if (!token) { setLoading(false); return; }
      const res = await fetch(API_ENDPOINTS.enrollments, { headers: authHeaders() });
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.enrollments || data.data || [];
      const map = new Map();
      list.forEach((e) => {
        const c = e.courses || e.course || {};
        const id = c.id || e.course_id;
        if (id && !map.has(id)) {
          map.set(id, {
            id,
            title: c.title || c.name || "Untitled Course",
            instructor: c.instructor || c.teacher || null,
            lastMessageTime: c.updated_at || c.created_at || new Date().toISOString(),
          });
        }
      });
      setEnrolledCourses([...map.values()]);
    } catch { setError("Failed to load courses"); }
    finally { setLoading(false); }
  };

  const fetchAvailableTeachers = async (courses) => {
    const courseList = Array.isArray(courses) ? courses : [courses];
    if (!courseList.length) return;
    setTeachersLoading(true);
    setAvailableTeachers([]);
    const token = getAuthToken();
    if (!token) { setTeachersLoading(false); return; }
    const map = new Map();
    const addTeacher = (id, name, email = "", courseTitle = "") => {
      const cid = String(id || "").trim();
      const cn = (name || "").trim();
      if (!cid || !cn) return;
      if (map.has(cid)) {
        if (courseTitle) {
          const existing = map.get(cid);
          if (!existing.courses.includes(courseTitle)) existing.courses.push(courseTitle);
        }
      } else {
        map.set(cid, { id: cid, name: cn, email, courses: courseTitle ? [courseTitle] : [] });
      }
    };
    const tryParseList = (data, courseTitle = "") => {
      const list = Array.isArray(data)
        ? data
        : data?.teachers || data?.instructors || data?.data || data?.results || data?.users || [];
      list.forEach((t) => {
        const id = extractId(t);
        const name = extractName(t);
        if (id && name) addTeacher(id, name, t.email || "", courseTitle);
      });
      return list.length;
    };
    await Promise.allSettled(courseList.map(async (course) => {
      if (!course?.id) return;
      const courseId = String(course.id);
      if (course.instructor) {
        const inst = course.instructor;
        if (typeof inst === "object") {
          const id = extractId(inst); const name = extractName(inst);
          if (id && name) addTeacher(id, name, inst.email || "", course.title || "");
        }
      }
      for (const url of [
        `${API_BASE_URL}/courses/${courseId}/teachers`,
        `${API_BASE_URL}/courses/${courseId}/instructors`,
        `${API_BASE_URL}/students/courses/${courseId}/teachers`,
      ]) {
        try {
          const res = await fetch(url, { headers: authHeaders() });
          if (!res.ok) continue;
          const data = await res.json();
          if (tryParseList(data, course.title || "") > 0) return;
        } catch {}
      }
      try {
        const res = await fetch(`${API_BASE_URL}/courses/${courseId}`, { headers: authHeaders() });
        if (!res.ok) return;
        const raw = await res.json();
        const c = raw.course || raw.data || raw;
        const fields = [c.instructor, c.teacher, c.created_by, c.teachers, c.instructors];
        for (const inst of fields) {
          if (!inst) continue;
          if (Array.isArray(inst)) {
            inst.forEach((t) => { const id = extractId(t); const name = extractName(t); if (id && name) addTeacher(id, name, t.email || "", course.title || ""); });
            continue;
          }
          if (typeof inst === "object") {
            const id = extractId(inst); const name = extractName(inst);
            if (id && name) { addTeacher(id, name, inst.email || "", course.title || ""); continue; }
          }
        }
      } catch {}
    }));
    individualChats.forEach((chat) => {
      if (chat.teacher) {
        const id = extractId(chat.teacher); const name = extractName(chat.teacher) || chat.teacher_name;
        if (id && name) addTeacher(id, name, chat.teacher?.email || "");
      }
      if (chat.teacher_id) {
        const name = chat.teacher_name || chat.name;
        if (name) addTeacher(String(chat.teacher_id), name, "");
      }
    });
    setAvailableTeachers([...map.values()]);
    setTeachersLoading(false);
  };

  const fetchCourseData = async () => {
    if (!selectedCourse?.id) return;
    const courseId = String(selectedCourse.id);
    try {
      const res = await fetch(API_ENDPOINTS.courseCommunity(courseId), { headers: authHeaders() });
      if (res.ok) {
        const d = await res.json();
        const posts = d.community?.posts || d.posts || [];
        setAnnouncements(posts.filter((p) => p.post_type === "announcement"));
      } else setAnnouncements([]);
    } catch { setAnnouncements([]); }
    try {
      await delay(10);
      const res = await fetch(API_ENDPOINTS.getThreads(courseId, { status: "open", sort_by: "recent" }), { headers: authHeaders() });
      if (res.ok) {
        const d = await res.json();
        setGroupChats((d.threads || []).map((t) => ({
          id: t.id, courseId, threadId: t.id, name: t.title, type: "group",
          participants: t.message_count || 0,
          lastMessage: t.latest_message?.content?.substring(0, 60) || "No messages yet",
          lastMessageTime: t.latest_message?.sent_at || t.updated_at || t.created_at,
          unreadCount: 0,
        })));
      } else setGroupChats([]);
    } catch { setGroupChats([]); }
    try {
      await delay(10);
      const res = await fetch(API_ENDPOINTS.doubtChat.getAllConversations(), { headers: authHeaders() });
      if (res.ok) {
        const d = await res.json();
        const convs = d.conversations || d.data || [];
        setIndividualChats(convs.map((c) => ({
          ...c,
          type: "individual",
          name: extractName(c.teacher) || c.teacher_name || "Teacher",
          lastMessage: c.latest_message?.content || c.latest_message?.message || "No messages yet",
          lastMessageTime: c.updated_at || c.created_at,
          unreadCount: c.unread_count || 0,
        })));
      }
    } catch {}
  };

  const handleChatSelect = async (chat) => {
    setSelectedChat(chat);
    setMessages([]);
    setPendingFiles([]);
    setIsHomeworkMode(false);
    setView("chat-detail");
    confirmedTempIds.current.clear();

    if (chat.type === "group" && chat.threadId) {
      setSelectedThreadId(chat.threadId);
      try {
        const courseId = String(selectedCourse?.id || chat.courseId);
        const res = await fetch(API_ENDPOINTS.getThreadDetails(courseId, chat.threadId, { limit: 50 }), { headers: authHeaders() });
        if (res.ok) {
          const data = await res.json();
          setMessages((data.messages || []).map((m) => {
            const { fileUrl, fileName, isHomework } = extractFileFields(m);
            return {
              id: m.id,
              text: typeof m.content === "string" ? m.content : "",
              sender: extractName(m.sender) || "Student",
              isMe: m.sender?.id === currentUserId,
              time: m.created_at,
              status: "read",
              fileUrl,
              fileName,
              fileMime: m.file_type || m.mime_type || "",
              isHomework,
            };
          }));
        }
      } catch { setError("Failed to load messages"); }
      return;
    }

    if (chat.type === "individual" && chat.id) {
      try {
        const res = await fetch(API_ENDPOINTS.doubtChat.getConversationDetails(chat.id), { headers: authHeaders() });
        if (res.ok) {
          const data = await res.json();
          const msgs = data.messages || data.conversation?.messages || [];
          setMessages(msgs.map((m) => {
            const { fileUrl, fileName, isHomework } = extractFileFields(m);
            return {
              id: m.id,
              text: typeof m.content === "string" ? m.content : typeof m.message === "string" ? m.message : "",
              sender: extractName(m.sender) || "User",
              isMe: m.sender?.id === currentUserId || m.sender_role === "student",
              time: m.created_at,
              status: "read",
              fileUrl,
              fileName,
              fileMime: m.file_type || "",
              isHomework,
            };
          }));
        }
      } catch { setError("Failed to load messages"); }
    }
  };

  // ── Send message in private (doubt) chat ──────────────────────────────────
  const handleSendPrivateMessage = async () => {
    const hasText = newMessage.trim();
    const hasFiles = pendingFiles.length > 0;
    if (!hasText && !hasFiles) return;
    if (!selectedChat?.id) return;

    for (const f of pendingFiles) {
      if (f.size > MAX_FILE_BYTES) { setError(`"${f.name}" exceeds ${MAX_FILE_MB}MB limit.`); return; }
    }

    const localAttachments = pendingFiles.map((f) => ({
      name: f.name, type: f.type, size: f.size,
      url: URL.createObjectURL(f),
      is_homework: isHomeworkMode,
    }));

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: tempId,
      text: newMessage,
      sender: "You",
      isMe: true,
      time: new Date().toISOString(),
      status: "sending",
      fileUrl: localAttachments[0]?.url || null,
      fileName: localAttachments[0]?.name || null,
      fileMime: localAttachments[0]?.type || null,
      isHomework: isHomeworkMode,
    }]);

    const msgText = newMessage;
    const filesSnapshot = [...pendingFiles];
    setNewMessage(""); setPendingFiles([]); setIsHomeworkMode(false);
    setSendingMessage(true);
    if (textareaRef.current) textareaRef.current.style.height = "40px";

    try {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append("content", msgText.trim() || " ");
      formData.append("is_homework", String(isHomeworkMode));
      if (filesSnapshot.length > 0) formData.append("file", filesSnapshot[0]);

      const res = await fetch(API_ENDPOINTS.doubtChat.sendMessage(selectedChat.id), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const serverId = data.message?.id || data.message?.message_id || data.message_id;
        setMessages((prev) =>
          prev.map((m) => m.id === tempId ? { ...m, id: serverId || tempId, status: "sent" } : m)
        );
        if (serverId) confirmedTempIds.current.add(serverId);
        fetchCourseData();
      } else {
        const d = await res.json().catch(() => ({}));
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setError(d.detail || d.message || "Failed to send message");
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError("Failed to send message");
    } finally { setSendingMessage(false); }
  };

  // ── Send message in group/forum chat (now supports files) ─────────────────
  const handleSendGroupMessage = async () => {
    const hasText = newMessage.trim();
    const hasFiles = pendingFiles.length > 0;
    if (!hasText && !hasFiles) return;
    if (!selectedChat?.threadId) return;

    for (const f of pendingFiles) {
      if (f.size > MAX_FILE_BYTES) { setError(`"${f.name}" exceeds ${MAX_FILE_MB}MB limit.`); return; }
    }

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: tempId,
      text: newMessage,
      sender: "You",
      isMe: true,
      time: new Date().toISOString(),
      status: "sending",
      fileUrl: pendingFiles[0] ? URL.createObjectURL(pendingFiles[0]) : null,
      fileName: pendingFiles[0]?.name || null,
      fileMime: pendingFiles[0]?.type || null,
      isHomework: false,
    }]);

    const msgText = newMessage;
    const filesSnapshot = [...pendingFiles];
    setNewMessage(""); setPendingFiles([]);
    setSendingMessage(true);
    if (textareaRef.current) textareaRef.current.style.height = "40px";

    try {
      const courseId = String(selectedCourse?.id || selectedChat.courseId);
      const threadId = selectedThreadId || selectedChat.threadId;
      const formData = new FormData();
      if (msgText.trim()) formData.append("content", msgText.trim());
      // Support multiple files
      filesSnapshot.forEach((f) => formData.append("files", f));

      const res = await fetch(API_ENDPOINTS.postMessage(courseId, threadId), {
        method: "POST",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
        body: formData,
      });

      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, status: "sent" } : m)));
        fetchCourseData();
      } else {
        const d = await res.json().catch(() => ({}));
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setError(d.detail || d.message || "Failed to send message");
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError("Failed to send message");
    } finally { setSendingMessage(false); }
  };

  const handleSendMessage = () => {
    if (selectedChat?.type === "individual") handleSendPrivateMessage();
    else handleSendGroupMessage();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setPendingFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  const handleCreatePrivateChat = async () => {
    if (!selectedTeacherId || !chatSubject.trim() || !initialMessage.trim()) return;
    const teacher = availableTeachers.find((t) => t.id === selectedTeacherId);
    const courseId = String(selectedCourse?.id || "");
    const existing = individualChats.find((chat) => {
      const tid = extractId(chat.teacher) || String(chat.teacher_id || "");
      const cid = String(chat.course_id || chat.course?.id || "");
      return tid === selectedTeacherId && (!courseId || !cid || cid === courseId);
    });
    if (existing) {
      setShowNewChat(false); setSelectedTeacherId(""); setChatSubject(""); setInitialMessage("");
      handleChatSelect(existing); return;
    }
    try {
      setCreatingChat(true);
      const params = new URLSearchParams({
        teacher_id: teacher?.id || selectedTeacherId,
        subject: chatSubject.trim(),
        initial_message: initialMessage.trim(),
        ...(courseId ? { course_id: courseId } : {}),
      });
      const res = await fetch(`${API_ENDPOINTS.doubtChat.createConversation}?${params}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          teacher_id: teacher?.id || selectedTeacherId,
          teacher_name: teacher?.name || "",
          subject: chatSubject.trim(),
          initial_message: initialMessage.trim(),
          ...(courseId ? { course_id: courseId } : {}),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const conv = data.conversation || data || {};
        await fetchCourseData();
        setShowNewChat(false); setSelectedTeacherId(""); setChatSubject(""); setInitialMessage("");
        handleChatSelect({
          id: conv.id || conv.conversation_id,
          type: "individual",
          name: extractName(conv.teacher) || teacher?.name || "Teacher",
          lastMessage: "Chat started",
          lastMessageTime: new Date().toISOString(),
          unreadCount: 0,
          course_id: courseId,
        });
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.message || d.detail || "Failed to create chat");
      }
    } catch { setError("Failed to create chat. Please try again."); }
    finally { setCreatingChat(false); }
  };

  const isGroupChat = selectedChat?.type === "group";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
      </div>
    );
  }
  if (enrolledCourses.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-indigo-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Enrolled Courses</h2>
            <p className="text-gray-500">Enroll in a course to join the community!</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Community List View ───────────────────────────────────────────────────
  if (view === "community") {
    const allChats = [...groupChats, ...individualChats];
    const totalUnread = allChats.reduce((s, c) => s + (c.unreadCount || 0), 0);

    return (
      <div className="flex flex-col bg-gray-50 dark:bg-gray-900 h-182">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white px-4 py-4 flex-shrink-0">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">Community Hub</h1>
                <Badge className="bg-white/20 text-white border-0 text-xs">{enrolledCourses.length} courses</Badge>
              </div>
              <Select
                value={selectedCourse?.id?.toString() || ""}
                onValueChange={(v) => {
                  const c = enrolledCourses.find((x) => x.id.toString() === v);
                  if (c) { setSelectedCourse(c); setActiveTab("announcements"); setSearchQuery(""); }
                }}
              >
                <SelectTrigger className="w-full bg-white/15 border-white/25 text-white text-sm h-9 hover:bg-white/25 transition">
                  <SelectValue placeholder="Select a course">{selectedCourse?.title || "Select Course"}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-900">
                  {enrolledCourses.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedCourse && (
            <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSearchQuery(""); }}
              className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="border-b px-4 flex-shrink-0 bg-white dark:bg-gray-900">
                <TabsList className="bg-transparent h-auto p-0 w-full justify-start gap-0">
                  <TabsTrigger value="announcements"
                    className="data-[state=active]:border-b-2 data-[state=active]:border-red-500 data-[state=active]:text-red-600 rounded-none px-3 py-3 text-sm font-medium text-gray-600 gap-1.5">
                    <Megaphone className="w-4 h-4" />
                    <span className="hidden sm:inline">Announcements</span>
                    <span className="sm:hidden">Posts</span>
                    {announcements.length > 0 && (
                      <Badge className="ml-1 bg-red-500 text-white text-[10px] px-1.5 py-0 h-4">{announcements.length}</Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="chats"
                    className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 data-[state=active]:text-blue-600 rounded-none px-3 py-3 text-sm font-medium text-gray-600 gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    Chats
                    {totalUnread > 0 && (
                      <Badge className="ml-1 bg-blue-500 text-white text-[10px] px-1.5 py-0 h-4">{totalUnread}</Badge>
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="announcements" className="m-0 flex-1 overflow-y-auto min-h-0 p-3 sm:p-5">
                {announcements.length === 0 ? (
                  <div className="text-center py-16">
                    <Megaphone className="w-14 h-14 mx-auto text-gray-200 mb-3" />
                    <p className="text-gray-400 font-medium">No announcements yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {announcements.map((a) => (
                      <Card key={a.id}
                        className="border-l-4 border-l-red-400 hover:shadow-md transition-shadow cursor-pointer bg-red-50/40"
                        onClick={() => setSelectedAnnouncement(a)}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="bg-red-500 rounded-full p-1.5 flex-shrink-0 mt-0.5">
                              <Megaphone className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <Badge className="bg-red-500 text-white text-[10px] px-1.5 py-0">Announcement</Badge>
                                <span className="text-xs text-gray-400">{formatDate(a.created_at)}</span>
                              </div>
                              <h3 className="font-semibold text-gray-900 text-sm mb-1">{a.title || "Announcement"}</h3>
                              <p className="text-gray-600 text-sm line-clamp-2">
                                {typeof a.content === "string" ? a.content : JSON.stringify(a.content || "")}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="chats" className="m-0 flex-1 overflow-y-auto min-h-0 p-3 sm:p-5">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="Search chats..." value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-gray-50 border-gray-200 text-sm h-9" />
                </div>

                <div className="mb-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Discussion Forums
                    <Badge className="ml-1 bg-blue-100 text-blue-600 text-[9px] px-1.5 py-0 normal-case font-medium">Files supported</Badge>
                  </h3>
                  {groupChats.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <MessageCircle className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                      <p className="text-gray-400 text-sm">No forums yet — ask your teacher to create one</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {groupChats.filter((c) => c.name?.toLowerCase().includes(searchQuery.toLowerCase())).map((chat) => (
                        <Card key={chat.id} onClick={() => handleChatSelect(chat)}
                          className="cursor-pointer hover:shadow-sm transition-all border-l-4 border-l-blue-400 hover:border-l-blue-500">
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                                <Users className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-gray-900 text-sm truncate">{chat.name}</span>
                                  <span className="text-[11px] text-gray-400 ml-2 flex-shrink-0">{formatTime(chat.lastMessageTime)}</span>
                                </div>
                                <p className="text-xs text-gray-500 truncate mt-0.5">{chat.participants} msgs · {chat.lastMessage}</p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> Private Chats
                      <span className="text-[10px] text-emerald-600 font-medium normal-case ml-1">● Live</span>
                    </h3>
                    <Button variant="outline" size="sm" onClick={() => setShowNewChat(true)}
                      className="h-7 text-xs border-emerald-200 text-emerald-600 hover:bg-emerald-50 px-2">
                      <Plus className="w-3 h-3 mr-1" /> New Chat
                    </Button>
                  </div>
                  {individualChats.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <User className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                      <p className="text-gray-400 text-sm">No private chats yet</p>
                      <p className="text-gray-400 text-xs mt-1">Start a doubt chat with a teacher</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {individualChats
                        .filter((c) => c.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((chat) => (
                          <Card key={chat.id} onClick={() => handleChatSelect(chat)}
                            className="cursor-pointer hover:shadow-sm transition-all hover:border-emerald-300">
                            <CardContent className="p-3">
                              <div className="flex items-center gap-3">
                                <div className="relative flex-shrink-0">
                                  <Avatar className="w-10 h-10">
                                    <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-sm font-semibold">
                                      {chat.name?.charAt(0)?.toUpperCase() || "T"}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium text-sm truncate">{chat.name}</span>
                                    <span className="text-[11px] text-gray-400 ml-2 flex-shrink-0">{formatTime(chat.lastMessageTime)}</span>
                                  </div>
                                  <div className="flex items-center justify-between mt-0.5">
                                    <p className="text-xs text-gray-500 truncate flex-1">{chat.lastMessage}</p>
                                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                                      {chat.status === "resolved" && (
                                        <Badge className="text-[9px] bg-green-100 text-green-700 border-green-200 px-1 py-0 h-3.5">Resolved</Badge>
                                      )}
                                      {chat.unreadCount > 0 && (
                                        <Badge className="bg-emerald-500 text-white rounded-full text-[10px] h-4 min-w-4 px-1">
                                          {chat.unreadCount}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>

        {/* New Chat Dialog */}
        <Dialog open={showNewChat} onOpenChange={(open) => {
          setShowNewChat(open);
          if (!open) { setSelectedTeacherId(""); setChatSubject(""); setInitialMessage(""); }
        }}>
          <DialogContent className="sm:max-w-lg mx-4 sm:mx-auto">
            <DialogHeader>
              <DialogTitle>Start Private Chat</DialogTitle>
              <DialogDescription>Select a teacher from any of your enrolled courses</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-1">
              <div>
                <Label className="text-sm font-medium">Select Teacher</Label>
                {teachersLoading ? (
                  <div className="mt-1 flex items-center gap-2 h-12 px-3 border border-gray-200 rounded-xl bg-gray-50">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                    <span className="text-sm text-gray-400">Loading teachers…</span>
                  </div>
                ) : availableTeachers.length === 0 ? (
                  <div className="mt-1 flex flex-col items-center py-6 px-3 border border-dashed border-gray-200 rounded-xl bg-gray-50 text-center">
                    <User className="w-10 h-10 text-gray-300 mb-2" />
                    <p className="text-sm font-medium text-gray-500">No teachers found</p>
                  </div>
                ) : (
                  <div className="mt-1 space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
                    {availableTeachers.map((t) => (
                      <button key={t.id} onClick={() => setSelectedTeacherId(t.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition ${
                          selectedTeacherId === t.id
                            ? "border-emerald-400 bg-emerald-50 shadow-sm"
                            : "border-gray-200 hover:border-emerald-200 hover:bg-gray-50"
                        }`}>
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                          selectedTeacherId === t.id ? "bg-emerald-500 text-white" : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {t.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{t.name}</p>
                        </div>
                        {selectedTeacherId === t.id && (
                          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Subject *</Label>
                <Input className="mt-1" placeholder="e.g. Question about Assignment 3"
                  value={chatSubject} onChange={(e) => setChatSubject(e.target.value)} />
              </div>
              <div>
                <Label className="text-sm font-medium">Message *</Label>
                <Textarea className="mt-1" placeholder="Type your question or message…" rows={3}
                  value={initialMessage} onChange={(e) => setInitialMessage(e.target.value)} />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => {
                setShowNewChat(false); setSelectedTeacherId(""); setChatSubject(""); setInitialMessage("");
              }}>Cancel</Button>
              <Button onClick={handleCreatePrivateChat}
                disabled={!selectedTeacherId || !chatSubject.trim() || !initialMessage.trim() || creatingChat}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                {creatingChat ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating…</> : <><MessageCircle className="w-4 h-4 mr-2" />Start Chat</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Announcement Dialog */}
        <Dialog open={!!selectedAnnouncement} onOpenChange={(o) => !o && setSelectedAnnouncement(null)}>
          <DialogContent className="sm:max-w-2xl mx-4 sm:mx-auto max-h-[80vh] overflow-y-auto">
            {selectedAnnouncement && (
              <>
                <DialogHeader>
                  <div className="flex gap-3">
                    <div className="bg-red-500 rounded-full p-2 flex-shrink-0 mt-0.5">
                      <Megaphone className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <DialogTitle className="text-lg leading-snug">{selectedAnnouncement.title || "Announcement"}</DialogTitle>
                      <DialogDescription className="mt-1">
                        <span className="font-medium text-gray-700">
                          {selectedAnnouncement.author?.name || selectedAnnouncement.user?.name || "Teacher"}
                        </span>
                        {" · "}{formatDate(selectedAnnouncement.created_at)}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                <div className="py-3">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {typeof selectedAnnouncement.content === "string"
                      ? selectedAnnouncement.content
                      : JSON.stringify(selectedAnnouncement.content || "")}
                  </p>
                  {selectedAnnouncement.image_url && (
                    <img src={selectedAnnouncement.image_url} alt="Attachment" className="max-w-full h-auto rounded-lg mt-4" />
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {error && (
          <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm bg-red-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50 animate-in slide-in-from-bottom">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm flex-1">{typeof error === "string" ? error : JSON.stringify(error)}</span>
            <button onClick={() => setError("")}><X className="w-4 h-4" /></button>
          </div>
        )}
      </div>
    );
  }

  // ─── Chat Detail View ─────────────────────────────────────────────────────
  if (view === "chat-detail" && selectedChat) {
    const isPrivate = selectedChat.type === "individual";

    return (
      <div className="flex flex-col h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] bg-gray-100 -m-4 sm:-m-6">
        {/* Hidden file inputs */}
        <input ref={privateFileInputRef} type="file" multiple
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
          className="hidden" onChange={handleFileChange} />
        <input ref={hwFileInputRef} type="file" accept={HOMEWORK_ACCEPT}
          className="hidden" onChange={handleFileChange} />
        <input ref={forumFileInputRef} type="file" multiple accept={FORUM_FILE_ACCEPT}
          className="hidden" onChange={handleFileChange} />

        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white flex-shrink-0 shadow-md">
          <div className="px-3 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon"
              onClick={() => { setView("community"); setPendingFiles([]); setIsHomeworkMode(false); }}
              className="text-white hover:bg-white/20 h-9 w-9 flex-shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar className="w-9 h-9 flex-shrink-0">
              <AvatarFallback className={`text-white text-sm font-semibold ${isPrivate ? "bg-emerald-400" : "bg-blue-400"}`}>
                {isPrivate ? selectedChat.name?.charAt(0) || "T" : <Users className="w-4 h-4" />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate leading-tight">{selectedChat.name}</p>
              <p className="text-xs text-white/75 leading-tight flex items-center gap-1">
                {isPrivate
                  ? <><span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" /> Real-time · Teacher</>
                  : <><span className="w-1.5 h-1.5 rounded-full bg-blue-300 inline-block" /> Discussion Forum · Files supported</>
                }
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto min-h-0 px-3 py-4 space-y-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow">
                <MessageCircle className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm font-medium">
                {isGroupChat ? "No messages yet. Start the discussion! 💬" : "No messages yet. Say hi! 👋"}
              </p>
              {isGroupChat && (
                <p className="text-gray-300 text-xs text-center px-6">You can share text, images, PDFs and other files here.</p>
              )}
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}>
                {!msg.isMe && (
                  <Avatar className="w-7 h-7 mr-1.5 flex-shrink-0 self-end mb-1">
                    <AvatarFallback className={`${isPrivate ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"} text-xs font-medium`}>
                      {msg.sender?.charAt(0) || "T"}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className={`max-w-[78%] sm:max-w-[65%] flex flex-col ${msg.isMe ? "items-end" : "items-start"}`}>
                  {!msg.isMe && !isPrivate && (
                    <span className="text-[11px] font-semibold text-blue-600 mb-0.5 px-1">{msg.sender}</span>
                  )}
                  <div className={`px-3 py-2 rounded-2xl shadow-sm ${
                    msg.isMe
                      ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-br-sm"
                      : "bg-white text-gray-900 rounded-bl-sm border border-gray-100"
                  }`}>
                    {/* File attachment */}
                    {msg.fileUrl && (
                      <FileAttachmentCard
                        fileUrl={msg.fileUrl}
                        fileName={msg.fileName}
                        mime={msg.fileMime}
                        isHomework={msg.isHomework}
                        isMe={msg.isMe}
                      />
                    )}
                    {/* Text */}
                    {msg.text && msg.text.trim() && (
                      <p className={`text-sm leading-relaxed break-words ${msg.isMe ? "text-white" : "text-gray-900"} ${msg.fileUrl ? "mt-1.5" : ""}`}>
                        {msg.text}
                      </p>
                    )}
                    <div className={`flex items-center justify-end gap-1 mt-1 ${msg.isMe ? "text-white/60" : "text-gray-400"}`}>
                      <span className="text-[10px]">{formatTime(msg.time)}</span>
                      {msg.isMe && (
                        msg.status === "sending"
                          ? <Loader2 className="w-3 h-3 animate-spin" />
                          : <CheckCheck className={`w-3 h-3 ${msg.status === "read" ? "text-blue-200" : "text-white/50"}`} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* ── Input Area ───────────────────────────────────────────────────── */}
        <div className={`border-t flex-shrink-0 transition-colors ${
          isHomeworkMode ? "bg-amber-50 border-amber-200"
          : isGroupChat ? "bg-blue-50/50 border-blue-100"
          : "bg-white border-gray-200"
        }`}>
          <FilePreviewStrip
            files={pendingFiles}
            onRemove={(i) => setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))}
            isHomeworkMode={isHomeworkMode}
          />

          {/* Homework mode banner (private chat only) */}
          {isPrivate && isHomeworkMode && (
            <div className="px-3 pt-2 flex items-center gap-2">
              <div className="flex-1 bg-amber-100 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
                <BookMarked className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                <p className="text-xs text-amber-700 flex-1">Homework mode — PDF, DOCX or image only (max {MAX_FILE_MB}MB)</p>
                <button onClick={() => { setIsHomeworkMode(false); setPendingFiles([]); }} className="text-amber-400 hover:text-amber-700 flex-shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Forum file hint */}
          {isGroupChat && pendingFiles.length === 0 && (
            <div className="px-4 pt-2 flex items-center gap-1.5">
              <Paperclip className="w-3 h-3 text-blue-400" />
              <p className="text-[11px] text-blue-400">Attach images, PDFs, docs and more</p>
            </div>
          )}

          {/* Main input row */}
          <div className="px-3 py-2.5 flex items-end gap-2">
            {/* Action buttons */}
            <div className="flex items-center gap-1 flex-shrink-0 self-end mb-0.5">
              {/* Attach file */}
              <button
                onClick={() => {
                  if (isGroupChat) forumFileInputRef.current?.click();
                  else if (isHomeworkMode) hwFileInputRef.current?.click();
                  else privateFileInputRef.current?.click();
                }}
                title="Attach file"
                className={`h-8 w-8 rounded-full flex items-center justify-center transition ${
                  isGroupChat ? "text-blue-500 hover:bg-blue-100"
                  : isHomeworkMode ? "text-amber-500 hover:bg-amber-100"
                  : "text-gray-400 hover:bg-gray-100 hover:text-emerald-600"
                }`}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Homework button — only private chat */}
              {isPrivate && (
                <button
                  onClick={() => {
                    const next = !isHomeworkMode;
                    setIsHomeworkMode(next);
                    setPendingFiles([]);
                    if (next) setTimeout(() => hwFileInputRef.current?.click(), 50);
                  }}
                  title={isHomeworkMode ? "Turn off homework mode" : "Submit homework"}
                  className={`h-8 rounded-full px-2.5 flex items-center gap-1.5 text-xs font-semibold transition border ${
                    isHomeworkMode
                      ? "bg-amber-400 text-amber-900 border-amber-300 shadow-sm"
                      : "text-gray-500 border-gray-200 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isHomeworkMode ? "Homework On" : "Homework"}</span>
                </button>
              )}
            </div>

            {/* Text input */}
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                placeholder={
                  isHomeworkMode ? "Add a note for your homework… (optional)"
                  : isGroupChat ? "Type a message or attach files…"
                  : "Type a message…"
                }
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
                }}
                disabled={sendingMessage}
                className={`w-full resize-none rounded-2xl border px-4 py-2.5 text-sm focus:outline-none transition max-h-[120px] overflow-y-auto leading-relaxed ${
                  isHomeworkMode
                    ? "border-amber-300 bg-white focus:border-amber-400 placeholder:text-amber-400"
                    : isGroupChat
                    ? "border-blue-200 bg-white focus:border-blue-400 placeholder:text-blue-300"
                    : "border-gray-200 bg-gray-50 focus:border-emerald-400 focus:bg-white"
                }`}
                style={{ minHeight: "40px" }}
              />
            </div>

            {/* Send button */}
            <button
              onClick={handleSendMessage}
              disabled={(!newMessage.trim() && pendingFiles.length === 0) || sendingMessage}
              className={`h-9 w-9 rounded-full flex-shrink-0 flex items-center justify-center self-end mb-0.5 shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed ${
                isHomeworkMode
                  ? "bg-gradient-to-br from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white"
                  : isGroupChat
                  ? "bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                  : "bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
              }`}
            >
              {sendingMessage
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : isHomeworkMode
                ? <GraduationCap className="w-4 h-4" />
                : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm bg-red-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm flex-1">{typeof error === "string" ? error : JSON.stringify(error)}</span>
            <button onClick={() => setError("")}><X className="w-4 h-4" /></button>
          </div>
        )}
      </div>
    );
  }

  return null;
}