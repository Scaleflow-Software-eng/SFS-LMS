"use client";
import { Search, ChevronDown, Users, BookOpen, Award, Phone, Globe, Clock, Edit2, Eye, FileSpreadsheet, Filter, RefreshCw, Loader2, FileText } from "lucide-react";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;

function getHeaders(): HeadersInit {
  const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

const StatusBadge = ({ status }: { status: string }) => {
    const baseClasses = "px-2 py-0.5 text-xs rounded-full font-medium";
    const statusClasses: Record<string, string> = {
        Active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
        Inactive: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    };
    const cls = statusClasses[status] ?? "bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300";
    return <span className={`${baseClasses} ${cls}`}>{status || "—"}</span>;
}

const RoleBadge = ({ role }: { role: string }) => {
    const baseClasses = "px-3 py-1 text-sm rounded-full font-medium";
    const roleClasses: Record<string, string> = {
        student: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
        teacher: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
        super_admin: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
        admin: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    };
    const cls = roleClasses[role] ?? "bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-300";
    return <span className={`${baseClasses} ${cls}`}>{role ? role.replace("_", " ").toUpperCase() : "—"}</span>;
}


type EnrollmentLike = { payment_status?: string; status?: string; course?: { title?: string; name?: string }; course_id?: string; enrolled_at?: string; expires_at?: string; price_paid?: number | null; currency_symbol?: string; user_id?: string; student_id?: string; user?: unknown; id?: string; enrollment_id?: string };
type CertificateRecord = { enrollment_id?: string; student_id?: string; certificate_number?: string; issue_date?: string; [key: string]: unknown };
type UserRecord = {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  mobile_no?: string;
  role?: string;
  country?: string;
  city?: string;
  status?: string;
  is_active?: boolean | string;
  payment_status?: string;
  languages_interested?: string[];
  learning_goals?: string[];
  languages_mastered?: string[];
  teaching_experience?: number | null;
  enrollments_count?: number;
  total_enrollments?: number;
  enrollments?: EnrollmentLike[];
  certificates_count?: number;
  total_certificates?: number;
  certificates?: unknown[];
  created_at?: string;
  updated_at?: string;
  last_login?: string;
  [key: string]: unknown;
};

type ColumnFilters = {
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: string;
  payment_status: string;
  country: string;
  city: string;
  languages_interested: string;
  learning_goals: string;
  languages_mastered: string;
  teaching_experience: string;
  enrollments: string;
  certificates: string;
  courseSearchTerm: string;
  enrolled_course: string;
};

const defaultColumnFilters: ColumnFilters = {
  name: "",
  email: "",
  mobile: "",
  role: "",
  status: "",
  payment_status: "",
  country: "",
  city: "",
  languages_interested: "",
  learning_goals: "",
  languages_mastered: "",
  teaching_experience: "",
  enrollments: "",
  certificates: "",
  courseSearchTerm: "",
  enrolled_course: "",
};

function getDisplayStatus(u: UserRecord): string {
  if (u.status) return String(u.status);
  const a = u.is_active;
  if (a === true || a === "true" || String(a) === "1") return "Active";
  if (a === false || a === "false" || String(a) === "0") return "Inactive";
  return "—";
}

/** In Records & Export: status = Active if user has enrollments or role is teacher, else Inactive. */
function getRecordStatus(u: UserRecord): string {
  const isTeacher = (u.role ?? "").toLowerCase() === "teacher";
  const hasEnrollments = Array.isArray(u.enrollments) && u.enrollments.length > 0;
  return isTeacher || hasEnrollments ? "Active" : "Inactive";
}

function getEnrollmentsCount(u: UserRecord): number | null {
  if (typeof u.enrollments_count === "number") return u.enrollments_count;
  if (typeof u.total_enrollments === "number") return u.total_enrollments;
  if (Array.isArray(u.enrollments)) return u.enrollments.length;
  return null;
}

function getCertificatesCount(u: UserRecord): number | null {
  if (typeof u.certificates_count === "number") return u.certificates_count;
  if (typeof u.total_certificates === "number") return u.total_certificates;
  if (Array.isArray(u.certificates)) return u.certificates.length;
  return null;
}

/** Certificate numbers for Records & Export: comma-separated list from user's certificates. */
function getCertificateNumbersDisplay(u: UserRecord): string {
  const certs = u.certificates;
  if (!Array.isArray(certs) || certs.length === 0) return "—";
  const numbers = certs
    .map((c) => (c as CertificateRecord).certificate_number)
    .filter((n): n is string => n != null && String(n).trim() !== "");
  return numbers.length ? numbers.join(", ") : "—";
}

/** Payment status: user-level or from first enrollment, or summary from enrollments (like other pages). */
function getPaymentStatusDisplay(u: UserRecord): string {
  if (u.payment_status) return String(u.payment_status).trim();
  const enr = u.enrollments;
  if (!Array.isArray(enr) || enr.length === 0) return "—";
  const statuses = new Set<string>();
  enr.forEach((e) => {
    const s = (e.payment_status ?? e.status ?? "").trim();
    if (s) statuses.add(s);
  });
  if (statuses.size === 0) return "—";
  return Array.from(statuses).join(", ");
}

/** Enrollments summary for table: count and optional list of course names (like other pages). */
function getEnrollmentsSummary(u: UserRecord): { count: number | null; text: string } {
  const count = getEnrollmentsCount(u);
  const enr = u.enrollments;
  if (!Array.isArray(enr) || enr.length === 0) return { count, text: "—" };
  const names = enr.map((e) => (e.course?.title ?? e.course?.name ?? e.course_id ?? "—")).filter(Boolean);
  const text = names.length ? names.join(", ") : "—";
  return { count, text };
}

/** Same as user-detail page: extract user/student id from enrollment. */
function extractEnrollmentUserId(enr: EnrollmentLike): string | null {
  if (!enr) return null;
  const u = (enr as { user?: unknown }).user;
  if (typeof u === "string") return u;
  if (u && typeof u === "object") {
    const o = u as { id?: string; _id?: string; uuid?: string };
    const id = o.id ?? o._id ?? o.uuid;
    if (id != null) return String(id);
  }
  const uid = enr.user_id ?? enr.student_id ?? (enr as { profiles?: { id?: string } }).profiles?.id;
  return uid != null ? String(uid) : null;
}

export default function ManageUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [changingRoles, setChangingRoles] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"manage" | "records" | "generate_certificate">("manage");
  const [columnFilters, setColumnFilters] = useState<ColumnFilters>(defaultColumnFilters);
  const [exporting, setExporting] = useState(false);
  const [allEnrollments, setAllEnrollments] = useState<EnrollmentLike[]>([]);
  const [allCertificates, setAllCertificates] = useState<CertificateRecord[]>([]);
  const [recordsDataLoading, setRecordsDataLoading] = useState(false);
  const [generatingCertId, setGeneratingCertId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  /** Same data source as user-detail page: fetch ALL enrollments and certificates, then group by user. */
  const fetchRecordsData = useCallback(async () => {
    const headers = getHeaders();
    setRecordsDataLoading(true);
    try {
      let enrollList: EnrollmentLike[] = [];
      try {
        const res = await fetch(`${API_BASE}/admin/enrollments`, { headers });
        if (res.ok) {
          const data = await res.json();
          const raw = Array.isArray(data) ? data : data.enrollments || data.data || [];
          enrollList = raw;
        }
      } catch {
        /* ignore */
      }
      if (enrollList.length === 0) {
        const coursesRes = await fetch(`${API_BASE}/courses`, { headers });
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          const courses = Array.isArray(coursesData) ? coursesData : coursesData.courses || coursesData.data || [];
          const allEnr: EnrollmentLike[] = [];
          for (const course of courses) {
            if (!course?.id) continue;
            try {
              const enrollRes = await fetch(`${API_BASE}/teacher/course/${course.id}/enrollments`, { headers });
              if (enrollRes.ok) {
                const enrollData = await enrollRes.json();
                const courseEnr = Array.isArray(enrollData) ? enrollData : enrollData.enrollments || enrollData.data || [];
                const withCourse = (courseEnr as EnrollmentLike[]).map((enr) => ({
                  ...enr,
                  course_id: enr.course_id ?? course.id,
                  course: enr.course ?? { id: course.id, title: course.title, name: course.name ?? course.title },
                }));
                allEnr.push(...withCourse);
              }
            } catch {
              /* skip */
            }
          }
          enrollList = allEnr;
        }
      }
      setAllEnrollments(enrollList);

      let certList: CertificateRecord[] = [];
      try {
        const res = await fetch(`${API_BASE}/all`, { headers });
        if (res.ok) {
          const data = await res.json();
          const list = data?.certificates ?? data ?? [];
          certList = Array.isArray(list) ? list : [];
        }
      } catch {
        /* ignore */
      }
      setAllCertificates(certList);
    } catch {
      setAllEnrollments([]);
      setAllCertificates([]);
    } finally {
      setRecordsDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if ((activeTab === "records" || activeTab === "generate_certificate") && users.length > 0) fetchRecordsData();
  }, [activeTab, users.length, fetchRecordsData]);

  const getEnrollmentId = (enr: EnrollmentLike): string =>
    String(enr.id ?? enr.enrollment_id ?? "");

  const handleGenerateCertificate = useCallback(async (enrollmentId: string) => {
    setGeneratingCertId(enrollmentId);
    try {
      const headers = getHeaders();
      let res = await fetch(`${API_BASE}/generate/${enrollmentId}`, { method: "POST", headers });
      if (!res.ok) {
        res = await fetch(`${API_BASE}/certificates/generate/${enrollmentId}`, { method: "POST", headers });
      }
      if (!res.ok) throw new Error("Failed to generate certificate");
      await fetchRecordsData();
      alert("Certificate generated successfully.");
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to generate certificate");
    } finally {
      setGeneratingCertId(null);
    }
  }, [fetchRecordsData]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get access token from localStorage
      const accessToken = localStorage.getItem('access_token');

      if (!accessToken) {
        throw new Error('Authentication required. Please login again.');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/users`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Extract users array from response object
      const usersArray = data.users;

      // Ensure users is an array
      if (!Array.isArray(usersArray)) {
        throw new Error('API response does not contain a users array');
      }

      setUsers(usersArray);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching users:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Function to handle role change
  const handleRoleChange = async (userId, newRole) => {
    try {
      setChangingRoles(prev => new Set(prev).add(userId));

      // Get access token from localStorage
      const accessToken = localStorage.getItem('access_token');

      if (!accessToken) {
        throw new Error('Authentication required. Please login again.');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/change-role/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          new_role: newRole
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Failed to change role: ${response.status}`);
      }

      const data = await response.json();
      console.log('Role change successful:', data);

      // Update the user in the local state
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userId
            ? { ...user, role: newRole }
            : user
        )
      );

      // Show success message (you can replace this with a toast notification)
      alert(`Role changed to ${newRole} successfully!`);

    } catch (err) {
      console.error('Error changing role:', err);
      alert(`Error changing role: ${err.message}`);
    } finally {
      setChangingRoles(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  // Filter users based on search term and role filter (Manage Users tab)
  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === "" ||
      `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.mobile_no && String(user.mobile_no).includes(searchTerm));

    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  /** Same as user-detail page: group enrollments/certificates by user id for Records & Export. */
  const enrollmentsByUserId = useMemo(() => {
    const map = new Map<string, EnrollmentLike[]>();
    allEnrollments.forEach((enr) => {
      const uid = extractEnrollmentUserId(enr);
      if (uid) {
        const list = map.get(uid) ?? [];
        list.push(enr);
        map.set(uid, list);
      }
    });
    return map;
  }, [allEnrollments]);

  const certificatesByUserId = useMemo(() => {
    const map = new Map<string, CertificateRecord[]>();
    allCertificates.forEach((c) => {
      const sid = c.student_id != null ? String(c.student_id) : null;
      if (sid) {
        const list = map.get(sid) ?? [];
        list.push(c);
        map.set(sid, list);
      }
    });
    return map;
  }, [allCertificates]);

  /** Users with enrollments & certificates attached (same data as user-detail page, in tabular form). */
  const usersWithRecords = useMemo(() => {
    return users.map((u) => ({
      ...u,
      enrollments: (enrollmentsByUserId.get(u.id) ?? []) as EnrollmentLike[],
      certificates: certificatesByUserId.get(u.id) ?? [],
    }));
  }, [users, enrollmentsByUserId, certificatesByUserId]);

  // Column-wise filtered users (Records & Export tab) — filter enriched users
  const filteredRecords = useMemo(() => {
    return usersWithRecords.filter(user => {
      const name = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
      if (columnFilters.name && !name.includes(columnFilters.name.toLowerCase())) return false;
      const email = (user.email ?? "").toString().toLowerCase();
      if (columnFilters.email && !email.includes(columnFilters.email.toLowerCase())) return false;
      const mobile = (user.mobile_no ?? "").toString();
      if (columnFilters.mobile && !mobile.includes(columnFilters.mobile)) return false;
      if (columnFilters.role && user.role !== columnFilters.role) return false;
      const status = getRecordStatus(user);
      if (columnFilters.status && status !== columnFilters.status) return false;
      const country = (user.country ?? "").toString().toLowerCase();
      if (columnFilters.country && !country.includes(columnFilters.country.toLowerCase())) return false;
      const city = (user.city ?? "").toString().toLowerCase();
      if (columnFilters.city && !city.includes(columnFilters.city.toLowerCase())) return false;
      const langInt = (user.languages_interested ?? []).join(" ").toLowerCase();
      if (columnFilters.languages_interested && !langInt.includes(columnFilters.languages_interested.toLowerCase())) return false;
      const goals = (user.learning_goals ?? []).join(" ").toLowerCase();
      if (columnFilters.learning_goals && !goals.includes(columnFilters.learning_goals.toLowerCase())) return false;
      const mastered = (user.languages_mastered ?? []).join(" ").toLowerCase();
      if (columnFilters.languages_mastered && !mastered.includes(columnFilters.languages_mastered.toLowerCase())) return false;
      const exp = user.teaching_experience != null ? String(user.teaching_experience) : "";
      if (columnFilters.teaching_experience && !exp.includes(columnFilters.teaching_experience)) return false;
      const enc = getEnrollmentsCount(user);
      if (columnFilters.enrollments && columnFilters.enrollments.trim() !== "") {
        const n = parseInt(columnFilters.enrollments.trim(), 10);
        if (!isNaN(n) && (enc === null || enc !== n)) return false;
      }
      const certNumbers = getCertificateNumbersDisplay(user).toLowerCase();
      if (columnFilters.certificates.trim() !== "" && !certNumbers.includes(columnFilters.certificates.trim().toLowerCase())) return false;
      const payStatus = getPaymentStatusDisplay(user);
      if (columnFilters.payment_status && payStatus !== "—" && !payStatus.toLowerCase().includes(columnFilters.payment_status.toLowerCase())) return false;
      if (columnFilters.enrolled_course && columnFilters.enrolled_course.trim() !== "") {
        const enrollments = user.enrollments ?? [];
        const courseTitles = enrollments.map((e) => (e.course?.title ?? e.course?.name ?? "").trim()).filter(Boolean);
        const match = courseTitles.some(
          (title) => title.toLowerCase() === columnFilters.enrolled_course.trim().toLowerCase()
        );
        if (!match) return false;
      }
      return true;
    });
  }, [usersWithRecords, columnFilters]);

  const uniqueRoles = useMemo(() => Array.from(new Set(users.map(u => u.role).filter(Boolean))) as string[], [users]);
  /** Records & Export tab: role filter only Student and Teacher (like other pages focus). */
  const recordsRoleOptions = useMemo(() => ["student", "teacher"].filter((r) => users.some((u) => u.role === r)), [users]);
  const uniqueCountries = useMemo(() => Array.from(new Set(users.map(u => u.country).filter(Boolean))) as string[], [users]);
  const uniqueStatuses = useMemo(() => {
    const set = new Set(users.map(u => getDisplayStatus(u)).filter(s => s !== "—"));
    return Array.from(set) as string[];
  }, [users]);
  /** Records & Export: status = Active if enrollments present, else Inactive. */
  const uniqueRecordStatuses = useMemo(() => Array.from(new Set(usersWithRecords.map(u => getRecordStatus(u)))).sort(), [usersWithRecords]);
  const uniquePaymentStatuses = useMemo(() => {
    const set = new Set<string>();
    usersWithRecords.forEach((u) => {
      const ps = getPaymentStatusDisplay(u);
      if (ps !== "—") ps.split(",").forEach((s) => set.add(s.trim()));
    });
    return Array.from(set).filter(Boolean).sort();
  }, [usersWithRecords]);

  /** Unique course names from all enrollments (for Enrolled Courses filter). */
  const uniqueCourses = useMemo(() => {
    const set = new Set<string>();
    usersWithRecords.forEach((u) => {
      (u.enrollments ?? []).forEach((e) => {
        const title = (e.course?.title ?? e.course?.name ?? "").trim();
        if (title) set.add(title);
      });
    });
    return Array.from(set).filter(Boolean).sort();
  }, [usersWithRecords]);

  const setColumnFilter = (key: keyof ColumnFilters, value: string) => {
    setColumnFilters(prev => ({ ...prev, [key]: value }));
  };

  const exportToExcel = () => {
    setExporting(true);
    try {
      const headers = [
        "First Name", "Last Name", "Email", "Mobile", "Role", "Status", "Payment Status",
        "Country", "City", "Enrollments (Count)", "Enrollments (Courses)", "Certificate Numbers",
        "Languages Interested", "Learning Goals", "Languages Mastered", "Teaching Experience (years)",
        "Created At", "Updated At", "Last Login"
      ];
      const rows = filteredRecords.map(u => {
        const enrollSummary = getEnrollmentsSummary(u);
        return [
          u.first_name ?? "",
          u.last_name ?? "",
          u.email ?? "",
          u.mobile_no ?? "",
          u.role ?? "",
          getRecordStatus(u),
          getPaymentStatusDisplay(u),
          u.country ?? "",
          u.city ?? "",
          enrollSummary.count != null ? String(enrollSummary.count) : "",
          enrollSummary.text,
          getCertificateNumbersDisplay(u),
          Array.isArray(u.languages_interested) ? u.languages_interested.join(", ") : "",
          Array.isArray(u.learning_goals) ? u.learning_goals.join(", ") : "",
          Array.isArray(u.languages_mastered) ? u.languages_mastered.join(", ") : "",
          u.teaching_experience != null ? String(u.teaching_experience) : "",
          u.created_at ?? "",
          u.updated_at ?? "",
          u.last_login ?? ""
        ];
      });
      const escape = (v: string) => {
        const s = String(v);
        if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replace(/"/g, '""')}"`;
        return s;
      };
      const csv = [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users_export_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Users</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your users, including students and teachers, with details on roles and permissions.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {/* <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Users</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your users, including students and teachers, with details on roles and permissions.</p>
        </div> */}
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-6 rounded-lg text-center">
          <p className="text-red-600 dark:text-red-400">Error loading users: {error}</p>
          <button
            onClick={fetchUsers}
            className="mt-4 px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* <div className="mb-4">
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">Manage Users | Records</h3>
        <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm sm:text-base">Manage users, change roles, filter records, and export to Excel.</p>
      </div> */}

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "manage" | "records" | "generate_certificate")} className="space-y-4">
        <TabsList className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg inline-flex flex-wrap gap-0.5">
          <TabsTrigger value="manage" className="rounded-md px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
            Manage Users
          </TabsTrigger>
          <TabsTrigger value="records" className="rounded-md px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
            Records & Export
          </TabsTrigger>
          <TabsTrigger value="generate_certificate" className="rounded-md px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
            Generate Certificate
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Manage Users — search, role filter, change role, view record */}
        <TabsContent value="manage" className="space-y-4 mt-0">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center flex-wrap">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search by name or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 w-full sm:w-auto"
            >
              <option value="all">All Roles</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                  <p className="text-xl font-bold text-gray-800 dark:text-white">{users.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Students</p>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{users.filter(u => u.role === "student").length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Teachers</p>
                  <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{users.filter(u => u.role === "teacher").length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Admins</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">{users.filter(u => u.role === "super_admin" || u.role === "admin").length}</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-320px)]">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-10">
                  <tr className="border-b border-gray-200 dark:border-gray-600">
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Name</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Mobile</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Role</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Record / Actions</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Country</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Languages Interested</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Learning Goals</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Languages Mastered</th>
                    <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Teaching Experience</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-gray-500 dark:text-gray-400">
                        No users found matching your criteria
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="p-3 text-gray-800 dark:text-gray-200 font-medium whitespace-nowrap">{user.first_name} {user.last_name}</td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.mobile_no}</td>
                        <td className="p-3 whitespace-nowrap"><RoleBadge role={user.role ?? ""} /></td>
                        <td className="p-3 whitespace-nowrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => router.push(`/admin/dashboard/manageUsers/${user.id}`)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50"
                            >
                              <Eye className="w-3.5 h-3.5" /> View record
                            </button>
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              disabled={changingRoles.has(user.id)}
                              className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-600 disabled:bg-gray-100 dark:disabled:bg-gray-800"
                            >
                              <option value="student">Student</option>
                              <option value="teacher">Teacher</option>
                              <option value="admin">Admin</option>
                              <option value="super_admin">Super Admin</option>
                            </select>
                            {changingRoles.has(user.id) && (
                              <div className="w-4 h-4 border-2 border-blue-500 dark:border-blue-400 border-t-transparent rounded-full animate-spin" />
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.country ?? "-"}</td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 max-w-xs truncate" title={user.languages_interested?.length ? user.languages_interested.join(", ") : ""}>
                          {user.languages_interested?.length ? user.languages_interested.join(", ") : "-"}
                        </td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 max-w-xs truncate" title={user.learning_goals?.length ? user.learning_goals.join(", ") : ""}>
                          {user.learning_goals?.length ? user.learning_goals.join(", ") : "-"}
                        </td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 max-w-xs truncate" title={user.languages_mastered?.length ? user.languages_mastered.join(", ") : ""}>
                          {user.languages_mastered?.length ? user.languages_mastered.join(", ") : "-"}
                        </td>
                        <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                          {user.teaching_experience != null && user.teaching_experience !== undefined ? `${user.teaching_experience} years` : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Records & Export — same data as user-detail (enrollments + certificates), in tabular form */}
        <TabsContent value="records" className="space-y-4 mt-0">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between flex-wrap">
            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Filter className="w-4 h-4" /> Same data as individual user page (enrollments, payment, certificates). Filter by column below; export as CSV.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchRecordsData}
                disabled={recordsDataLoading}
                className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              >
                {recordsDataLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Refresh data
              </button>
              <button
                type="button"
                onClick={exportToExcel}
                disabled={exporting || filteredRecords.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:cursor-not-allowed"
              >
                {exporting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-5 h-5" />
                )}
                Export to Excel
              </button>
            </div>
          </div>

          {recordsDataLoading && allEnrollments.length === 0 && allCertificates.length === 0 ? (
            <div className="flex items-center justify-center py-12 gap-3 rounded-lg border border-dashed bg-gray-50 dark:bg-gray-800/50">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Loading enrollments & certificates (same as user detail page)...</span>
            </div>
          ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto overflow-y-auto max-h-[calc(110vh-320px)]">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-10">
                  <tr className="border-b border-gray-200 dark:border-gray-600">
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Name</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Email</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Mobile</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Role</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Status</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Payment Status</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Country</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">City</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Enrollments</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Enrolled Courses</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Certificate Numbers</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Languages Interested</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Learning Goals</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Languages Mastered</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Teaching Exp.</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Created At</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Updated At</th>
                    <th className="p-2 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap align-top">Last Login</th>
                  </tr>
                  {/* Column filter row — Role: Student & Teacher only (like other pages) */}
                  <tr className="border-b border-gray-200 dark:border-gray-600 bg-gray-100/80 dark:bg-gray-600/50">
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.name} onChange={(e) => setColumnFilter("name", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.email} onChange={(e) => setColumnFilter("email", e.target.value)} className="w-full min-w-[100px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.mobile} onChange={(e) => setColumnFilter("mobile", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <select value={columnFilters.role} onChange={(e) => setColumnFilter("role", e.target.value)} className="w-full min-w-[90px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500">
                        <option value="">All</option>
                        {recordsRoleOptions.map((r) => <option key={r} value={r}>{r === "student" ? "Student" : "Teacher"}</option>)}
                      </select>
                    </th>
                    <th className="p-1.5">
                      <select value={columnFilters.status} onChange={(e) => setColumnFilter("status", e.target.value)} className="w-full min-w-[85px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500">
                        <option value="">All</option>
                        {uniqueRecordStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </th>
                    <th className="p-1.5">
                      <select value={columnFilters.payment_status} onChange={(e) => setColumnFilter("payment_status", e.target.value)} className="w-full min-w-[90px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500">
                        <option value="">All</option>
                        {uniquePaymentStatuses.map((ps) => <option key={ps} value={ps}>{ps}</option>)}
                      </select>
                    </th>
                    <th className="p-1.5">
                      <select value={columnFilters.country} onChange={(e) => setColumnFilter("country", e.target.value)} className="w-full min-w-[90px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500">
                        <option value="">All</option>
                        {uniqueCountries.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.city} onChange={(e) => setColumnFilter("city", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Count" value={columnFilters.enrollments} onChange={(e) => setColumnFilter("enrollments", e.target.value)} className="w-full min-w-[50px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    {/* Enrolled Courses - Select searchable dropdown */}
                    <th className="p-1.5">
                      {/* Make sure you have a state for course search: courseSearchTerm */}
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search course..."
                          value={columnFilters.courseSearchTerm || ""}
                          onChange={e => setColumnFilter("courseSearchTerm", e.target.value)}
                          className="w-full min-w-[80px] px-2 py-1.5 mb-1 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500"
                        />
                        <select
                          value={columnFilters.enrolled_course || ""}
                          onChange={e => setColumnFilter("enrolled_course", e.target.value)}
                          className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="">All</option>
                          {(uniqueCourses || [])
                            .filter(course =>
                              !columnFilters.courseSearchTerm ||
                              course.toLowerCase().includes(columnFilters.courseSearchTerm.toLowerCase())
                            )
                            .map(course => (
                              <option key={course} value={course}>{course}</option>
                            ))
                          }
                        </select>
                      </div>
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.certificates} onChange={(e) => setColumnFilter("certificates", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.languages_interested} onChange={(e) => setColumnFilter("languages_interested", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.learning_goals} onChange={(e) => setColumnFilter("learning_goals", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.languages_mastered} onChange={(e) => setColumnFilter("languages_mastered", e.target.value)} className="w-full min-w-[80px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5">
                      <input type="text" placeholder="Filter..." value={columnFilters.teaching_experience} onChange={(e) => setColumnFilter("teaching_experience", e.target.value)} className="w-full min-w-[60px] px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-500 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-blue-500" />
                    </th>
                    <th className="p-1.5" />
                    <th className="p-1.5" />
                    <th className="p-1.5" />
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={18} className="p-6 text-center text-gray-500 dark:text-gray-400">
                        No records match the current filters
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((user) => {
                      const enrollSummary = getEnrollmentsSummary(user);
                      return (
                        <tr key={user.id} className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="p-3 text-gray-800 dark:text-gray-200 font-medium whitespace-nowrap">{user.first_name} {user.last_name}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap max-w-[180px] truncate" title={user.email ?? ""}>{user.email ?? "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.mobile_no ?? "—"}</td>
                          <td className="p-3 whitespace-nowrap"><RoleBadge role={user.role ?? ""} /></td>
                          <td className="p-3 whitespace-nowrap"><StatusBadge status={getRecordStatus(user)} /></td>
                          <td className="p-3 whitespace-nowrap"><span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300">{getPaymentStatusDisplay(user)}</span></td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.country ?? "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.city ?? "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap text-center">{enrollSummary.count ?? "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 max-w-[160px] truncate" title={enrollSummary.text}>{enrollSummary.text}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 max-w-[160px] truncate" title={getCertificateNumbersDisplay(user)}>{getCertificateNumbersDisplay(user)}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 max-w-[140px] truncate" title={user.languages_interested?.length ? user.languages_interested.join(", ") : ""}>{user.languages_interested?.length ? user.languages_interested.join(", ") : "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 max-w-[140px] truncate" title={user.learning_goals?.length ? user.learning_goals.join(", ") : ""}>{user.learning_goals?.length ? user.learning_goals.join(", ") : "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 max-w-[140px] truncate" title={user.languages_mastered?.length ? user.languages_mastered.join(", ") : ""}>{user.languages_mastered?.length ? user.languages_mastered.join(", ") : "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{user.teaching_experience != null && user.teaching_experience !== undefined ? `${user.teaching_experience} years` : "—"}</td>
                          <td className="p-3 text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap max-w-[120px] truncate" title={user.created_at ?? ""}>{user.created_at ?? "—"}</td>
                          <td className="p-3 text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap max-w-[120px] truncate" title={user.updated_at ?? ""}>{user.updated_at ?? "—"}</td>
                          <td className="p-3 text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap max-w-[120px] truncate" title={user.last_login ?? ""}>{user.last_login ?? "—"}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </TabsContent>

        {/* Tab 3: Generate Certificate — list enrollments, generate certificate per enrollment (same API as user detail) */}
        <TabsContent value="generate_certificate" className="space-y-4 mt-0">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between flex-wrap">
            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Award className="w-4 h-4" /> Generate certificates for enrollments.
            </p>
            <button
              type="button"
              onClick={fetchRecordsData}
              disabled={recordsDataLoading}
              className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 shrink-0"
            >
              {recordsDataLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Refresh enrollments
            </button>
          </div>

          {recordsDataLoading && allEnrollments.length === 0 ? (
            <div className="flex items-center justify-center py-12 gap-3 rounded-lg border border-dashed bg-gray-50 dark:bg-gray-800/50">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Loading enrollments...</span>
            </div>
          ) : allEnrollments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 rounded-lg border border-dashed bg-gray-50 dark:bg-gray-800/50">
              <BookOpen className="w-10 h-10 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">No enrollments found. Click Refresh or open Records & Export first.</span>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto overflow-y-auto max-h-[calc(110vh-320px)]">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-10">
                    <tr className="border-b border-gray-200 dark:border-gray-600">
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Student Name</th>
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Email</th>
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Course</th>
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Status</th>
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Certificate</th>
                      <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap w-[100px]">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allEnrollments.map((enr) => {
                      const eid = getEnrollmentId(enr);
                      const uid = extractEnrollmentUserId(enr);
                      const user = users.find((u) => String(u.id) === String(uid));
                      const displayName = user ? `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || user.email || "—" : "—";
                      const cert = allCertificates.find((c) => String(c.enrollment_id) === eid || (uid && String(c.student_id) === String(uid)));
                      const issued = !!cert || !!(enr as { certificate_issued?: boolean }).certificate_issued || !!(enr as { certificateIssued?: boolean }).certificateIssued;
                      return (
                        <tr key={eid} className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="p-3 text-gray-800 dark:text-gray-200 font-medium whitespace-nowrap">{displayName}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap max-w-[200px] truncate" title={user?.email ?? ""}>{user?.email ?? "—"}</td>
                          <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{enr.course?.title ?? enr.course?.name ?? enr.course_id ?? "—"}</td>
                          <td className="p-3 whitespace-nowrap">
                            <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300">{enr.status ?? enr.payment_status ?? "—"}</span>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {issued ? (
                              <span className="text-xs px-2 py-0.5 rounded bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">{cert?.certificate_number ?? "Issued"}</span>
                            ) : (
                              <span className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300">Not issued</span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {!issued ? (
                              <button
                                type="button"
                                onClick={() => handleGenerateCertificate(eid)}
                                disabled={generatingCertId === eid}
                                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 disabled:opacity-60"
                              >
                                {generatingCertId === eid ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><FileText className="w-3.5 h-3.5" /> Generate</>}
                              </button>
                            ) : (
                              <span className="text-xs text-gray-500">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
