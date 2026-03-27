"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Users,
  MessageCircle,
  Heart,
  Search,
  Plus,
  Send,
  Loader2,
  AlertCircle,
  X,
  ArrowLeft,
  CheckCheck,
  Paperclip,
  Megaphone,
  BookOpen,
  ChevronRight,
  User,
  RefreshCw,
  Share2,
  FileDown,
  FileText,
  Image as ImageIcon,
  FileVideo,
  File,
  ExternalLink,
  GraduationCap,
  Mic,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
const WS_BASE_URL = (API_BASE_URL || "").replace(/^https/, "wss").replace(/^http/, "ws");

// ─── File type configs ────────────────────────────────────────────────────────
const FORUM_FILE_ACCEPT = [
  "image/*", "video/*", "audio/*",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".zip",
].join(",");

const PRIVATE_FILE_ACCEPT = [
  "image/jpeg", "image/png", "image/gif", "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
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
  createThread: (courseId) => `${API_BASE_URL}/course-discussion/courses/${courseId}/threads`,
  getThreadDetails: (courseId, threadId, params = {}) => {
    const q = new URLSearchParams();
    if (params.limit) q.append("limit", params.limit);
    if (params.offset) q.append("offset", params.offset);
    return `${API_BASE_URL}/course-discussion/courses/${courseId}/threads/${threadId}${q.toString() ? `?${q}` : ""}`;
  },
  postMessage: (courseId, threadId) =>
    `${API_BASE_URL}/course-discussion/courses/${courseId}/threads/${threadId}/messages`,
  courseCommunity: (courseId, sortBy = "recent") =>
    `${API_BASE_URL}/community/course/${courseId}/community?sort_by=${sortBy}`,
  createCoursePost: (courseId) => `${API_BASE_URL}/community/course/${courseId}/posts`,
  addComment: (courseId, postId) =>
    `${API_BASE_URL}/community/course/${courseId}/posts/${postId}/comments`,
  likePost: (courseId, postId) =>
    `${API_BASE_URL}/community/course/${courseId}/posts/${postId}/like`,
  doubtChat: {
    createConversation: `${API_BASE_URL}/doubt-chat/conversations`,
    getAllConversations: () => `${API_BASE_URL}/doubt-chat/conversations`,
    getConversationDetails: (id) => `${API_BASE_URL}/doubt-chat/conversations/${id}`,
    sendMessage: (id) => `${API_BASE_URL}/doubt-chat/conversations/${id}/messages`,
    ws: (convId, userId) => `${WS_BASE_URL}/doubt-chat/ws/${convId}/${userId}`,
  },
};

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function safeError(e) {
  if (!e) return "Something went wrong";
  if (typeof e === "string") return e;
  if (typeof e === "object") {
    if (Array.isArray(e.detail)) return e.detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
    if (typeof e.detail === "string") return e.detail;
    if (typeof e.message === "string") return e.message;
    if (typeof e.msg === "string") return e.msg;
    return JSON.stringify(e);
  }
  return String(e);
}

// ─── File helpers ──────────────────────────────────────────────────────────────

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
  return <File className={`${className} text-gray-400`} />;
}

function extractFileFields(m) {
  const fileUrl =
    m.file_url || m.attachment_url || m.homework_url || m.media_url || m.document_url || null;
  let fileName = m.file_name || m.attachment_name || m.original_filename || null;
  if (!fileName && fileUrl) {
    try {
      const decoded = decodeURIComponent(fileUrl);
      const fbMatch = decoded.match(/\/o\/(.+?)(?:\?|$)/);
      fileName = fbMatch ? fbMatch[1].split("/").pop() : decoded.split("?")[0].split("/").pop();
    } catch { fileName = "attachment"; }
  }
  const isHomework = m.is_homework === true || m.is_homework === "true" || !!fileUrl;
  return { fileUrl, fileName, isHomework };
}

