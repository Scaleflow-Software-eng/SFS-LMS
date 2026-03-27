"use client";

import {
  ArrowLeft,
  User,
  BookOpen,
  CreditCard,
  Award,
  FileText,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  Trash2,
  Shield,
  MapPin,
  Clock,
  GraduationCap,
  Languages,
  Target,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  CalendarDays,
  Hash,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

// ─── Constants ────────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;

// ─── Types ────────────────────────────────────────────────────────────────────

type UserRecord = {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  mobile_no?: string;
  role?: string;
  country?: string;
  timezone?: string;
  languages_interested?: string[];
  learning_goals?: string[];
  languages_mastered?: string[] | null;
  teaching_experience?: number | null;
  created_at?: string;
  [key: string]: unknown;
};

type Enrollment = {
  id: string;
  enrollment_id?: string;
  student_id?: string;
  user_id?: string;
  course_id?: string;
  payment_status?: string;
  currency_symbol?: string;
  price_paid?: number | null;
  enrolled_at?: string;
  created_at?: string;
  expires_at?: string | null;
  status?: string;
  course?: { id: string; title?: string; name?: string };
  profiles?: { first_name?: string; last_name?: string; email?: string };
};

type CertificateRecord = {
  id?: string;
  enrollment_id: string;
  certificate_number?: string;
  issue_date?: string;
  student_id?: string;
  course_id?: string;
  student_name?: string;
};

type Course = {
  id: string;
  title?: string;
  name?: string;
  teacher?: { id?: string; teacher_id?: string; user_id?: string; [key: string]: unknown };
  instructor?: { id?: string; instructor_id?: string; user_id?: string; [key: string]: unknown };
  teacher_id?: string;
  instructor_id?: string;
  created_by?: string;
  [key: string]: unknown;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getCourseTeacherId(c: Course): string | null {
  if (!c) return null;
  if (typeof c.teacher_id === "string" && c.teacher_id) return c.teacher_id;
  if (typeof c.instructor_id === "string" && c.instructor_id) return c.instructor_id;
  if (typeof c.created_by === "string" && c.created_by) return c.created_by;
  const t = c.teacher;
  if (t && typeof t === "object") {
    const id = (t as any).id ?? (t as any).teacher_id ?? (t as any).user_id ?? (t as any).instructor_id;
    if (id != null) return String(id);
  }
  const i = c.instructor;
  if (i && typeof i === "object") {
    const id = (i as any).id ?? (i as any).instructor_id ?? (i as any).user_id ?? (i as any).teacher_id;
    if (id != null) return String(id);
  }
  return null;
}

function getHeaders(): HeadersInit {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
      : null;
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function formatDate(s: string | null | undefined): string {
  if (!s) return "—";
  try {
    return new Date(s).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return s;
  }
}

function getEnrollmentId(enr: Enrollment): string {
  return String(enr.id ?? enr.enrollment_id ?? "");
}

function extractEnrollmentUserId(enr: Enrollment): string | null {
  if (!enr) return null;
  const u = (enr as any).user;
  if (typeof u === "string") return u;
  if (u && (u.id ?? u._id ?? u.uuid)) return String(u.id ?? u._id ?? u.uuid);
  const uid = (enr as any).user_id ?? (enr as any).student_id ?? (enr as any).profiles?.id;
  return uid != null ? String(uid) : null;
}

// ─── Role config with rich color palettes ─────────────────────────────────────

const ROLE_CONFIG: Record<string, {
  label: string;
  gradient: string;
  avatarGradient: string;
  badge: string;
  dot: string;
  accentBar: string;
  cardBg: string;
  iconColor: string;
  lightBg: string;
}> = {
  student: {
    label: "Student",
    gradient: "from-blue-600 via-blue-500 to-cyan-400",
    avatarGradient: "from-blue-500 to-cyan-400",
    badge: "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50",
    dot: "bg-blue-500",
    accentBar: "from-blue-600 via-blue-400 to-cyan-400",
    cardBg: "from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/10",
    iconColor: "text-blue-600 dark:text-blue-400",
    lightBg: "bg-blue-50 dark:bg-blue-950/30",
  },
  teacher: {
    label: "Teacher",
    gradient: "from-violet-600 via-purple-500 to-pink-400",
    avatarGradient: "from-violet-500 to-pink-400",
    badge: "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/50",
    dot: "bg-violet-500",
    accentBar: "from-violet-600 via-purple-500 to-pink-400",
    cardBg: "from-violet-50 to-pink-50 dark:from-violet-950/20 dark:to-pink-950/10",
    iconColor: "text-violet-600 dark:text-violet-400",
    lightBg: "bg-violet-50 dark:bg-violet-950/30",
  },
  admin: {
    label: "Admin",
    gradient: "from-amber-500 via-orange-500 to-red-400",
    avatarGradient: "from-amber-500 to-orange-400",
    badge: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50",
    dot: "bg-amber-500",
    accentBar: "from-amber-500 via-orange-500 to-red-400",
    cardBg: "from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/10",
    iconColor: "text-amber-600 dark:text-amber-400",
    lightBg: "bg-amber-50 dark:bg-amber-950/30",
  },
  super_admin: {
    label: "Super Admin",
    gradient: "from-rose-600 via-pink-500 to-fuchsia-500",
    avatarGradient: "from-rose-500 to-fuchsia-500",
    badge: "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50",
    dot: "bg-rose-500",
    accentBar: "from-rose-600 via-pink-500 to-fuchsia-500",
    cardBg: "from-rose-50 to-fuchsia-50 dark:from-rose-950/20 dark:to-fuchsia-950/10",
    iconColor: "text-rose-600 dark:text-rose-400",
    lightBg: "bg-rose-50 dark:bg-rose-950/30",
  },
};

const DEFAULT_ROLE_CFG = {
  label: "Unknown",
  gradient: "from-slate-500 to-slate-400",
  avatarGradient: "from-slate-500 to-slate-400",
  badge: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
  dot: "bg-slate-400",
  accentBar: "from-slate-500 to-slate-400",
  cardBg: "from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800",
  iconColor: "text-slate-500",
  lightBg: "bg-slate-100 dark:bg-slate-800",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const RoleBadge = ({ role }: { role: string }) => {
  const cfg = ROLE_CONFIG[role] ?? DEFAULT_ROLE_CFG;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${cfg.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

function InfoRow({ icon: Icon, label, value, iconClass }: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  iconClass?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconClass ?? "bg-slate-100 dark:bg-slate-800"}`}>
        <Icon className="h-3.5 w-3.5 text-current" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function TagPill({ children, color }: { children: string; color: "blue" | "amber" | "emerald" | "violet" }) {
  const colorMap = {
    blue:    "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50",
    amber:   "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50",
    emerald: "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50",
    violet:  "bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800/50",
  };
  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${colorMap[color]}`}>
      {children}
    </span>
  );
}

function StatusBadge({ value, expired }: { value: string; expired?: boolean }) {
  if (expired) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
        <XCircle className="h-3 w-3" /> Expired
      </span>
    );
  }
  const isPositive = ["paid", "completed", "active", "success"].includes(value?.toLowerCase() ?? "");
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
      isPositive
        ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50"
        : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50"
    }`}>
      {isPositive ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {value}
    </span>
  );
}

function EmptyState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 text-muted-foreground">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <Icon className="h-6 w-6 opacity-40" />
      </div>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center py-12 gap-2.5 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>Loading…</span>
    </div>
  );
}

// Stat card with gradient accent
function StatCard({
  label,
  value,
  gradient,
  icon: Icon,
}: {
  label: string;
  value: number;
  gradient: string;
  icon: React.ElementType;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-white dark:bg-slate-900 p-4 shadow-sm">
      <div className={`absolute inset-0 opacity-[0.07] bg-gradient-to-br ${gradient}`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground">{label}</p>
          <p className="text-3xl font-black mt-1 tabular-nums">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm`}>
          <Icon className="h-4.5 w-4.5 text-white" style={{ width: 18, height: 18 }} />
        </div>
      </div>
    </div>
  );
}

