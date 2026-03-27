"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Award, Eye, Loader2, RefreshCw, Download, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

/* -------------------- Types -------------------- */

interface User {
  id?: string;
  _id?: string;
  uuid?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email: string;
  role?: string;
  roles?: string[];
}

interface Course {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
  description?: string;
}

interface Enrollment {
  id?: string;
  _id?: string;
  enrollment_id?: string;
  user?: User | string;
  user_id?: string;
  student_id?: string;
  course?: Course | string;
  course_id?: string;
  courses?: Course;
  certificateIssued?: boolean;
  certificate_issued?: boolean;
  issueDate?: string;
  issue_date?: string;
  certificateNumber?: string;
  certificate_number?: string;
  certificateUrl?: string;
  certificate_url?: string;
}

interface StudentRow {
  userId: string;
  userName: string;
  userEmail: string;
  enrollments: {
    enrollmentId: string;
    courseId: string;
    courseName: string;
    certificateIssued: boolean;
    issueDate?: string;
    certificateNumber?: string;
    certificateUrl?: string;
  }[];
}

/* -------------------- Helpers -------------------- */

const safeParseJson = async (res: Response) => {
  try { return await res.json(); }
  catch {
    try { return await res.text(); }
    catch { return {}; }
  }
};
const parseError = (data: any) => {
  if (!data) return "Unknown error";
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  if (data.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail))
      return data.detail.map((d: any) => d.msg || d.message || JSON.stringify(d)).join(", ");
    if (data.detail.msg) return data.detail.msg;
  }
  if (data.error) return typeof data.error === "string" ? data.error : JSON.stringify(data.error);
  return JSON.stringify(data);
};
const extractUserId = (user: any): string | null => {
  if (typeof user === "string") return user;
  if (!user) return null;
  return user.id || user._id || user.uuid || null;
};
const extractCourse = (course: any): { id: string; name: string } | null => {
  if (!course) return null;
  if (typeof course === "string") return { id: course, name: course };
  const id = course.id || course._id || null;
  const name = course.title || course.name || id || "Unknown Course";
  return id ? { id, name } : null;
};
const extractEnrollmentId = (enrollment: any): string | null => {
  if (!enrollment) return null;
  return (
    enrollment.id ||
    enrollment._id ||
    enrollment.enrollment_id ||
    enrollment.enrollmentId ||
    null
  );
};
const isStudent = (user: User): boolean => {
  const role = user.role || "";
  const roles = user.roles || [];
  const roleStr = role.toString().toLowerCase();
  const hasStudentRole = roles.some(r => r.toLowerCase() === "student" || r.toLowerCase() === "learner");
  return roleStr === "student" || roleStr === "learner" || hasStudentRole;
};

// Inline badges for status/certificate
const StatusBadge = ({ status }: { status: "Active" | "Inactive" }) => {
  const base = "px-3 py-1 text-sm rounded-full font-medium";
  return status === "Active" ?
    <span className={`${base} bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300`}>Active</span> :
    <span className={`${base} bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300`}>Inactive</span>;
};

const CertBadge = ({ issued }: { issued: boolean }) => {
  const base = "px-2 py-1 text-xs rounded-full font-medium";
  return issued
    ? <span className={`${base} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300`}>Certified</span>
    : <span className={`${base} bg-gray-100 text-gray-600 dark:bg-gray-700/80 dark:text-gray-400`}>Pending</span>;
};

/* -------------------- Modal for Viewing Certificates -------------------- */

