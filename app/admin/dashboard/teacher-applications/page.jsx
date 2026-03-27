"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCheck,
  Mail,
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
  Users,
  TrendingUp,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const MotionTableRow = motion(TableRow);

export default function TeacherApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [teacherUsers, setTeacherUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [approvingEmail, setApprovingEmail] = useState("");
  const [rejectingEmail, setRejectingEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const teachersFetchedRef = useRef(false);

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}/admin/teachers`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (!response.ok) return;
      const data = await response.json();
      setTeacherUsers(Array.isArray(data) ? data : data.data && Array.isArray(data.data) ? data.data : []);
    } catch (e) {}
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) { setError("No access token found. Please login again."); setLoading(false); return; }
      const url = statusFilter === "all"
        ? `${API_BASE_URL}/admin/teacher-applications`
        : `${API_BASE_URL}/admin/teacher-applications?status=${statusFilter}`;
      const response = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (response.status === 401 || response.status === 403) { setError("Unauthorized access. Please login again."); setLoading(false); return; }
      if (!response.ok) {
        const e = await response.json().catch(() => ({}));
        setError(e.detail || e.message || `Failed to fetch applications: ${response.status}`);
        setLoading(false); return;
      }
      const data = await response.json();
      let arr = [];
      if (Array.isArray(data)) arr = data;
      else if (data.applications && Array.isArray(data.applications)) arr = data.applications;
      else if (data.data && Array.isArray(data.data)) arr = data.data;
      setApplications(arr);
    } catch (err) {
      setError(err.message || "Network error. Please check your connection.");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchApplications(); }, [statusFilter]);
  useEffect(() => {
    if (!teachersFetchedRef.current) { teachersFetchedRef.current = true; fetchTeachers(); }
  }, []);

  const isUserApprovedTeacher = (email) =>
    !!teacherUsers?.find((t) => t.email?.toLowerCase() === email?.toLowerCase());

  // Resolve the canonical status for an application.
  // Priority: if the user is in the teachers list → "approved"
  // Otherwise trust app.status directly; fall back to "pending".
  const getAppStatus = (application) => {
    if (isUserApprovedTeacher(application.email)) return "approved";
    const s = (application.status || "").toLowerCase().trim();
    if (s === "approved" || s === "rejected" || s === "pending") return s;
    return "pending";
  };

  const filteredApplications = applications.filter((app) =>
    searchTerm === "" ||
    app.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getExperienceLevel = (years) => {
    if (years === 0) return "No exp.";
    if (years <= 1) return "0–1 yrs";
    if (years <= 3) return "1–3 yrs";
    if (years <= 5) return "3–5 yrs";
    if (years <= 10) return "5–10 yrs";
    return "10+ yrs";
  };

  const getExperienceFull = (years) => {
    if (years === 0) return "No experience";
    if (years <= 1) return "0–1 years";
    if (years <= 3) return "1–3 years";
    if (years <= 5) return "3–5 years";
    if (years <= 10) return "5–10 years";
    return "10+ years";
  };

  const approveTeacher = async (email) => {
    try {
      setApprovingEmail(email); setError(""); setSuccessMessage("");
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) { setError("No access token found."); return; }
      const response = await fetch(`${API_BASE_URL}/admin/approve-teacher?email=${encodeURIComponent(email)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (response.status === 401 || response.status === 403) { setError("Unauthorized access."); return; }
      const data = await response.json();
      if (response.ok) {
        setApplications((p) => p.map((a) => a.email === email ? { ...a, status: "approved" } : a));
        if (selectedApplication?.email === email) setSelectedApplication((p) => ({ ...p, status: "approved" }));
        setSuccessMessage(`Teacher ${email} approved successfully!`);
        setTimeout(() => setSuccessMessage(""), 5000);
        setViewDialogOpen(false); setSelectedApplication(null);
        await fetchTeachers(); await fetchApplications();
      } else { setError(data.detail || data.message || "Failed to approve teacher"); }
    } catch (err) { setError(err.message || "Network error."); }
    finally { setApprovingEmail(""); }
  };

  const rejectTeacher = async (email) => {
    if (!confirm(`Reject application from ${email}?`)) return;
    try {
      setRejectingEmail(email); setError(""); setSuccessMessage("");
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) { setError("No access token found."); return; }
      const response = await fetch(`${API_BASE_URL}/admin/reject-teacher?email=${encodeURIComponent(email)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (response.status === 401 || response.status === 403) { setError("Unauthorized access."); return; }
      const data = await response.json();
      if (response.ok) {
        setApplications((p) => p.map((a) => a.email === email ? { ...a, status: "rejected" } : a));
        if (selectedApplication?.email === email) setSelectedApplication((p) => ({ ...p, status: "rejected" }));
        setSuccessMessage(`Application from ${email} rejected.`);
        setTimeout(() => setSuccessMessage(""), 5000);
        setViewDialogOpen(false); setSelectedApplication(null);
        await fetchTeachers(); await fetchApplications();
      } else { setError(data.detail || data.message || "Failed to reject application"); }
    } catch (err) { setError(err.message || "Network error."); }
    finally { setRejectingEmail(""); }
  };

  const stats = {
    total: applications.length,
    pending:  applications.filter((a) => getAppStatus(a) === "pending").length,
    approved: applications.filter((a) => getAppStatus(a) === "approved").length,
    rejected: applications.filter((a) => getAppStatus(a) === "rejected").length,
  };

  const statusConfig = {
    approved: { label: "Approved", icon: CheckCircle, bg: "bg-emerald-50 dark:bg-emerald-950/40", text: "text-emerald-700 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-800", dot: "bg-emerald-500" },
    rejected: { label: "Rejected", icon: XCircle, bg: "bg-red-50 dark:bg-red-950/40", text: "text-red-700 dark:text-red-400", border: "border-red-200 dark:border-red-800", dot: "bg-red-500" },
    pending: { label: "Pending", icon: Clock, bg: "bg-amber-50 dark:bg-amber-950/40", text: "text-amber-700 dark:text-amber-400", border: "border-amber-200 dark:border-amber-800", dot: "bg-amber-400" },
  };

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative mx-auto w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100 dark:border-blue-900" />
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 tracking-wide">Loading applications…</p>
        </div>
      </div>
    );
  }

  if (error && applications.length === 0) {
    return (
      <div className="flex min-h-[500px] items-center justify-center p-6">
        <div className="text-center max-w-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Failed to load</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{error}</p>
          </div>
          <Button onClick={fetchApplications} className="bg-blue-600 hover:bg-blue-700 text-white">
            <RefreshCw className="w-4 h-4 mr-2" />Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { key: "total",    label: "Total",    value: stats.total,    icon: Users,        color: "blue"   },
          { key: "pending",  label: "Pending",  value: stats.pending,  icon: Clock,        color: "amber"  },
          { key: "approved", label: "Approved", value: stats.approved, icon: CheckCircle,  color: "emerald"},
          { key: "rejected", label: "Rejected", value: stats.rejected, icon: XCircle,      color: "red"    },
        ].map(({ key, label, value, icon: Icon, color }) => {
          const palette = {
            blue:    { card: "bg-blue-50/70 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900",    num: "text-blue-700 dark:text-blue-300",    sub: "text-blue-500 dark:text-blue-500",    ico: "text-blue-400 dark:text-blue-600",    ring: "bg-blue-100 dark:bg-blue-900/50" },
            amber:   { card: "bg-amber-50/70 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900",   num: "text-amber-700 dark:text-amber-300",   sub: "text-amber-500 dark:text-amber-500",   ico: "text-amber-400 dark:text-amber-600",   ring: "bg-amber-100 dark:bg-amber-900/50" },
            emerald: { card: "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900", num: "text-emerald-700 dark:text-emerald-300", sub: "text-emerald-500 dark:text-emerald-500", ico: "text-emerald-400 dark:text-emerald-600", ring: "bg-emerald-100 dark:bg-emerald-900/50" },
            red:     { card: "bg-red-50/70 dark:bg-red-950/30 border-red-100 dark:border-red-900",       num: "text-red-700 dark:text-red-300",       sub: "text-red-500 dark:text-red-500",       ico: "text-red-400 dark:text-red-600",       ring: "bg-red-100 dark:bg-red-900/50" },
          }[color];
          return (
            <motion.div key={key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ["total","pending","approved","rejected"].indexOf(key) * 0.06 }}>
              <Card className={`border ${palette.card} shadow-none`}>
                <CardContent className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`text-[11px] font-semibold uppercase tracking-wider ${palette.sub}`}>{label}</p>
                    <p className={`text-2xl font-bold leading-tight mt-0.5 ${palette.num}`}>{value}</p>
                  </div>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${palette.ring}`}>
                    <Icon className={`w-4.5 h-4.5 ${palette.ico}`} size={18} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* ── Alerts ── */}
      <AnimatePresence>
        {error && (
          <motion.div key="err" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            <div className="flex items-center gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span>{error}</span></div>
            <button onClick={() => setError("")} className="flex-shrink-0 hover:opacity-70"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
        {successMessage && (
          <motion.div key="ok" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm">
            <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 flex-shrink-0" /><span>{successMessage}</span></div>
            <button onClick={() => setSuccessMessage("")} className="flex-shrink-0 hover:opacity-70"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Table Card ── */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <Input
                placeholder="Search name or email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-sm bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-900 transition-colors"
              />
            </div>
            {/* Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-gray-400 hidden sm:block flex-shrink-0" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 text-sm bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 w-full sm:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Right: count + refresh */}
          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 tabular-nums">
              {filteredApplications.length} result{filteredApplications.length !== 1 ? "s" : ""}
            </span>
            <Button variant="ghost" size="sm" onClick={() => { fetchApplications(); fetchTeachers(); }} disabled={loading}
              className="h-9 px-3 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
              <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Table */}
        {filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-3">
              <UserCheck className="w-7 h-7 text-gray-300 dark:text-gray-600" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">
              {searchTerm || statusFilter !== "all" ? "No results found" : "No applications yet"}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
              {searchTerm || statusFilter !== "all"
                ? "Try adjusting your search or filter"
                : "Applications will appear here once teachers apply"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-22rem)]">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800/90 backdrop-blur-sm">
                <TableRow className="hover:bg-transparent border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
                  {["Applicant", "Contact", "Languages", "Experience", "Status", ""].map((h, i) => (
                    <TableHead key={i} className={`text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 py-3 ${i === 5 ? "text-right" : ""}`}>
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplications.map((application, idx) => {
                  const status = getAppStatus(application);
                  const cfg = statusConfig[status] || statusConfig.pending;
                  const Icon = cfg.icon;
                  return (
                    <MotionTableRow
                      key={application.id || application.email}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                      className="border-gray-100 dark:border-gray-800 hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors group"
                    >
                      {/* Applicant */}
                      <TableCell className="py-3.5 pl-4 sm:pl-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {(application.first_name?.[0] || "?").toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {application.first_name} {application.last_name}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[160px]">
                              {application.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Contact */}
                      <TableCell className="py-3.5">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                            <Mail className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate max-w-[150px]">{application.email}</span>
                          </div>
                          {application.mobile_no && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                              <Phone className="w-3 h-3 flex-shrink-0" />
                              <span>{application.mobile_no}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>

                      {/* Languages */}
                      <TableCell className="py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {application.languages_mastered?.length > 0 ? (
                            <>
                              {application.languages_mastered.slice(0, 3).map((lang, i) => (
                                <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border border-violet-100 dark:border-violet-900">
                                  {lang}
                                </span>
                              ))}
                              {application.languages_mastered.length > 3 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                  +{application.languages_mastered.length - 3}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </div>
                      </TableCell>

                      {/* Experience */}
                      <TableCell className="py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                          <TrendingUp className="w-3.5 h-3.5 text-gray-400" />
                          {getExperienceLevel(application.teaching_experience || 0)}
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                      </TableCell>

                      {/* Action */}
                      <TableCell className="py-3.5 pr-4 sm:pr-5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelectedApplication(application); setViewDialogOpen(true); }}
                          className="h-8 px-3 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1.5" />
                          View
                        </Button>
                      </TableCell>
                    </MotionTableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* ── Detail Dialog ── */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-2xl p-0">
          {selectedApplication && (() => {
            const status = getAppStatus(selectedApplication);
            const cfg = statusConfig[status] || statusConfig.pending;
            const SIcon = cfg.icon;
            return (
              <>
                {/* Dialog top strip */}
                <div className="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                      {(selectedApplication.first_name?.[0] || "?").toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <DialogTitle className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                        {selectedApplication.first_name} {selectedApplication.last_name}
                      </DialogTitle>
                      <DialogDescription className="text-sm text-gray-500 mt-0.5 truncate">
                        {selectedApplication.email}
                      </DialogDescription>
                      <span className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Detail fields */}
                <div className="px-6 py-5 space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">First Name</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedApplication.first_name || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Last Name</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedApplication.last_name || "—"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email</p>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{selectedApplication.email}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Mobile</p>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>{selectedApplication.mobile_no || "Not provided"}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Languages Mastered</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedApplication.languages_mastered?.length > 0 ? (
                        selectedApplication.languages_mastered.map((lang, i) => (
                          <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border border-violet-100 dark:border-violet-900">
                            {lang}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-400">No languages specified</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Experience</p>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <TrendingUp className="w-3.5 h-3.5 text-gray-400" />
                        {getExperienceFull(selectedApplication.teaching_experience || 0)}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Timezone</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{selectedApplication.timezone || "Not specified"}</p>
                    </div>
                  </div>
                </div>

                {/* Footer actions */}
                <div className="px-6 pb-6 flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <Button variant="ghost" onClick={() => { setViewDialogOpen(false); setSelectedApplication(null); }}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    Close
                  </Button>
                  {status === "pending" && (
                    <>
                      <Button
                        onClick={() => rejectTeacher(selectedApplication.email)}
                        disabled={approvingEmail === selectedApplication.email || rejectingEmail === selectedApplication.email}
                        variant="outline"
                        className="text-sm border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 gap-2"
                      >
                        {rejectingEmail === selectedApplication.email
                          ? <><Loader2 className="w-4 h-4 animate-spin" />Rejecting…</>
                          : <><XCircle className="w-4 h-4" />Reject</>}
                      </Button>
                      <Button
                        onClick={() => approveTeacher(selectedApplication.email)}
                        disabled={approvingEmail === selectedApplication.email || rejectingEmail === selectedApplication.email}
                        className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                      >
                        {approvingEmail === selectedApplication.email
                          ? <><Loader2 className="w-4 h-4 animate-spin" />Approving…</>
                          : <><CheckCircle className="w-4 h-4" />Approve</>}
                      </Button>
                    </>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}