function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  loading,
  displayName,
  email,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  displayName: string;
  email?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-md mx-4 bg-background border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-500 to-orange-400" />
        <div className="p-6 space-y-4 bg-white dark:bg-gray-900">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950/40 shrink-0">
              <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Delete this user?</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                You're about to permanently delete{" "}
                <strong className="text-foreground">{displayName}</strong>
                {email ? ` (${email})` : ""}. All enrollments, certificates, and payment records will be removed.{" "}
                <strong className="text-rose-600 dark:text-rose-400">This cannot be undone.</strong>
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-1">
            <Button variant="outline" size="sm" onClick={onClose} disabled={loading} className="rounded-xl">
              Cancel
            </Button>
            <Button
              size="sm"
              className="gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 text-white border-0 shadow-sm"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Yes, delete permanently
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function UserRecordPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.userId as string;

  const [user, setUser] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [changingRole, setChangingRole] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [teacherCoursesLoading, setTeacherCoursesLoading] = useState(false);
  const [generatingCertId, setGeneratingCertId] = useState<string | null>(null);

  // ── Data fetchers ────────────────────────────────────────────────────────────

  const fetchUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/admin/users`, { headers: getHeaders() });
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      const list: UserRecord[] = Array.isArray(data) ? data : data.users ?? data.data ?? [];
      const found = list.find((u) => String(u.id) === String(userId));
      if (found) setUser(found);
      else setError("User not found");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load user");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const fetchEnrollments = useCallback(async () => {
    if (!userId) return;
    setEnrollmentsLoading(true);
    try {
      let list: Enrollment[] = [];
      const headers = getHeaders();
      try {
        const res = await fetch(`${API_BASE}/admin/enrollments`, { headers });
        if (res.ok) {
          const data = await res.json();
          list = Array.isArray(data) ? data : data.enrollments ?? data.data ?? [];
        }
      } catch { }

      if (list.length === 0) {
        const coursesRes = await fetch(`${API_BASE}/courses`, { headers });
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          const courses: Course[] = Array.isArray(coursesData) ? coursesData : coursesData.courses ?? coursesData.data ?? [];
          const all: Enrollment[] = [];
          for (const course of courses) {
            if (!course?.id) continue;
            try {
              const r = await fetch(`${API_BASE}/teacher/course/${course.id}/enrollments`, { headers });
              if (r.ok) {
                const d = await r.json();
                const ces: Enrollment[] = Array.isArray(d) ? d : d.enrollments ?? d.data ?? [];
                all.push(...ces.map((e) => ({
                  ...e,
                  course_id: e.course_id ?? course.id,
                  course: e.course ?? { id: course.id, title: course.title, name: course.name ?? course.title },
                })));
              }
            } catch { }
          }
          list = all;
        }
      }

      setEnrollments(list.filter((e) => {
        const uid = extractEnrollmentUserId(e);
        return uid != null && String(uid) === String(userId);
      }));
    } catch {
      setEnrollments([]);
    } finally {
      setEnrollmentsLoading(false);
    }
  }, [userId]);

  const fetchCertificates = useCallback(async () => {
    if (!userId) return;
    setCertificatesLoading(true);
    try {
      const res = await fetch(`${API_BASE}/all`, { headers: getHeaders() });
      if (!res.ok) { setCertificates([]); return; }
      const data = await res.json();
      const list: CertificateRecord[] = data?.certificates ?? (Array.isArray(data) ? data : []);
      setCertificates(list.filter((c) => String(c.student_id) === String(userId)));
    } catch {
      setCertificates([]);
    } finally {
      setCertificatesLoading(false);
    }
  }, [userId]);

  const fetchTeacherCourses = useCallback(async () => {
    if (!userId || user?.role !== "teacher") return;
    setTeacherCoursesLoading(true);
    const headers = getHeaders();
    try {
      let list: Course[] = [];
      for (const param of ["created_by", "teacher_id"]) {
        if (list.length > 0) break;
        try {
          const res = await fetch(`${API_BASE}/courses?${param}=${encodeURIComponent(userId)}`, { headers });
          if (res.ok) {
            const data = await res.json();
            const raw: Course[] = Array.isArray(data) ? data : data.courses ?? data.data ?? [];
            if (raw.length > 0) list = raw;
          }
        } catch { }
      }
      if (list.length === 0) {
        const res = await fetch(`${API_BASE}/courses`, { headers });
        if (res.ok) {
          const data = await res.json();
          const all: Course[] = Array.isArray(data) ? data : data.courses ?? data.data ?? [];
          list = all.filter((c) => {
            const tid = getCourseTeacherId(c);
            return tid != null && String(tid) === String(userId);
          });
        }
      }
      setTeacherCourses(list);
    } catch {
      setTeacherCourses([]);
    } finally {
      setTeacherCoursesLoading(false);
    }
  }, [userId, user?.role]);

  // ── Effects ──────────────────────────────────────────────────────────────────

  useEffect(() => { fetchUser(); }, [fetchUser]);

  useEffect(() => {
    if ((!user?.role || user.role === "student") && userId) {
      fetchEnrollments();
      fetchCertificates();
    }
  }, [user?.role, userId, fetchEnrollments, fetchCertificates]);

  useEffect(() => {
    if (user?.role === "teacher") fetchTeacherCourses();
  }, [user?.role, fetchTeacherCourses]);

  // ── Actions ──────────────────────────────────────────────────────────────────

  const handleRoleChange = async (newRole: string) => {
    if (!user?.id) return;
    setChangingRole(true);
    try {
      const res = await fetch(`${API_BASE}/admin/change-role/${user.id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ new_role: newRole }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to change role");
      }
      setUser((prev) => prev ? { ...prev, role: newRole } : null);
      toast.success("Role updated", { description: `Role has been changed to ${newRole}.` });
    } catch (e) {
      toast.error("Failed to change role", { description: e instanceof Error ? e.message : "An unexpected error occurred." });
    } finally {
      setChangingRole(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!user?.id) return;
    setDeletingUser(true);
    try {
      const res = await fetch(`${API_BASE}/admin/delete-user/${user.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to delete user");
      }
      toast.success("User deleted", { description: `${displayName} has been permanently removed.` });
      router.push("/admin/dashboard/manageUsers");
    } catch (e) {
      toast.error("Failed to delete user", { description: e instanceof Error ? e.message : "An unexpected error occurred." });
      setDeletingUser(false);
    }
  };

  const handleGenerateCertificate = async (enrollmentId: string) => {
    setGeneratingCertId(enrollmentId);
    try {
      let res = await fetch(`${API_BASE}/generate/${enrollmentId}`, { method: "POST", headers: getHeaders() });
      if (!res.ok) {
        res = await fetch(`${API_BASE}/certificates/generate/${enrollmentId}`, { method: "POST", headers: getHeaders() });
      }
      if (!res.ok) throw new Error("Failed to generate certificate");
      await Promise.all([fetchCertificates(), fetchEnrollments()]);
      toast.success("Certificate generated", { description: "The certificate has been issued successfully." });
    } catch (e) {
      toast.error("Failed to generate certificate", { description: e instanceof Error ? e.message : "An unexpected error occurred." });
    } finally {
      setGeneratingCertId(null);
    }
  };

  // ── Derived state ────────────────────────────────────────────────────────────

  const certByEnrollment = new Map(certificates.map((c) => [String(c.enrollment_id), c]));
  const now = new Date();
  const activeEnrollments: Enrollment[] = [];
  const expiredEnrollments: Enrollment[] = [];
  enrollments.forEach((enr) => {
    if (!enr.expires_at) { activeEnrollments.push(enr); return; }
    try {
      const d = new Date(enr.expires_at);
      if (!isNaN(d.getTime()) && d < now) expiredEnrollments.push(enr);
      else activeEnrollments.push(enr);
    } catch { activeEnrollments.push(enr); }
  });

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email || "User";

  const initials =
    [user?.first_name?.[0], user?.last_name?.[0]].filter(Boolean).join("").toUpperCase() ||
    (user?.email?.[0] ?? "U").toUpperCase();

  const isStudent = !user?.role || user.role === "student";
  const roleCfg = ROLE_CONFIG[user?.role ?? "student"] ?? DEFAULT_ROLE_CFG;

  // ── Loading / error screens ───────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-blue-900/40">
          <Loader2 className="h-7 w-7 animate-spin text-white" />
        </div>
        <div className="text-center space-y-1">
          <p className="font-bold text-foreground">Loading user record</p>
          <p className="text-sm text-muted-foreground">Fetching profile and related data…</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="space-y-4 max-w-xl">
        <Button variant="ghost" size="sm" onClick={() => router.push("/admin/dashboard/manageUsers")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Users
        </Button>
        <Card className="border-rose-200 dark:border-rose-800/50 overflow-hidden shadow-sm">
          <div className="h-1.5 bg-gradient-to-r from-rose-500 to-red-400" />
          <CardContent className="pt-5 pb-6 flex gap-4">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/40 h-fit">
              <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h3 className="font-bold text-rose-700 dark:text-rose-400">Unable to load user</h3>
              <p className="text-sm text-muted-foreground mt-1">{error ?? "User not found."}</p>
              <Button className="mt-3" size="sm" onClick={() => router.push("/admin/dashboard/manageUsers")}>
                Back to user list
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5 max-w-5xl pb-10">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 -ml-2 hover:text-foreground gap-1 rounded-lg"
          onClick={() => router.push("/admin/dashboard/manageUsers")}
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Manage Users
        </Button>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-40" />
        <span className="text-foreground font-semibold truncate max-w-[220px]">{displayName}</span>
        <RoleBadge role={user.role ?? "unknown"} />
      </nav>

      {/* ── HERO HEADER ── */}
      <Card className="border-0 shadow-lg overflow-hidden">
        {/* Gradient top bar */}
        <div className={`h-2 w-full bg-gradient-to-r ${roleCfg.accentBar}`} />
        {/* Subtle gradient background */}
        <div className={`relative bg-gradient-to-br ${roleCfg.cardBg} border border-border/50 rounded-b-2xl`}>
          {/* Decorative blob */}
          <div className={`absolute top-0 right-0 w-64 h-32 bg-gradient-to-br ${roleCfg.gradient} opacity-5 rounded-bl-[120px] pointer-events-none`} />
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Gradient Avatar */}
              <div className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${roleCfg.avatarGradient} flex items-center justify-center text-xl font-black text-white shrink-0 shadow-lg`}>
                {initials}
                <div className="absolute inset-0 rounded-2xl ring-2 ring-white/30 dark:ring-white/10" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-black text-foreground tracking-tight">{displayName}</h1>
                  <RoleBadge role={user.role ?? "unknown"} />
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  {user.email && (
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 opacity-60" />
                      {user.email}
                    </span>
                  )}
                  {user.mobile_no && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
                      {user.mobile_no}
                    </span>
                  )}
                  {user.country && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 opacity-60" /> {user.country}
                    </span>
                  )}
                  {user.timezone && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 opacity-60" /> {user.timezone}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {user.created_at && (
                    <span className="flex items-center gap-1 bg-white/60 dark:bg-black/20 px-2 py-1 rounded-lg border border-border/40">
                      <CalendarDays className="h-3 w-3" /> Member since {formatDate(user.created_at)}
                    </span>
                  )}
                  <span className="flex items-center gap-1 bg-white/60 dark:bg-black/20 px-2 py-1 rounded-lg border border-border/40">
                    <Hash className="h-3 w-3" />
                    <code className="font-mono text-[10px]">{user.id}</code>
                  </span>
                </div>
              </div>

              {/* Delete button */}
              <div className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-rose-200 dark:border-rose-800/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300 gap-1.5 rounded-xl bg-white/80 dark:bg-black/20"
                  disabled={deletingUser}
                  onClick={() => setDeleteModalOpen(true)}
                >
                  {deletingUser ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  Delete user
                </Button>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* ── TABS ── */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="h-10 bg-muted/50 p-1 rounded-xl gap-0.5 border border-border/40">
          {[
            { value: "overview", label: "Overview", count: null, countStyle: "" },
            ...(isStudent ? [
              { value: "enrollments", label: "Enrollments", count: enrollments.length > 0 ? enrollments.length : null, countStyle: "bg-blue-500/15 text-blue-700 dark:text-blue-400" },
              { value: "payment", label: "Payment", count: null, countStyle: "" },
              { value: "certificates", label: "Certificates", count: certificates.length > 0 ? certificates.length : null, countStyle: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
            ] : []),
            ...(user.role === "teacher" ? [
              { value: "assigned", label: "Assigned", count: teacherCourses.length > 0 ? teacherCourses.length : null, countStyle: "bg-violet-500/15 text-violet-700 dark:text-violet-400" }
            ] : []),
          ].map(({ value, label, count, countStyle }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="rounded-lg px-4 text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:font-semibold h-8"
            >
              {label}
              {count != null && (
                <span className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${countStyle}`}>{count}</span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ─────────────────── OVERVIEW ─────────────────── */}
        <TabsContent value="overview" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Left column */}
            <div className="lg:col-span-2 space-y-4">

              {/* Profile Details card */}
              <Card className="border-border/60 shadow-sm overflow-hidden">
                <div className={`h-1 bg-gradient-to-r ${roleCfg.accentBar}`} />
                <CardHeader className="pt-4 pb-3 px-5">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${roleCfg.gradient} flex items-center justify-center`}>
                      <User className="h-3.5 w-3.5 text-white" />
                    </div>
                    Profile Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5 space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {user.email && (
                      <InfoRow icon={FileText} label="Email" value={user.email}
                        iconClass="bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400" />
                    )}
                    {user.mobile_no && (
                      <InfoRow icon={FileText} label="Mobile" value={user.mobile_no}
                        iconClass="bg-cyan-100 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400" />
                    )}
                    {user.country && (
                      <InfoRow icon={MapPin} label="Country" value={user.country}
                        iconClass="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {user.timezone && (
                      <InfoRow icon={Clock} label="Timezone" value={user.timezone}
                        iconClass="bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400" />
                    )}
                    {user.created_at && (
                      <InfoRow icon={CalendarDays} label="Joined" value={formatDate(user.created_at)}
                        iconClass="bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" />
                    )}
                    {user.teaching_experience != null && (
                      <InfoRow icon={GraduationCap} label="Experience" value={`${user.teaching_experience} years`}
                        iconClass="bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400" />
                    )}
                  </div>

                  {(user.languages_interested?.length || user.learning_goals?.length || user.languages_mastered?.length) ? (
                    <div className="pt-2 border-t border-border/40 space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Learning Preferences</p>
                      <div className="space-y-3">
                        {user.languages_interested?.length ? (
                          <div>
                            <div className="flex items-center gap-1.5 mb-2">
                              <Languages className="h-3.5 w-3.5 text-blue-500" />
                              <p className="text-xs text-muted-foreground font-semibold">Languages interested in</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {user.languages_interested.map((l) => <TagPill key={l} color="blue">{l}</TagPill>)}
                            </div>
                          </div>
                        ) : null}
                        {user.learning_goals?.length ? (
                          <div>
                            <div className="flex items-center gap-1.5 mb-2">
                              <Target className="h-3.5 w-3.5 text-amber-500" />
                              <p className="text-xs text-muted-foreground font-semibold">Learning goals</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {user.learning_goals.map((g) => <TagPill key={g} color="amber">{g}</TagPill>)}
                            </div>
                          </div>
                        ) : null}
                        {user.languages_mastered?.length ? (
                          <div>
                            <div className="flex items-center gap-1.5 mb-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              <p className="text-xs text-muted-foreground font-semibold">Languages mastered</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {user.languages_mastered.map((l) => <TagPill key={l} color="emerald">{l}</TagPill>)}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* Enrollment summary */}
              {isStudent && (
                <Card className="border-border/60 shadow-sm overflow-hidden">
                  <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400" />
                  <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center">
                        <BookOpen className="h-3.5 w-3.5 text-white" />
                      </div>
                      Enrollment Summary
                    </CardTitle>
                    {enrollmentsLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    {enrollmentsLoading && enrollments.length === 0 ? (
                      <LoadingState />
                    ) : enrollments.length === 0 ? (
                      <EmptyState icon={BookOpen} message="No enrollments found" />
                    ) : (
                      <div className="space-y-3">
                        {activeEnrollments.length > 0 && (
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2.5 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Active · {activeEnrollments.length}
                            </p>
                            <div className="rounded-xl border border-emerald-200/60 dark:border-emerald-800/30 overflow-hidden bg-emerald-50/30 dark:bg-emerald-950/10">
                              <Table>
                                <TableHeader>
                                  <TableRow className="bg-emerald-100/50 dark:bg-emerald-950/30 hover:bg-emerald-100/50 border-b border-emerald-200/50 dark:border-emerald-800/30">
                                    <TableHead className="h-8 px-3 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Course</TableHead>
                                    <TableHead className="h-8 px-3 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Status</TableHead>
                                    <TableHead className="h-8 px-3 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Enrolled</TableHead>
                                    <TableHead className="h-8 px-3 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Expires</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {activeEnrollments.map((enr) => (
                                    <TableRow key={getEnrollmentId(enr)} className="border-b border-emerald-200/30 dark:border-emerald-800/20 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20">
                                      <TableCell className="py-2 px-3 text-xs font-semibold">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</TableCell>
                                      <TableCell className="py-2 px-3"><StatusBadge value={enr.status ?? enr.payment_status ?? "—"} /></TableCell>
                                      <TableCell className="py-2 px-3 text-xs text-muted-foreground">{formatDate(enr.enrolled_at ?? enr.created_at)}</TableCell>
                                      <TableCell className="py-2 px-3 text-xs text-muted-foreground">{formatDate(enr.expires_at)}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        )}
                        {expiredEnrollments.length > 0 && (
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2.5 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-slate-400" /> Expired · {expiredEnrollments.length}
                            </p>
                            <div className="rounded-xl border overflow-hidden bg-slate-50/30 dark:bg-slate-900/20">
                              <Table>
                                <TableBody>
                                  {expiredEnrollments.map((enr) => (
                                    <TableRow key={getEnrollmentId(enr)} className="hover:bg-muted/30">
                                      <TableCell className="py-2 px-3 text-xs font-semibold text-muted-foreground">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</TableCell>
                                      <TableCell className="py-2 px-3 text-xs text-muted-foreground">{formatDate(enr.expires_at)}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-4">

              {/* Quick Stats - colorful stat cards */}
              {isStudent && (
                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-0.5">Quick Stats</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <StatCard label="Total" value={enrollments.length} gradient="from-blue-500 to-cyan-400" icon={BookOpen} />
                    <StatCard label="Active" value={activeEnrollments.length} gradient="from-emerald-500 to-teal-400" icon={Zap} />
                    <StatCard label="Expired" value={expiredEnrollments.length} gradient="from-slate-500 to-slate-400" icon={XCircle} />
                    <StatCard label="Certs" value={certificates.length} gradient="from-amber-500 to-orange-400" icon={Award} />
                  </div>
                </div>
              )}

              {/* Role & Access card */}
              <Card className="border-border/60 shadow-sm overflow-hidden">
                <div className={`h-1 bg-gradient-to-r ${roleCfg.accentBar}`} />
                <CardHeader className="pt-4 pb-3 px-5">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${roleCfg.gradient} flex items-center justify-center`}>
                      <Shield className="h-3.5 w-3.5 text-white" />
                    </div>
                    Role & Access
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5 space-y-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">Current role</p>
                    <RoleBadge role={user.role ?? "unknown"} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">Change role</p>
                    <div className="flex items-center gap-2">
                      <Select value={user.role ?? ""} onValueChange={handleRoleChange} disabled={changingRole}>
                        <SelectTrigger className="h-9 text-sm flex-1 rounded-xl">
                          <SelectValue placeholder="Select role…" />
                        </SelectTrigger>
                        <SelectContent className="">
                          <SelectItem className="" value="student">Student</SelectItem>
                          <SelectItem className="" value="teacher">Teacher</SelectItem>
                          <SelectItem className="" value="admin">Admin</SelectItem>
                          <SelectItem className="" value="super_admin">Super Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      {changingRole && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-rose-200 dark:border-rose-800/40 shadow-sm overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-rose-600 via-red-500 to-orange-400" />
                <div className="bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/20 dark:to-orange-950/10">
                  <CardHeader className="pt-4 pb-2 px-5">
                    <CardTitle className="text-sm font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-red-500 flex items-center justify-center">
                        <AlertTriangle className="h-3.5 w-3.5 text-white" />
                      </div>
                      Danger Zone
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 space-y-3">
                    <p className="text-xs text-rose-600/70 dark:text-rose-400/70 leading-relaxed">
                      Permanently delete this user and all associated data. This action cannot be undone.
                    </p>
                    <Button
                      size="sm"
                      className="w-full gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 text-white border-0 shadow-sm"
                      disabled={deletingUser}
                      onClick={() => setDeleteModalOpen(true)}
                    >
                      {deletingUser ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      Delete this user
                    </Button>
                  </CardContent>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ─────────────────── ENROLLMENTS ─────────────────── */}
        <TabsContent value="enrollments" className="mt-0">
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-600 via-blue-400 to-cyan-400" />
            <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-center justify-between bg-gradient-to-br from-blue-50/50 to-cyan-50/30 dark:from-blue-950/10 dark:to-cyan-950/5">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                    <BookOpen className="h-3.5 w-3.5 text-white" />
                  </div>
                  All Enrollments
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Every course this user is enrolled in</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 rounded-xl" onClick={fetchEnrollments} disabled={enrollmentsLoading}>
                <RefreshCw className={`h-3 w-3 ${enrollmentsLoading ? "animate-spin" : ""}`} /> Refresh
              </Button>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {enrollmentsLoading ? <LoadingState /> : enrollments.length === 0 ? (
                <EmptyState icon={BookOpen} message="No enrollments found" />
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-blue-50/60 dark:bg-blue-950/20 hover:bg-blue-50/60 border-b border-blue-200/40 dark:border-blue-800/30">
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-blue-700 dark:text-blue-400">Course</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-blue-700 dark:text-blue-400">Status</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-blue-700 dark:text-blue-400">Enrolled</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-blue-700 dark:text-blue-400">Expires</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {enrollments.map((enr) => {
                        const isExpired = enr.expires_at && new Date(enr.expires_at) < now;
                        return (
                          <TableRow key={getEnrollmentId(enr)} className={`border-b border-border/40 ${isExpired ? "opacity-55" : "hover:bg-blue-50/20 dark:hover:bg-blue-950/10"}`}>
                            <TableCell className="py-2.5 px-3 text-sm font-semibold">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</TableCell>
                            <TableCell className="py-2.5 px-3">
                              <StatusBadge value={enr.status ?? enr.payment_status ?? "—"} expired={!!isExpired} />
                            </TableCell>
                            <TableCell className="py-2.5 px-3 text-xs text-muted-foreground">{formatDate(enr.enrolled_at ?? enr.created_at)}</TableCell>
                            <TableCell className="py-2.5 px-3 text-xs text-muted-foreground">{formatDate(enr.expires_at)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─────────────────── PAYMENT ─────────────────── */}
        <TabsContent value="payment" className="mt-0">
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-violet-600 via-purple-400 to-pink-400" />
            <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-center justify-between bg-gradient-to-br from-violet-50/50 to-pink-50/30 dark:from-violet-950/10 dark:to-pink-950/5">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-pink-400 flex items-center justify-center">
                    <CreditCard className="h-3.5 w-3.5 text-white" />
                  </div>
                  Payment History
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">All transactions and payment records</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 rounded-xl" onClick={fetchEnrollments} disabled={enrollmentsLoading}>
                <RefreshCw className={`h-3 w-3 ${enrollmentsLoading ? "animate-spin" : ""}`} /> Refresh
              </Button>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {enrollmentsLoading ? <LoadingState /> : enrollments.length === 0 ? (
                <EmptyState icon={CreditCard} message="No payment records found" />
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-violet-50/60 dark:bg-violet-950/20 hover:bg-violet-50/60 border-b border-violet-200/40 dark:border-violet-800/30">
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-violet-700 dark:text-violet-400">Course</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-violet-700 dark:text-violet-400">Payment</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-violet-700 dark:text-violet-400">Amount</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-violet-700 dark:text-violet-400">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {enrollments.map((enr) => (
                        <TableRow key={getEnrollmentId(enr)} className="border-b border-border/40 hover:bg-violet-50/20 dark:hover:bg-violet-950/10">
                          <TableCell className="py-2.5 px-3 text-sm font-semibold">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</TableCell>
                          <TableCell className="py-2.5 px-3">
                            <StatusBadge value={enr.payment_status ?? "—"} />
                          </TableCell>
                          <TableCell className="py-2.5 px-3 text-sm font-black tabular-nums">
                            <span className="text-violet-700 dark:text-violet-300">
                              {enr.currency_symbol ?? ""}{enr.price_paid != null ? Number(enr.price_paid).toFixed(2) : "—"}
                            </span>
                          </TableCell>
                          <TableCell className="py-2.5 px-3 text-xs text-muted-foreground">{formatDate(enr.enrolled_at ?? enr.created_at)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─────────────────── CERTIFICATES ─────────────────── */}
        <TabsContent value="certificates" className="mt-0">
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400" />
            <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-center justify-between bg-gradient-to-br from-amber-50/60 to-yellow-50/30 dark:from-amber-950/10 dark:to-yellow-950/5">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center">
                    <Award className="h-3.5 w-3.5 text-white" />
                  </div>
                  Certificates
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Certificate status per enrollment · generate as needed</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 rounded-xl"
                onClick={() => { fetchCertificates(); fetchEnrollments(); }}
                disabled={certificatesLoading || enrollmentsLoading}
              >
                <RefreshCw className={`h-3 w-3 ${certificatesLoading ? "animate-spin" : ""}`} /> Refresh
              </Button>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {enrollmentsLoading && enrollments.length === 0 ? <LoadingState /> : enrollments.length === 0 ? (
                <EmptyState icon={Award} message="No enrollments — enroll the user in a course first" />
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-amber-50/60 dark:bg-amber-950/20 hover:bg-amber-50/60 border-b border-amber-200/40 dark:border-amber-800/30">
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-amber-700 dark:text-amber-400">Course</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-amber-700 dark:text-amber-400">Certificate</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-amber-700 dark:text-amber-400">Issued</TableHead>
                        <TableHead className="h-9 px-3 text-[11px] font-bold text-amber-700 dark:text-amber-400 w-[130px]">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {enrollments.map((enr) => {
                        const eid = getEnrollmentId(enr);
                        const cert =
                          certByEnrollment.get(eid) ??
                          certByEnrollment.get(String(enr.id)) ??
                          certByEnrollment.get(String(enr.enrollment_id));
                        const issued = !!cert || !!(enr as any).certificate_issued || !!(enr as any).certificateIssued;
                        return (
                          <TableRow key={eid} className="border-b border-border/40 hover:bg-amber-50/20 dark:hover:bg-amber-950/10">
                            <TableCell className="py-2.5 px-3 text-sm font-semibold">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</TableCell>
                            <TableCell className="py-2.5 px-3">
                              {issued ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                                  <CheckCircle2 className="h-3 w-3" /> {cert?.certificate_number ?? "Issued"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
                                  <XCircle className="h-3 w-3" /> Not issued
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="py-2.5 px-3 text-xs text-muted-foreground">
                              {issued ? formatDate(cert?.issue_date) : "—"}
                            </TableCell>
                            <TableCell className="py-2.5 px-3">
                              {!issued && (
                                <Button
                                  size="sm"
                                  className="h-7 text-xs px-3 gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-400 hover:from-amber-600 hover:to-orange-500 text-white border-0 shadow-sm"
                                  disabled={generatingCertId === eid}
                                  onClick={() => handleGenerateCertificate(eid)}
                                >
                                  {generatingCertId === eid
                                    ? <Loader2 className="h-3 w-3 animate-spin" />
                                    : <><FileText className="h-3 w-3" /> Generate</>}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─────────────────── ASSIGNED COURSES (teacher) ─────────────────── */}
        <TabsContent value="assigned" className="mt-0">
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-violet-600 via-purple-500 to-pink-400" />
            <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-center justify-between bg-gradient-to-br from-violet-50/50 to-pink-50/30 dark:from-violet-950/10 dark:to-pink-950/5">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-pink-400 flex items-center justify-center">
                    <BookOpen className="h-3.5 w-3.5 text-white" />
                  </div>
                  Assigned Courses
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Courses this teacher is assigned to</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 rounded-xl" onClick={fetchTeacherCourses} disabled={teacherCoursesLoading}>
                <RefreshCw className={`h-3 w-3 ${teacherCoursesLoading ? "animate-spin" : ""}`} /> Refresh
              </Button>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {teacherCoursesLoading ? <LoadingState /> : teacherCourses.length === 0 ? (
                <EmptyState icon={BookOpen} message="No courses assigned yet" />
              ) : (
                <ul className="space-y-2">
                  {teacherCourses.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-3 py-3 px-4 rounded-xl border border-violet-200/60 dark:border-violet-800/30 bg-gradient-to-r from-violet-50/60 to-pink-50/30 dark:from-violet-950/15 dark:to-pink-950/10 hover:from-violet-100/60 dark:hover:from-violet-950/25 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-pink-400 flex items-center justify-center shrink-0 shadow-sm">
                          <BookOpen className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-semibold text-sm truncate">{c.title ?? c.name ?? c.id}</span>
                      </div>
                      <code className="shrink-0 font-mono text-[10px] bg-white/70 dark:bg-black/20 px-2 py-1 rounded-lg text-violet-600 dark:text-violet-400 border border-violet-200/50 dark:border-violet-800/30">
                        {c.id}
                      </code>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Confirm delete modal */}
      <ConfirmDeleteModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => { setDeleteModalOpen(false); handleDeleteUser(); }}
        loading={deletingUser}
        displayName={displayName}
        email={user.email}
      />
    </div>
  );
}