function CertificateModalByEnrollmentId({
  open,
  enrollmentId,
  onClose,
}: {
  open: boolean;
  enrollmentId: string | null;
  onClose: () => void;
}) {
  const [certificate, setCertificate] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !enrollmentId) {
      setCertificate(null); setApiError(null); setLoading(false);
      return;
    }

    const fetchCertificate = async () => {
      setLoading(true); setApiError(null); setCertificate(null);
      try {
        const endpoint = `${BACKEND_URL?.replace(/\/+$/, "")}/view/${encodeURIComponent(enrollmentId)}`;
        const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
        const headers: HeadersInit = { "accept": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch(endpoint, { headers });
        if (!res.ok) { const data = await safeParseJson(res); throw new Error(parseError(data)); }
        const data = await safeParseJson(res);
        let cert: any = null;
        if (data && data.certificate) cert = data.certificate;
        else if (Array.isArray(data)) cert = data[0];
        else if (data.data && Array.isArray(data.data)) cert = data.data[0];
        else if (data) cert = data;
        if (!cert ||
          (!cert.certificate_number && !cert.issue_date && !cert.student_id && !cert.enrollment_id && !cert.course_id && !cert.student_name)
        ) throw new Error("No certificate data found for this enrollment.");
        setCertificate(cert);
      } catch (e: any) {
        setApiError(e.message || "Failed to fetch certificate information.");
      } finally { setLoading(false); }
    };

    fetchCertificate();
  }, [open, enrollmentId]);

  if (!open || !enrollmentId) return null;

  // Helper for label/value rows
  function CertRow({ label, value }: { label: string; value: any }) {
    return (
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-sm text-gray-900 dark:text-white break-words text-right">{value ?? "—"}</span>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="">
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Award className="w-6 h-6 text-yellow-600" />
            Certificate of Completion
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-3">
          {loading ? (
            <div className="flex items-center justify-center py-8 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Loading certificate...</span>
            </div>
          ) : apiError ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg p-3">
              {apiError}
            </div>
          ) : certificate ? (
            <div className="border rounded-md shadow p-4 bg-white dark:bg-gray-950 space-y-3">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">
                {certificate.student_name || certificate.studentName || certificate.name || "Student"}
              </div>
              <div className="text-gray-600 dark:text-gray-400">
                {certificate.course_name || certificate.courseName || ""}
              </div>
              <div className="border-t pt-3 space-y-2">
                <CertRow
                  label="Certificate No:"
                  value={
                    certificate.certificate_number ||
                    certificate.certificateNumber ||
                    certificate.cert_number
                  }
                />
                <CertRow
                  label="Issue Date:"
                  value={
                    certificate.issue_date || certificate.issueDate
                      ? new Date(
                        certificate.issue_date || certificate.issueDate
                      ).toLocaleDateString()
                      : "—"
                  }
                />
                <CertRow label="Student ID:" value={certificate.student_id} />
                <CertRow label="Course ID:" value={certificate.course_id} />
                {certificate.certificate_url && (
                  <div className="pt-2">
                    <Button
                      onClick={() =>
                        window.open(certificate.certificate_url, "_blank")
                      }
                      className="w-full"
                      variant="outline"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Certificate
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">No certificate details found.</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------- Main Page -------------------- */

const PAGE_SIZE = 10;

interface CertificateData {
  id: string;
  student_id: string;
  enrollment_id: string;
  course_id: string;
  certificate_number: string;
  issue_date: string;
  created_at: string;
  student_name: string;
}

export default function GenerateCertificate() {
  const [studentRows, setStudentRows] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "enrolled" | "not_enrolled" | "certified" | "pending">("all");
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);
  const [showCertModal, setShowCertModal] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [certificatesMap, setCertificatesMap] = useState<Map<string, CertificateData>>(new Map());

  // Fetching & filtering is unchanged from previous
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required");
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        accept: "application/json",
      };
      
      // Fetch all certificates from the new API endpoint
      let certificatesData: CertificateData[] = [];
      try {
        const certRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/all`, { headers });
        if (certRes.ok) {
          const certResponse = await safeParseJson(certRes);
          if (certResponse && certResponse.certificates && Array.isArray(certResponse.certificates)) {
            certificatesData = certResponse.certificates;
            // Create a map for quick lookup by enrollment_id
            const certMap = new Map<string, CertificateData>();
            certificatesData.forEach(cert => {
              certMap.set(cert.enrollment_id, cert);
            });
            setCertificatesMap(certMap);
          }
        }
      } catch (e) {
        console.log("Warning: Could not fetch certificates from API", e);
      }

      // Fetch students/users & courses, then enrollments
      const usersRes = await fetch(`${BACKEND_URL}/admin/users`, { headers });
      const usersData = await safeParseJson(usersRes);
      if (!usersRes.ok) throw new Error(parseError(usersData));
      const allUsers: User[] = Array.isArray(usersData)
        ? usersData
        : usersData.users || usersData.data || [];
      const students = allUsers.filter(isStudent);
      let enrollments: Enrollment[] = [];
      let coursesRes: Response | null = null;
      let courses: Course[] = [];
      try {
        coursesRes = await fetch(`${BACKEND_URL}/courses`, { headers });
        const coursesData = await safeParseJson(coursesRes);
        if (coursesRes.ok) {
          courses = Array.isArray(coursesData)
            ? coursesData
            : coursesData.courses || coursesData.data || [];
        }
      } catch {}
      if (courses && courses.length > 0) {
        const allEnrollments = await Promise.all(
          courses.map(async (course: Course) => {
            if (!course.id) return [];
            try {
              const enrollRes = await fetch(
                `${BACKEND_URL}/teacher/course/${course.id}/enrollments`,
                { headers }
              );
              if (enrollRes.ok) {
                const enrollData = await safeParseJson(enrollRes);
                const courseEnrollments = Array.isArray(enrollData)
                  ? enrollData
                  : enrollData.enrollments || enrollData.data || [];
                return (courseEnrollments as Enrollment[]).map((enr) => ({
                  ...enr,
                  course: enr.course || { id: course.id, name: course.title || course.name },
                  course_id: enr.course_id || course.id,
                }));
              }
            } catch {}
            return [];
          })
        );
        enrollments = allEnrollments.flat();
      }
      // Map enrollments by user ID for lookup
      const enrollmentsByUser = new Map<string, Enrollment[]>();
      enrollments.forEach((enr) => {
        const userId =
          extractUserId(enr.user) ||
          enr.user_id ||
          enr.student_id ||
          (enr as any).profiles?.id;
        if (!userId) return;
        if (!enrollmentsByUser.has(userId)) {
          enrollmentsByUser.set(userId, []);
        }
        enrollmentsByUser.get(userId)!.push(enr);
      });
      const rows: StudentRow[] = students.map((student) => {
        const userId = extractUserId(student);
        if (!userId) return null;
        const userEnrollments = enrollmentsByUser.get(userId) || [];
        const userName =
          student.name ||
          `${student.first_name || ""} ${student.last_name || ""}`.trim() ||
          student.email ||
          "Student";
        return {
          userId,
          userName,
          userEmail: student.email,
          enrollments: userEnrollments
            .map((enr) => {
              const course = extractCourse(
                enr.course || { id: enr.course_id, name: enr.course_id }
              );
              if (!course) return null;
              const enrollmentId = extractEnrollmentId(enr);
              if (!enrollmentId) return null;
              
              // Check if certificate exists in the API data
              const apiCert = certificatesData.find(cert => cert.enrollment_id === enrollmentId);
              const hasCertificate = apiCert || !!(enr.certificateIssued || enr.certificate_issued);
              
              return {
                enrollmentId,
                courseId: course.id,
                courseName: course.name,
                certificateIssued: hasCertificate,
                issueDate: apiCert?.issue_date || enr.issueDate || enr.issue_date,
                certificateNumber: apiCert?.certificate_number || enr.certificateNumber || enr.certificate_number,
                certificateUrl: enr.certificateUrl || enr.certificate_url,
              };
            })
            .filter(Boolean) as StudentRow["enrollments"],
        };
      }).filter(Boolean) as StudentRow[];

      setStudentRows(rows);
      setCurrentPage(1);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredStudents = useMemo(() => {
    const q = search.toLowerCase();
    return studentRows.filter((s) => {
      if (filter === "enrolled" && s.enrollments.length === 0) return false;
      if (filter === "not_enrolled" && s.enrollments.length > 0) return false;
      if (filter === "certified" && !s.enrollments.some(e => e.certificateIssued)) return false;
      if (filter === "pending" && !s.enrollments.some(e => !e.certificateIssued)) return false;
      const matchesSearch =
        s.userName.toLowerCase().includes(q) ||
        s.userEmail.toLowerCase().includes(q) ||
        s.enrollments.some((e) => e.courseName.toLowerCase().includes(q));
      return matchesSearch;
    });
  }, [studentRows, search, filter]);
  const totalFiltered = filteredStudents.length;
  const totalPages = Math.ceil(totalFiltered / PAGE_SIZE);
  const paginatedStudents = useMemo(() => {
    const from = (currentPage - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE;
    return filteredStudents.slice(from, to);
  }, [filteredStudents, currentPage]);
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, filter, studentRows]);

  const handleGenerate = async (enrollmentId: string, studentId: string) => {
    setActionLoadingId(enrollmentId);
    setErrorMsg(""); setSuccessMsg("");
    try {
      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required");

      let res: Response | null = null;
      try {
        res = await fetch(`${BACKEND_URL}/generate/${enrollmentId}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      } catch {}
      if (!res || !res.ok) {
        try {
          res = await fetch(`${BACKEND_URL}/certificates/generate/${enrollmentId}`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        } catch {}
      }
      if (!res || !res.ok) {
        const data = await safeParseJson(res);
        throw new Error(parseError(data) || "Failed to generate certificate");
      }
      const data = await safeParseJson(res);
      setStudentRows((prev) =>
        prev.map((student) => {
          if (student.userId !== studentId) return student;
          return {
            ...student,
            enrollments: student.enrollments.map((enr) =>
              enr.enrollmentId === enrollmentId
                ? {
                  ...enr,
                  certificateIssued: true,
                  issueDate: data.issueDate || data.issue_date || new Date().toISOString(),
                  certificateNumber: data.certificateNumber || data.certificate_number,
                  certificateUrl: data.certificateUrl || data.certificate_url,
                }
                : enr
            ),
          };
        })
      );
      setSuccessMsg("Certificate generated successfully!");
      setSelectedEnrollmentId(enrollmentId);
      setShowCertModal(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate certificate");
    } finally {
      setActionLoadingId(null);
    }
  };

  // UI
  return (
    <div className="max-w-7xl mx-auto">
      {/* Stats Header Row */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700 rounded-lg shadow-sm mb-8 p-6">
  {/* Stats Row */}
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-6 flex-1">
      <div className="flex items-center gap-2">
        <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
          <p className="text-lg font-bold text-gray-900 dark:text-white">{studentRows.length}</p>
        </div>
      </div>
      
      <div className="h-10 w-px bg-gray-300 dark:bg-gray-600" />
      
      <div className="flex items-center gap-2">
        <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Enrolled</p>
          <p className="text-lg font-bold text-green-600 dark:text-green-400">
            {studentRows.filter(s => s.enrollments.length > 0).length}
          </p>
        </div>
      </div>
      
      <div className="h-10 w-px bg-gray-300 dark:bg-gray-600" />
      
      <div className="flex items-center gap-2">
        <Award className="w-5 h-5 text-amber-600 dark:text-yellow-400" />
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Certificates</p>
          <p className="text-lg font-bold text-amber-600 dark:text-yellow-400">
            {studentRows.reduce((acc, s) =>
              acc + s.enrollments.filter(e => e.certificateIssued).length, 0
            )}
          </p>
        </div>
      </div>
      
      <div className="h-10 w-px bg-gray-300 dark:bg-gray-600" />
      
      <div className="flex items-center gap-2">
        <Award className="w-5 h-5 text-gray-500 dark:text-gray-300" />
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
          <p className="text-lg font-bold text-gray-600 dark:text-gray-300">
            {studentRows.reduce(
              (acc, s) => acc + s.enrollments.filter(e => !e.certificateIssued).length, 0
            )}
          </p>
        </div>
      </div>
    </div>
    <div className="relative w-64 flex-shrink-0 right-10">
      <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 text-gray-400 pointer-events-none" />
      <Input
        placeholder="Search students..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full pl-8 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        type="search"
        aria-label="Search students"
      />
    </div>
    <select
      value={filter}
      onChange={e => setFilter(e.target.value as any)}
      className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 whitespace-nowrap right-4"
    >
      <option value="all">All</option>
      <option value="enrolled">Active</option>
      <option value="not_enrolled">Inactive</option>
      <option value="certified">Has Certificates</option>
      <option value="pending">Pending Certificates</option>
    </select>
    
    <Button
      onClick={fetchData}
      variant="outline"
      className="flex items-center gap-2 whitespace-nowrap"
      disabled={loading}
    >
      <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
      Refresh
    </Button>
  </div>

  {/* Filter Row - Now in one line */}
    
    
    
  </div>
      {/* Alerts */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 rounded-lg p-4 flex items-start gap-3 mb-5">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">{errorMsg}</div>
        </div>
      )}
      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400 rounded-lg p-4 flex items-start gap-3 mb-5">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">{successMsg}</div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)]">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0 z-10">
              <tr className="border-b border-gray-200 dark:border-gray-600">
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Name</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Email</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Status</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Enrollments</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-300 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    <div className="mt-4 text-gray-600 dark:text-gray-400">Loading students...</div>
                  </td>
                </tr>
              ) : paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500 dark:text-gray-400">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    No students found matching your criteria
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((student) => {
                  const isActive = student.enrollments.length > 0;
                  return (
                    <tr key={student.userId} className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="p-3 text-gray-800 dark:text-gray-200 font-medium whitespace-nowrap">
                        {student.userName}
                      </td>
                      <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{student.userEmail}</td>
                      <td className="p-3 whitespace-nowrap">
                        <StatusBadge status={isActive ? "Active" : "Inactive"} />
                      </td>
                      <td className="p-3 min-w-[200px]">
                        {student.enrollments.length === 0 ? (
                          <span className="text-sm text-gray-400">—</span>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {student.enrollments.map((enr) => (
                              <div key={enr.enrollmentId} className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-gray-900 dark:text-white truncate">
                                    {enr.courseName}
                                  </span>
                                  <CertBadge issued={!!enr.certificateIssued} />
                                </div>
                                <span className="block text-xs text-gray-600 dark:text-gray-300">
                                  {enr.enrollmentId && enr.certificateNumber
                                    ? `#${enr.certificateNumber}`
                                    : enr.enrollmentId}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 min-w-[170px]">
                        {student.enrollments.length === 0 ? (
                          <span className="text-sm text-gray-400">—</span>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {student.enrollments.map((enr) => (
                              <div key={enr.enrollmentId} className="flex">
                                {enr.certificateIssued ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedEnrollmentId(enr.enrollmentId);
                                      setShowCertModal(true);
                                    }}
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    View
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleGenerate(enr.enrollmentId, student.userId)
                                    }
                                    disabled={actionLoadingId === enr.enrollmentId}
                                  >
                                    {actionLoadingId === enr.enrollmentId ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating...
                                      </>
                                    ) : (
                                      <>
                                        <Award className="w-4 h-4 mr-2" />
                                        Generate
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 py-4 bg-white dark:bg-gray-800">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span>
              Page {currentPage} of {totalPages}
              <span className="ml-3 text-gray-400 text-xs">
                ({totalFiltered} students)
              </span>
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      <CertificateModalByEnrollmentId
        open={showCertModal}
        enrollmentId={selectedEnrollmentId}
        onClose={() => setShowCertModal(false)}
      />
    </div>
  );
}