// ─── File Attachment Card (inside message bubble) ─────────────────────────────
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
function FilePreviewStrip({ files, onRemove, accent = "emerald" }) {
  if (!files || files.length === 0) return null;
  const bg = accent === "blue" ? "bg-blue-50 border-blue-100" : "bg-gray-50 border-gray-100";
  return (
    <div className={`px-4 py-2 border-t flex gap-2 overflow-x-auto flex-wrap ${bg}`}>
      {files.map((f, i) => {
        const isImage = f.type?.startsWith("image/");
        const url = URL.createObjectURL(f);
        return (
          <div key={i} className="relative flex-shrink-0 group">
            {isImage ? (
              <img src={url} alt={f.name} className="w-14 h-14 rounded-lg object-cover border border-gray-200" />
            ) : (
              <div className="w-14 h-14 rounded-lg border border-gray-200 bg-white flex flex-col items-center justify-center gap-1">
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

// ─── WebSocket hook ─────────────────────────────────────────────────────────
function useDoubtWS({ convId, userId, onMsg, enabled }) {
  const wsRef = useRef(null);
  const pingRef = useRef(null);
  useEffect(() => {
    if (!enabled || !convId || !userId) return;
    let ws, retryTimer;
    const connect = () => {
      ws = new WebSocket(API_ENDPOINTS.doubtChat.ws(convId, userId));
      wsRef.current = ws;
      ws.onopen = () => {
        pingRef.current = setInterval(() => ws.readyState === 1 && ws.send("ping"), 25000);
      };
      ws.onmessage = (e) => {
        if (e.data === "pong") return;
        try { const p = JSON.parse(e.data); if (p.event === "new_message") onMsg(p.message); } catch {}
      };
      ws.onclose = () => { clearInterval(pingRef.current); retryTimer = setTimeout(connect, 3000); };
      ws.onerror = () => {};
    };
    connect();
    return () => { clearTimeout(retryTimer); clearInterval(pingRef.current); ws?.close(); };
  }, [enabled, convId, userId]);
}

// ─── Main Component ─────────────────────────────────────────────────────────
export default function TeacherCommunityPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [view, setView] = useState("community");
  const [activeTab, setActiveTab] = useState("posts");
  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [coursePosts, setCoursePosts] = useState([]);
  const [courseAnnouncements, setCourseAnnouncements] = useState([]);
  const [groupChats, setGroupChats] = useState([]);
  const [individualChats, setIndividualChats] = useState([]);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [newComment, setNewComment] = useState("");

  // ── File state ──────────────────────────────────────────────────────────
  const [pendingFiles, setPendingFiles] = useState([]);

  const [showNewPost, setShowNewPost] = useState(false);
  const [showNewThread, setShowNewThread] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [postForm, setPostForm] = useState({ title: "", content: "", postType: "question" });
  const [threadForm, setThreadForm] = useState({ courseId: "", title: "" });
  const [availableStudents, setAvailableStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);
  const [userId, setUserId] = useState("");

  const messagesEndRef = useRef(null);
  const forumFileInputRef = useRef(null);
  const privateFileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user_data") || "{}");
      setUserId(u.id || u.user_id || "");
    } catch {}
  }, []);

  useEffect(() => { fetchEnrolledCourses(); }, []);
  useEffect(() => { if (enrolledCourses.length > 0 && !selectedCourse) setSelectedCourse(enrolledCourses[0]); }, [enrolledCourses]);
  useEffect(() => { if (selectedCourse) fetchCourseData(); }, [selectedCourse]);
  useEffect(() => { if (showNewChat && selectedCourse) fetchAvailableStudents(); }, [showNewChat, selectedCourse]);
  useEffect(() => { scrollToBottom(); }, [messages]);

  const isPrivateChat = selectedChat?.type === "individual";
  const isGroupChat = selectedChat?.type === "group";

  useDoubtWS({
    convId: isPrivateChat ? selectedChat?.id : null,
    userId,
    enabled: view === "chat-detail" && isPrivateChat && !!selectedChat?.id && !!userId,
    onMsg: useCallback((msg) => {
      if (msg.sender?.id === userId) return;
      const { fileUrl, fileName, isHomework } = extractFileFields(msg);
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, {
          id: msg.id,
          text: msg.content || msg.message || "",
          sender: msg.sender?.name || "Student",
          isMe: false,
          time: msg.created_at || new Date().toISOString(),
          status: "read",
          fileUrl, fileName,
          fileMime: msg.file_type || "",
          isHomework,
        }];
      });
    }, [userId]),
  });

  const getToken = () => localStorage.getItem("access_token") || localStorage.getItem("authToken");

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true);
      const token = getToken();
      if (!token) { setEnrolledCourses([]); setLoading(false); return; }
      const response = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        let arr = Array.isArray(data) ? data : (data.courses || data.data || []);
        setEnrolledCourses(arr.map((c) => ({
          id: c.id,
          title: c.title || c.name || "Untitled Course",
          instructor: c.instructor || c.teacher?.name || "Instructor",
          unreadCount: 0,
          lastMessageTime: c.updated_at || c.created_at || new Date().toISOString(),
        })));
      } else {
        const d = await response.json().catch(() => ({}));
        setEnrolledCourses([]);
        setError(safeError(d) || `Failed to fetch courses: ${response.status}`);
      }
    } catch { setEnrolledCourses([]); }
    finally { setLoading(false); }
  };

  const fetchAvailableStudents = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const courseId = selectedCourse?.id;
      const url = courseId
        ? `${API_BASE_URL}/teacher/courses/${courseId}/students`
        : `${API_BASE_URL}/teacher/students/list`;
      const parse = (data) =>
        (Array.isArray(data) ? data : (data.students || data.data || [])).map((s) => ({
          id: s.student_id || s.id,
          name: s.name || `${s.first_name || ""} ${s.last_name || ""}`.trim() || s.email,
          email: s.email,
        }));
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
      if (response.ok) {
        setAvailableStudents(parse(await response.json()));
      } else if (courseId) {
        const fb = await fetch(`${API_BASE_URL}/teacher/students/list`, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
        setAvailableStudents(fb.ok ? parse(await fb.json()) : []);
      } else setAvailableStudents([]);
    } catch { setAvailableStudents([]); }
  };

  const handleCreatePrivateChat = async () => {
    if (!selectedStudentId) { setError("Please select a student to start a chat"); return; }
    if (!selectedCourse?.id) { setError("Please select a course first"); return; }
    const existing = individualChats.find((chat) => {
      const chatStudentId = chat.student_id?.toString() || chat.student?.id?.toString();
      return chatStudentId === selectedStudentId.toString();
    });
    if (existing) { handleChatSelect(existing); setShowNewChat(false); setSelectedStudentId(""); return; }
    try {
      setCreatingChat(true); setError("");
      const token = getToken();
      if (!token) { setError("No access token found. Please login again."); setCreatingChat(false); return; }
      const response = await fetch(API_ENDPOINTS.doubtChat.createConversation, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: selectedStudentId.toString(), course_id: selectedCourse.id.toString() }),
      });
      if (response.ok) {
        const data = await response.json();
        const conversation = data.conversation || data || data.data;
        setShowNewChat(false); setSelectedStudentId("");
        try { await fetchCourseData(); } catch {}
        const studentName = availableStudents.find((s) => s.id?.toString() === selectedStudentId.toString())?.name || "Student";
        const newChat = {
          id: conversation.id || conversation.conversation_id || conversation.data?.id || conversation.conversation?.id,
          type: "individual",
          name: conversation.student?.name || studentName,
          lastMessage: "Chat started",
          lastMessageTime: new Date().toISOString(),
          unreadCount: 0,
          student_id: selectedStudentId,
          course_id: selectedCourse.id,
        };
        setIndividualChats((prev) => prev.find((c) => c.id === newChat.id) ? prev : [...prev, newChat]);
        handleChatSelect(newChat);
      } else {
        const responseText = await response.text().catch(() => "");
        let errorData;
        try { errorData = JSON.parse(responseText); } catch { errorData = { detail: responseText || `Server returned ${response.status}` }; }
        setError(safeError(errorData) || "Failed to create chat");
      }
    } catch (err) { setError(`Failed to create chat: ${err.message || "Network error."}`); }
    finally { setCreatingChat(false); }
  };

  const fetchCourseData = async () => {
    if (!selectedCourse) return;
    try {
      const token = getToken();
      if (!token) return;
      await delay(10);
      const r1 = await fetch(API_ENDPOINTS.courseCommunity(selectedCourse.id), {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (r1.ok) {
        const d = await r1.json();
        const posts = d.community?.posts || d.posts || [];
        setCoursePosts(posts.filter((p) => p.post_type === "question"));
        setCourseAnnouncements(posts.filter((p) => p.post_type === "announcement"));
      }
      if (selectedCourse?.id) {
        const courseId = selectedCourse.id.toString();
        const r2 = await fetch(API_ENDPOINTS.getThreads(courseId, { status: "open", sort_by: "recent" }), {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (r2.ok) {
          const d = await r2.json();
          setGroupChats((d.threads || []).map((t) => ({
            id: t.id, courseId, threadId: t.id, name: t.title, type: "group",
            participants: t.message_count || 0,
            lastMessage: t.latest_message?.content?.substring(0, 50) || "No messages yet",
            lastMessageTime: t.latest_message?.sent_at || t.updated_at || t.created_at,
            unreadCount: 0,
          })));
        } else setGroupChats([]);
      }
      await delay(10);
      const fetchConversations = async (retryCount = 0) => {
        try {
          const endpoint = retryCount > 0
            ? `${API_BASE_URL}/doubt-chat/conversations`
            : API_ENDPOINTS.doubtChat.getAllConversations();
          const r = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
          if (r.ok) {
            const d = await r.json();
            let conversations = d.conversations || d.data || d || [];
            const courseId = selectedCourse?.id?.toString();
            if (courseId) {
              const filtered = conversations.filter((c) => {
                const cid = c.course_id?.toString() || c.course?.id?.toString();
                return cid === courseId;
              });
              if (filtered.length > 0) conversations = filtered;
            }
            setIndividualChats(conversations.map((conv) => ({
              ...conv, type: "individual",
              name: conv.student?.name || conv.student_name || "Student",
              lastMessage: conv.latest_message?.message || conv.latest_message?.content || "No messages yet",
              lastMessageTime: conv.updated_at || conv.latest_message?.sent_at || conv.created_at,
              unreadCount: conv.unread_count || 0,
              student_id: conv.student_id || conv.student?.id,
            })));
          } else if (r.status >= 500 && retryCount === 0) {
            await delay(500);
            return fetchConversations(1);
          } else {
            const d = await r.json().catch(() => ({}));
            setError(safeError(d) || `Failed to load conversations (${r.status})`);
            setIndividualChats([]);
          }
        } catch (err) {
          setError(`Network error: ${err.message || "Failed to connect."}`);
          setIndividualChats([]);
        }
      };
      await fetchConversations();
    } catch {}
  };

  const handleChatSelect = async (chat) => {
    setSelectedChat(chat);
    setMessages([]);
    setPendingFiles([]);
    setView("chat-detail");

    if (chat.threadId || chat.type === "group") {
      try {
        const token = getToken();
        if (!token || !selectedCourse?.id) { setMessages([]); return; }
        const courseId = selectedCourse.id?.toString();
        const r = await fetch(API_ENDPOINTS.getThreadDetails(courseId, chat.threadId, { limit: 50 }), {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (r.ok) {
          const data = await r.json();
          setMessages((data.messages || []).map((m) => {
            const { fileUrl, fileName, isHomework } = extractFileFields(m);
            return {
              id: m.id,
              text: m.content || "",
              sender: m.sender?.name || "User",
              isMe: m.sender?.id === userId,
              time: m.created_at,
              status: "read",
              fileUrl, fileName,
              fileMime: m.file_type || m.mime_type || "",
              isHomework,
            };
          }));
        } else {
          const d = await r.json().catch(() => ({}));
          setError(safeError(d) || "Failed to load thread messages"); setMessages([]);
        }
      } catch { setError("Failed to load thread messages"); setMessages([]); }
      return;
    }

    if (chat.type === "individual" && chat.id) {
      try {
        const token = getToken();
        if (!token) { setError("No access token found."); setMessages([]); return; }
        await delay(10);
        const r = await fetch(API_ENDPOINTS.doubtChat.getConversationDetails(chat.id), {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (r.ok) {
          const data = await r.json();
          const msgs = data.messages || data.conversation?.messages || data.data?.messages || [];
          if (!Array.isArray(msgs)) { setMessages([]); return; }
          setMessages(msgs.map((m) => {
            const senderRole = m.sender?.role || m.sender_role || "";
            const senderId = m.sender?.id || m.sender_id || "";
            const isMe = senderRole === "teacher" || senderId === userId;
            const { fileUrl, fileName, isHomework } = extractFileFields(m);
            return {
              id: m.id,
              text: m.message || m.content || "",
              sender: m.sender?.name || m.sender_name || "User",
              isMe,
              time: m.created_at || new Date().toISOString(),
              status: "read",
              fileUrl, fileName,
              fileMime: m.file_type || "",
              isHomework,
            };
          }));
        } else {
          const d = await r.json().catch(() => ({}));
          setError(safeError(d) || "Failed to load messages"); setMessages([]);
        }
      } catch (err) { setError(`Failed to load messages: ${err.message || "Network error"}`); setMessages([]); }
    }
  };

  // ── Send for group/forum (supports files) ─────────────────────────────────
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
      const token = getToken();
      const fd = new FormData();
      if (msgText.trim()) fd.append("content", msgText.trim());
      filesSnapshot.forEach((f) => fd.append("files", f));
      await delay(10);
      const r = await fetch(API_ENDPOINTS.postMessage(selectedCourse.id.toString(), selectedChat.threadId), {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
      });
      if (r.ok) {
        setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, status: "sent" } : m)));
        fetchCourseData();
      } else {
        const d = await r.json().catch(() => ({}));
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setError(safeError(d) || "Failed to post message");
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError("Failed to post message");
    } finally { setSendingMessage(false); }
  };

  // ── Send for private chat (teacher→student, files allowed) ────────────────
  const handleSendPrivateMessage = async () => {
    const hasText = newMessage.trim();
    const hasFiles = pendingFiles.length > 0;
    if (!hasText && !hasFiles) return;
    if (!selectedChat?.id) return;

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
      const token = getToken();
      const fd = new FormData();
      fd.append("content", msgText.trim() || " ");
      fd.append("is_homework", "false"); // teachers never mark as homework
      if (filesSnapshot.length > 0) fd.append("file", filesSnapshot[0]);
      await delay(10);
      const r = await fetch(API_ENDPOINTS.doubtChat.sendMessage(selectedChat.id), {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
      });
      if (r.ok) {
        const data = await r.json();
        const serverId = data.message?.id || data.message_id;
        setMessages((prev) =>
          prev.map((m) => m.id === tempId ? { ...m, id: serverId || tempId, status: "sent" } : m)
        );
        fetchCourseData().catch(() => {});
      } else {
        const d = await r.json().catch(() => ({}));
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setError(safeError(d) || "Failed to send message");
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError("Failed to send message");
    } finally { setSendingMessage(false); }
  };

  const handleSendMessage = () => {
    if (isGroupChat) handleSendGroupMessage();
    else handleSendPrivateMessage();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setPendingFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  const handleCreateThread = async () => {
    if (!threadForm.title.trim() || !threadForm.courseId) { setError("Thread title and course are required"); return; }
    try {
      const token = getToken();
      const fd = new FormData();
      fd.append("title", threadForm.title);
      await delay(10);
      const r = await fetch(API_ENDPOINTS.createThread(threadForm.courseId), {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
      });
      if (r.ok) {
        setShowNewThread(false); setThreadForm({ courseId: "", title: "" }); await fetchCourseData();
      } else {
        const d = await r.json().catch(() => ({}));
        setError(safeError(d) || "Failed to create thread");
      }
    } catch { setError("Failed to create thread"); }
  };

  const handleCreatePost = async () => {
    if (!postForm.title.trim() || !postForm.content.trim() || !selectedCourse) return;
    try {
      const token = getToken();
      const url = new URL(API_ENDPOINTS.createCoursePost(selectedCourse.id));
      url.searchParams.append("title", postForm.title);
      url.searchParams.append("content", postForm.content);
      url.searchParams.append("post_type", postForm.postType);
      await delay(10);
      const r = await fetch(url.toString(), {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (r.ok) {
        setShowNewPost(false); setPostForm({ title: "", content: "", postType: "question" }); await fetchCourseData();
      } else {
        const d = await r.json().catch(() => ({}));
        setError(safeError(d) || "Failed to create post");
      }
    } catch { setError("Failed to create post"); }
  };

  const handleLikePost = async (postId) => {
    if (!selectedCourse) return;
    try {
      const token = getToken();
      await delay(10);
      await fetch(API_ENDPOINTS.likePost(selectedCourse.id, postId), {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      await fetchCourseData();
    } catch {}
  };

  const handleAddComment = async (postId) => {
    if (!newComment.trim() || !selectedCourse) return;
    try {
      const token = getToken();
      await delay(10);
      const r = await fetch(API_ENDPOINTS.addComment(selectedCourse.id, postId), {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });
      if (r.ok) { setNewComment(""); await fetchCourseData(); }
    } catch { setError("Failed to add comment"); }
  };

  const formatTime = (ds) => {
    const date = new Date(ds); const diff = Math.floor((Date.now() - date) / 1000);
    if (diff < 60) return "now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    if (diff < 604800) return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][date.getDay()];
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatDate = (ds) => {
    const date = new Date(ds); const diff = Math.floor((Date.now() - date) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (loading) {
    return (
      <div className="flex h-[45rem] items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
      </div>
    );
  }
  if (enrolledCourses.length === 0) {
    return (
      <div className="h-[45rem] bg-gradient-to-br from-emerald-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Courses Available</h2>
            <p className="text-gray-500">You don't have any courses assigned yet.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Community List View ───────────────────────────────────────────────────
  if (view === "community") {
    const allChats = [...groupChats, ...individualChats];
    return (
      <div className="h-[calc(101vh-8rem)] flex flex-col overflow-hidden">
        <div className="max-w-6xl mx-auto w-full h-full flex flex-col">
          <div className="rounded-2xl shadow-xl overflow-hidden flex flex-col h-full">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 text-white p-4 sm:p-6 flex-shrink-0">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-4 flex-1 w-full sm:w-auto">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold mb-2">Community Hub</h1>
                    <div className="flex items-center gap-2">
                      <Select
                        value={selectedCourse?.id?.toString() || ""}
                        onValueChange={(value) => {
                          const course = enrolledCourses.find((c) => c.id.toString() === value);
                          if (course) { setSelectedCourse(course); setActiveTab("posts"); setSearchQuery(""); }
                        }}
                      >
                        <SelectTrigger className="w-full sm:w-[300px] bg-white/10 border-white/20 text-white hover:bg-white/20">
                          <SelectValue placeholder="Select a course">
                            {selectedCourse ? selectedCourse.title : "Select Course"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          {enrolledCourses.map((c) => (
                            <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => {
                    const course = selectedCourse || enrolledCourses[0];
                    setThreadForm({ courseId: course?.id?.toString() || "", title: course ? `${course.title} - Discussion` : "" });
                    setShowNewThread(true);
                  }} className="text-white hover:bg-white/20 border border-white/20 text-xs">
                    <Plus className="w-4 h-4 mr-1" />Create Forum
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setPostForm({ title: "", content: "", postType: "question" }); setShowNewPost(true); }}
                    className="text-white hover:bg-white/20 border border-white/20 text-xs">
                    <Plus className="w-4 h-4 mr-1" />New Post
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setPostForm({ title: "", content: "", postType: "announcement" }); setShowNewPost(true); }}
                    className="text-white hover:bg-white/20 border border-white/20 text-xs">
                    <Megaphone className="w-4 h-4 mr-1" />Announce
                  </Button>
                </div>
              </div>
            </div>

            {selectedCourse && (
              <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSearchQuery(""); }}
                className="w-full flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="border-b px-4 sm:px-6 flex-shrink-0">
                  <TabsList className="bg-transparent h-auto p-0 w-full justify-start gap-1">
                    <TabsTrigger value="posts" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-t-lg px-4 py-3 font-semibold data-[state=active]:text-emerald-600">
                      <MessageCircle className="w-4 h-4 mr-2" />Posts
                      {coursePosts.length > 0 && <Badge className="ml-2 bg-emerald-500 text-white text-xs">{coursePosts.length}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="announcements" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-t-lg px-4 py-3 font-semibold data-[state=active]:text-red-600">
                      <Megaphone className="w-4 h-4 mr-2" />Announcements
                      {courseAnnouncements.length > 0 && <Badge className="ml-2 bg-red-500 text-white text-xs">{courseAnnouncements.length}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="chats" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-t-lg px-4 py-3 font-semibold data-[state=active]:text-blue-600">
                      <Users className="w-4 h-4 mr-2" />Chats
                      {allChats.reduce((s, c) => s + (c.unreadCount || 0), 0) > 0 && (
                        <Badge className="ml-2 bg-blue-500 text-white text-xs">
                          {allChats.reduce((s, c) => s + (c.unreadCount || 0), 0)}
                        </Badge>
                      )}
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Posts Tab */}
                <TabsContent value="posts" className="m-0 p-4 sm:p-6 flex-1 overflow-y-auto min-h-0">
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input placeholder="Search posts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-gray-50 border-gray-200" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {coursePosts.filter((p) =>
                      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      p.content?.toLowerCase().includes(searchQuery.toLowerCase())
                    ).length === 0 ? (
                      <div className="text-center py-12">
                        <MessageCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No posts yet</p>
                        <Button onClick={() => setShowNewPost(true)} className="bg-gradient-to-r from-emerald-500 to-blue-600">
                          <Plus className="w-4 h-4 mr-2" />Create First Post
                        </Button>
                      </div>
                    ) : coursePosts.filter((p) =>
                      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      p.content?.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map((post) => (
                      <Card key={post.id} className="border-gray-200 hover:shadow-md transition-shadow">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-4 mb-3">
                            <Avatar className="w-10 h-10 flex-shrink-0">
                              <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-blue-500 text-white">
                                {post.author?.name?.charAt(0) || post.user?.name?.charAt(0) || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">{post.author?.name || post.user?.name || "Anonymous"}</h3>
                                <span className="text-xs text-gray-500">· {formatDate(post.created_at)}</span>
                              </div>
                              <h4 className="font-bold text-lg text-gray-900 mb-2">{post.title}</h4>
                              <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 pt-3 border-t">
                            <Button variant="ghost" size="sm" onClick={() => handleLikePost(post.id)} className="text-gray-600 hover:text-emerald-600">
                              <Heart className={`w-4 h-4 mr-2 ${post.is_liked ? "fill-red-500 text-red-500" : ""}`} />{post.likes_count || 0}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedPost(post)} className="text-gray-600 hover:text-blue-600">
                              <MessageCircle className="w-4 h-4 mr-2" />{post.comments_count || 0} Comments
                            </Button>
                            <Button variant="ghost" size="sm" className="text-gray-600 ml-auto">
                              <Share2 className="w-4 h-4 mr-2" />Share
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                {/* Announcements Tab */}
                <TabsContent value="announcements" className="m-0 p-4 sm:p-6 flex-1 overflow-y-auto min-h-0">
                  <div className="space-y-4">
                    {courseAnnouncements.length === 0 ? (
                      <div className="text-center py-12">
                        <Megaphone className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-lg">No announcements yet</p>
                      </div>
                    ) : courseAnnouncements.map((a) => (
                      <Card key={a.id} className="border-l-4 border-l-red-500 bg-red-50/50">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="bg-red-500 rounded-full p-2 flex-shrink-0">
                              <Megaphone className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className="bg-red-500 text-white">Announcement</Badge>
                                <span className="text-xs text-gray-500">· {formatDate(a.created_at)}</span>
                              </div>
                              <h3 className="font-bold text-xl text-gray-900 mb-2">{a.title}</h3>
                              <p className="text-gray-700 whitespace-pre-wrap">{a.content}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                {/* Chats Tab */}
                <TabsContent value="chats" className="m-0 p-4 sm:p-6 flex-1 overflow-y-auto min-h-0">
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input placeholder="Search chats..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-gray-50 border-gray-200" />
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" />Discussion Forums
                      <Badge className="bg-blue-100 text-blue-600 text-[10px] px-1.5 font-medium">Files supported</Badge>
                    </h3>
                    <div className="space-y-2">
                      {groupChats.length === 0 ? (
                        <Card className="border-gray-200">
                          <CardContent className="p-6 text-center">
                            <MessageCircle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-500 font-semibold mb-2">No discussion forums available</p>
                            <p className="text-sm text-gray-400 mb-4">Create a discussion thread for students to ask questions.</p>
                            <Button onClick={() => {
                              const course = selectedCourse || enrolledCourses[0];
                              setThreadForm({ courseId: course?.id?.toString() || "", title: course ? `${course.title} - Discussion` : "" });
                              setShowNewThread(true);
                            }} className="bg-gradient-to-r from-emerald-500 to-blue-600">
                              <Plus className="w-4 h-4 mr-2" />Create Discussion Thread
                            </Button>
                          </CardContent>
                        </Card>
                      ) : groupChats.filter((c) => c.name?.toLowerCase().includes(searchQuery.toLowerCase())).map((chat) => (
                        <Card key={chat.id} onClick={() => handleChatSelect(chat)} className="cursor-pointer hover:shadow-md transition-all border-l-4 border-l-blue-500 bg-blue-50/30">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <Avatar className="w-12 h-12 flex-shrink-0 ring-2 ring-blue-100">
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white">
                                  <Users className="w-6 h-6" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-semibold text-gray-900 truncate">{chat.name}</h3>
                                    <Badge className="bg-blue-500 text-white text-xs">Thread</Badge>
                                  </div>
                                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{formatTime(chat.lastMessageTime)}</span>
                                </div>
                                <p className="text-sm text-gray-600 truncate">{chat.participants} messages · {chat.lastMessage}</p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <User className="w-4 h-4" />Private Chats
                        {individualChats.length > 0 && <Badge className="bg-emerald-500 text-white text-xs ml-1">{individualChats.length}</Badge>}
                        <Badge className="bg-emerald-100 text-emerald-600 text-[10px] px-1.5 font-medium">Files supported</Badge>
                      </h3>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => selectedCourse && fetchCourseData()} className="h-8 text-xs text-gray-600 hover:bg-gray-100">
                          <RefreshCw className="w-3 h-3 mr-1" />Refresh
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setShowNewChat(true)} className="h-8 text-xs border-emerald-200 text-emerald-600 hover:bg-emerald-50">
                          <Plus className="w-3 h-3 mr-1" />New Chat
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {individualChats.length === 0 ? (
                        <Card className="border-gray-200">
                          <CardContent className="p-6 text-center">
                            <User className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm font-semibold text-gray-700 mb-1">No private chats yet</p>
                            <p className="text-xs text-gray-500 mb-4">Start a conversation with a student</p>
                            {selectedCourse && (
                              <Button variant="outline" size="sm" onClick={() => setShowNewChat(true)} className="border-emerald-200 text-emerald-600 hover:bg-emerald-50">
                                <Plus className="w-4 h-4 mr-2" />Start New Chat
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      ) : individualChats.filter((c) => c.name?.toLowerCase().includes(searchQuery.toLowerCase())).map((chat) => (
                        <Card key={chat.id} onClick={() => handleChatSelect(chat)} className="cursor-pointer hover:shadow-md transition-all border-gray-200 hover:border-emerald-300">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <Avatar className="w-12 h-12 flex-shrink-0 ring-2 ring-emerald-100">
                                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white">
                                  {chat.name?.charAt(0) || "S"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <h3 className="font-semibold text-gray-900 truncate">{chat.name}</h3>
                                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{formatTime(chat.lastMessageTime)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <p className="text-sm text-gray-600 truncate flex-1">{chat.lastMessage}</p>
                                  {chat.unreadCount > 0 && <Badge className="bg-emerald-500 text-white rounded-full px-2 text-xs flex-shrink-0">{chat.unreadCount}</Badge>}
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>

        {/* Dialogs */}
        <Dialog open={showNewThread} onOpenChange={setShowNewThread}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">Create Discussion Thread</DialogTitle>
              <DialogDescription>Create a new discussion thread for students</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label className="text-sm font-semibold">Select Course</Label>
                <Select value={threadForm.courseId} onValueChange={(value) => {
                  const course = enrolledCourses.find((c) => c.id.toString() === value);
                  setThreadForm({ courseId: value, title: course ? `${course.title} - Discussion` : "" });
                }}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select a course" /></SelectTrigger>
                  <SelectContent>{enrolledCourses.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold">Thread Title</Label>
                <Input className="mt-1" placeholder="Thread title"
                  value={threadForm.title} onChange={(e) => setThreadForm({ ...threadForm, title: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowNewThread(false); setThreadForm({ courseId: "", title: "" }); }}>Cancel</Button>
              <Button onClick={handleCreateThread} disabled={!threadForm.title.trim() || !threadForm.courseId}
                className="bg-gradient-to-r from-emerald-500 to-blue-600">
                <Plus className="w-4 h-4 mr-2" />Create Thread
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showNewPost} onOpenChange={setShowNewPost}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">{postForm.postType === "announcement" ? "Create Announcement" : "Create New Post"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label className="text-sm font-semibold">Type</Label>
                <Select value={postForm.postType} onValueChange={(v) => setPostForm({ ...postForm, postType: v })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="question">Post / Question</SelectItem>
                    <SelectItem value="announcement">Announcement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold">Title</Label>
                <Input className="mt-1" placeholder="Enter title..." value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} />
              </div>
              <div>
                <Label className="text-sm font-semibold">Content</Label>
                <Textarea className="mt-1 resize-none" rows={8} placeholder="Write your message..."
                  value={postForm.content} onChange={(e) => setPostForm({ ...postForm, content: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowNewPost(false); setPostForm({ title: "", content: "", postType: "question" }); }}>Cancel</Button>
              <Button onClick={handleCreatePost}
                className={postForm.postType === "announcement"
                  ? "bg-gradient-to-r from-red-500 to-orange-600"
                  : "bg-gradient-to-r from-emerald-500 to-blue-600"}>
                {postForm.postType === "announcement" ? <><Megaphone className="w-4 h-4 mr-2" />Post Announcement</> : <><Plus className="w-4 h-4 mr-2" />Post</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showNewChat} onOpenChange={setShowNewChat}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">Start New Private Chat</DialogTitle>
              <DialogDescription>{selectedCourse ? `Select a student from ${selectedCourse.title}` : "Please select a course first"}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {!selectedCourse ? (
                <div className="p-6 text-center">
                  <AlertCircle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">Please select a course from the dropdown above first.</p>
                </div>
              ) : (
                <div>
                  <Label className="text-sm font-semibold">Select Student from {selectedCourse.title}</Label>
                  <Select value={selectedStudentId?.toString() || ""} onValueChange={setSelectedStudentId}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Choose a student to chat with">
                        {selectedStudentId ? availableStudents.find((s) => s.id?.toString() === selectedStudentId?.toString())?.name : "Select Student"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      {availableStudents.length === 0 ? (
                        <div className="px-2 py-6 text-center">
                          <Loader2 className="w-6 h-6 mx-auto mb-2 animate-spin text-gray-400" />
                          <p className="text-sm text-gray-500">Loading students…</p>
                        </div>
                      ) : availableStudents.map((s) => (
                        <SelectItem key={s.id} value={s.id?.toString()}>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xs font-semibold">
                              {s.name?.charAt(0) || "S"}
                            </div>
                            <div>
                              <p className="font-medium">{s.name}</p>
                              {s.email && <p className="text-xs text-gray-500">{s.email}</p>}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setShowNewChat(false); setSelectedStudentId(""); }}>Cancel</Button>
              <Button onClick={handleCreatePrivateChat} disabled={!selectedStudentId || !selectedCourse || creatingChat}
                className="bg-gradient-to-r from-emerald-500 to-blue-600">
                {creatingChat ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating…</> : <><MessageCircle className="w-4 h-4 mr-2" />Start Chat</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={selectedPost !== null} onOpenChange={(o) => !o && setSelectedPost(null)}>
          <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
            {selectedPost && (
              <>
                <DialogHeader>
                  <div className="flex items-start gap-4">
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-blue-500 text-white">
                        {selectedPost.author?.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <DialogTitle className="text-xl mb-1">{selectedPost.author?.name || "Anonymous"}</DialogTitle>
                      <DialogDescription>{formatDate(selectedPost.created_at)}</DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                <div className="py-4">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{selectedPost.title}</h3>
                  <p className="text-gray-700 whitespace-pre-wrap mb-4">{selectedPost.content}</p>
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Comments</h4>
                    <div className="space-y-3 mb-4">
                      {!(selectedPost.comments?.length) ? (
                        <p className="text-gray-500 text-sm">No comments yet.</p>
                      ) : selectedPost.comments.map((comment) => (
                        <div key={comment.id} className="flex gap-3">
                          <Avatar className="w-8 h-8 flex-shrink-0">
                            <AvatarFallback className="bg-gray-200 text-gray-700 text-xs">{comment.author?.name?.charAt(0) || "U"}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="bg-gray-50 rounded-lg p-3">
                              <p className="text-sm font-semibold text-gray-900 mb-1">{comment.author?.name || "Anonymous"}</p>
                              <p className="text-sm text-gray-700">{comment.content}</p>
                              <p className="text-xs text-gray-500 mt-1">{formatDate(comment.created_at)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)}
                        onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAddComment(selectedPost.id); } }}
                        className="flex-1" />
                      <Button onClick={() => handleAddComment(selectedPost.id)} disabled={!newComment.trim()} className="bg-gradient-to-r from-emerald-500 to-blue-600">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {error && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50">
            <AlertCircle className="w-5 h-5" />
            <span>{safeError(error)}</span>
            <Button variant="ghost" size="icon" onClick={() => setError("")} className="text-white hover:bg-red-600"><X className="w-4 h-4" /></Button>
          </div>
        )}
      </div>
    );
  }

  // ─── Chat Detail View ─────────────────────────────────────────────────────
  if (view === "chat-detail" && selectedChat) {
    return (
      <>
        {/* Hidden file inputs */}
        <input ref={forumFileInputRef} type="file" multiple accept={FORUM_FILE_ACCEPT}
          className="hidden" onChange={handleFileChange} />
        <input ref={privateFileInputRef} type="file" accept={PRIVATE_FILE_ACCEPT}
          className="hidden" onChange={handleFileChange} />

        <div className="h-[calc(106vh-8rem)] -m-6 flex flex-col overflow-hidden bg-gray-50 rounded-xl border border-gray-200 shadow-lg">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 text-white rounded-t-xl shadow-md flex-shrink-0">
            <div className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => { setView("community"); setPendingFiles([]); }}
                  className="text-white hover:bg-white/20 rounded-lg h-9 w-9">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <Avatar className="w-10 h-10 flex-shrink-0 ring-2 ring-white/30 rounded-full">
                  <AvatarFallback className={`${isGroupChat ? "bg-gradient-to-br from-blue-400 to-indigo-400" : "bg-gradient-to-br from-emerald-400 to-teal-400"} text-white rounded-full`}>
                    {isGroupChat ? <Users className="w-5 h-5" /> : selectedChat.name?.charAt(0) || "S"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold truncate text-base">{selectedChat.name}</h2>
                  <p className="text-xs opacity-90 truncate flex items-center gap-1">
                    {isGroupChat
                      ? <><span className="w-1.5 h-1.5 rounded-full bg-blue-300 inline-block" /> Discussion Forum · Files supported</>
                      : <><span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" /> Private Chat · Files supported</>
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 min-h-0 bg-gray-50">
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600 font-medium">
                    {isGroupChat ? "No messages yet. Start the discussion!" : "No messages yet. Start the conversation!"}
                  </p>
                  {isGroupChat && (
                    <p className="text-gray-400 text-xs mt-2">You can share text, images, PDFs and other files here.</p>
                  )}
                </div>
              ) : messages.map((message) => (
                <div key={message.id} className={`flex ${message.isMe ? "justify-end" : "justify-start"}`}>
                  {!message.isMe && (
                    <Avatar className="w-8 h-8 mr-2 flex-shrink-0 self-end mb-1">
                      <AvatarFallback className={`${isGroupChat ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"} text-xs font-medium`}>
                        {message.sender?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`max-w-[75%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 shadow-sm ${
                    message.isMe
                      ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-br-md"
                      : "bg-white text-gray-900 rounded-bl-md border border-gray-200"
                  }`}>
                    {!message.isMe && isGroupChat && (
                      <p className="text-xs font-semibold mb-1.5 text-blue-600">{message.sender}</p>
                    )}

                    {/* File attachment */}
                    {message.fileUrl && (
                      <FileAttachmentCard
                        fileUrl={message.fileUrl}
                        fileName={message.fileName}
                        mime={message.fileMime}
                        isHomework={message.isHomework}
                        isMe={message.isMe}
                      />
                    )}

                    {/* Text */}
                    {message.text && message.text.trim() && (
                      <p className={`text-sm break-words leading-relaxed ${message.isMe ? "text-white" : "text-gray-900"} ${message.fileUrl ? "mt-2" : ""}`}>
                        {message.text}
                      </p>
                    )}

                    <div className={`flex items-center justify-end gap-1.5 mt-2 ${message.isMe ? "text-white/70" : "text-gray-500"}`}>
                      <span className="text-xs">
                        {new Date(message.time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}
                      </span>
                      {message.isMe && (
                        message.status === "sending"
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <CheckCheck className={`w-3.5 h-3.5 ${message.status === "read" ? "text-white/90" : "text-white/60"}`} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* ── Input Area ─────────────────────────────────────────────── */}
          <div className={`border-t flex-shrink-0 rounded-b-xl transition-colors ${
            isGroupChat ? "bg-blue-50/50 border-blue-100" : "bg-white border-gray-200"
          }`}>
            <FilePreviewStrip
              files={pendingFiles}
              onRemove={(i) => setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))}
              accent={isGroupChat ? "blue" : "emerald"}
            />

            {/* Forum file hint */}
            {isGroupChat && pendingFiles.length === 0 && (
              <div className="px-4 pt-2 flex items-center gap-1.5">
                <Paperclip className="w-3 h-3 text-blue-400" />
                <p className="text-[11px] text-blue-400">Attach images, PDFs, docs and more</p>
              </div>
            )}

            {/* Private chat file hint */}
            {isPrivateChat && pendingFiles.length === 0 && (
              <div className="px-4 pt-2 flex items-center gap-1.5">
                <Paperclip className="w-3 h-3 text-emerald-400" />
                <p className="text-[11px] text-emerald-400">Share PDF, DOCX, images (max {MAX_FILE_MB}MB)</p>
              </div>
            )}

            <div className="px-4 py-2.5 flex items-end gap-2">
              {/* Attach button */}
              <button
                onClick={() => {
                  if (isGroupChat) forumFileInputRef.current?.click();
                  else privateFileInputRef.current?.click();
                }}
                title="Attach file"
                className={`h-9 w-9 rounded-full flex items-center justify-center transition flex-shrink-0 self-end mb-0.5 ${
                  isGroupChat
                    ? "text-blue-500 hover:bg-blue-100 hover:text-blue-600"
                    : "text-gray-400 hover:bg-gray-100 hover:text-emerald-600"
                }`}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Text input */}
              <div className="flex-1">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  placeholder={isGroupChat ? "Type a message or attach files…" : "Type a message…"}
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
                    isGroupChat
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
                  isGroupChat
                    ? "bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    : "bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                }`}
              >
                {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50">
            <AlertCircle className="w-5 h-5" />
            <span>{safeError(error)}</span>
            <Button variant="ghost" size="icon" onClick={() => setError("")} className="text-white hover:bg-red-600"><X className="w-4 h-4" /></Button>
          </div>
        )}
      </>
    );
  }

  return null;
}