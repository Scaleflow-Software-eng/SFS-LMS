"use client";
import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL  || "http://localhost:9020/api/v1";
const getToken = () => (typeof window !== "undefined" ? localStorage.getItem("access_token") || "" : "");

// ─── API HELPERS ──────────────────────────────────────────────────────────────
const api = {
  get: (path) =>
    fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" },
    }).then((r) => r.json()),
  post: (path, body) =>
    fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json()),
  delete: (path) =>
    fetch(`${API_BASE}${path}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" },
    }).then((r) => r.json()),
};

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = {
  License: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
      <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /><line x1="12" y1="12" x2="12" y2="16" /><line x1="10" y1="14" x2="14" y2="14" />
    </svg>
  ),
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Video: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
      <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" />
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ChevronRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  Link: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ toasts, remove }) {
  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border ${
            t.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : t.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          {t.type === "success" ? <Icon.Check /> : t.type === "error" ? <Icon.X /> : null}
          {t.message}
          <button onClick={() => remove(t.id)} className="ml-2 opacity-50 hover:opacity-100"><Icon.X /></button>
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((message, type = "info") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  const remove = useCallback((id) => setToasts((p) => p.filter((t) => t.id !== id)), []);
  return { toasts, toast: add, remove };
}

// ─── REUSABLE COMPONENTS ──────────────────────────────────────────────────────
function StatCard({ label, value, sub, color }) {
  const colors = {
    blue: "bg-blue-50 border-blue-100 text-blue-600",
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
    amber: "bg-amber-50 border-amber-100 text-amber-600",
    rose: "bg-rose-50 border-rose-100 text-rose-600",
  };
  return (
    <div className={`rounded-2xl border p-5 ${colors[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-widest opacity-60 mb-1">{label}</p>
      <p className="text-3xl font-black">{value}</p>
      {sub && <p className="text-xs mt-1 opacity-60">{sub}</p>}
    </div>
  );
}

function CapacityBar({ current, max }) {
  const pct = Math.min((current / max) * 100, 100);
  const color = pct >= 100 ? "bg-rose-400" : pct >= 75 ? "bg-amber-400" : "bg-emerald-400";
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span>{current}/{max} teachers</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Badge({ children, color = "slate" }) {
  const map = {
    slate: "bg-slate-100 text-slate-600",
    emerald: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[color]}`}>
      {children}
    </span>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 border border-slate-100">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <Icon.X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
      <input
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
        {...props}
      />
    </div>
  );
}

function SelectField({ label, children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
      <select
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {desc && <p className="text-xs text-slate-400">{desc}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-colors duration-200 ${value ? "bg-blue-500" : "bg-slate-200"}`}
      >
        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 mx-0.5 ${value ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", size = "md", loading, className = "", type = "button", disabled }) {
  const base = "inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-150 disabled:opacity-50 cursor-pointer";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm",
    danger: "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200",
    ghost: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm",
  };
  return (
    <button type={type} onClick={onClick} disabled={loading || disabled} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : children}
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PAGE 1 — ADMIN DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
function AdminDashboard({ toast }) {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [preselectedLicId, setPreselectedLicId] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [newCap, setNewCap] = useState(4);
  const [addLoading, setAddLoading] = useState(false);

  const [teachers, setTeachers] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [assignEmail, setAssignEmail] = useState("");
  const [assignUUID, setAssignUUID] = useState("");
  const [assignLicId, setAssignLicId] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);
  
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  
  const [selectedTeacherCourses, setSelectedTeacherCourses] = useState([]);
  const [selectedTeacherCoursesLoading, setSelectedTeacherCoursesLoading] = useState(false);

  const fetchLicenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get("/zoom/admin/licenses");
      setLicenses(data.licenses || []);
    } catch {
      toast("Failed to fetch licenses", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchTeachers = useCallback(async () => {
    setTeachersLoading(true);
    try {
      const data = await api.get("/zoom/teachers");
      setTeachers(data || []);
    } catch {
      toast("Failed to fetch teachers", "error");
    } finally {
      setTeachersLoading(false);
    }
  }, [toast]);

  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const data = await api.get("/courses/admin/all-with-teachers");
      setCourses(data.courses || []);
    } catch {
      toast("Failed to fetch courses", "error");
    } finally {
      setCoursesLoading(false);
    }
  }, [toast]);

  const getTeacherCourses = useCallback((teacherUUID) => {
    return courses.filter(course => course.teacher?.id === teacherUUID);
  }, [courses]);

  const fetchSelectedTeacherCourses = useCallback(async (teacherId) => {
    if (!teacherId) {
      setSelectedTeacherCourses([]);
      return;
    }
    setSelectedTeacherCoursesLoading(true);
    try {
      const data = await api.get(`/courses/assignment?teacher_id=${teacherId}`);
      setSelectedTeacherCourses(data.courses || []);
    } catch {
      toast("Failed to fetch teacher courses", "error");
      setSelectedTeacherCourses([]);
    } finally {
      setSelectedTeacherCoursesLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchLicenses(); }, [fetchLicenses]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const totalTeachers = licenses.reduce((s, l) => s + (l.current_count || 0), 0);
  const totalSlots = licenses.reduce((s, l) => s + (l.max_capacity || 0), 0);
  const fullLicenses = licenses.filter((l) => l.current_count >= l.max_capacity).length;

  const handleAddLicense = async () => {
    if (!newEmail) return toast("Email required", "error");
    setAddLoading(true);
    try {
      const res = await api.post("/zoom/admin/licenses", { zoom_email: newEmail, max_capacity: Number(newCap) });
      if (res.detail) throw new Error(typeof res.detail === "string" ? res.detail : JSON.stringify(res.detail));
      toast("License registered ✅", "success");
      setShowAddModal(false); setNewEmail(""); setNewCap(4);
      fetchLicenses();
    } catch (e) { toast(e.message || "Failed", "error"); }
    finally { setAddLoading(false); }
  };

  const handleAssign = async () => {
    if (!assignEmail || !assignUUID) return toast("Email and UUID required", "error");
    setAssignLoading(true);
    try {
      const body = { teacher_email: assignEmail, teacher_uuid: assignUUID };
      if (assignLicId) body.zoom_license_id = assignLicId;
      const res = await api.post("/zoom/admin/licenses/assign", body);
      if (res.detail) throw new Error(typeof res.detail === "string" ? res.detail : JSON.stringify(res.detail));
      toast(res.idempotent ? "Already assigned (no change)" : "Teacher assigned ✅", res.idempotent ? "info" : "success");
      setShowAssignModal(false); setAssignEmail(""); setAssignUUID(""); setAssignLicId(""); setPreselectedLicId("");
      fetchLicenses();
    } catch (e) { toast(e.message || "Failed", "error"); }
    finally { setAssignLoading(false); }
  };

  const handleUnassign = async (licenseId, email) => {
    if (!window.confirm(`Remove ${email} from this license?`)) return;
    try {
      const res = await api.delete(`/zoom/admin/licenses/${licenseId}/teachers/${encodeURIComponent(email)}`);
      if (res.detail) throw new Error(res.detail);
      toast("Teacher removed ✅", "success");
      fetchLicenses();
    } catch (e) { toast(e.message || "Failed", "error"); }
  };

  const openAssignModal = (licId = "") => {
    setPreselectedLicId(licId);
    setAssignLicId(licId);
    setAssignEmail("");
    setAssignUUID("");
    setSelectedTeacherCourses([]);
    setShowAssignModal(true);
    fetchTeachers();
  };

  const handleTeacherSelect = (teacherId) => {
    if (!teacherId) {
      setAssignEmail("");
      setAssignUUID("");
      setSelectedTeacherCourses([]);
      return;
    }
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
      setAssignEmail(teacher.email);
      setAssignUUID(teacher.id);
      fetchSelectedTeacherCourses(teacher.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">License Pool</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage shared Zoom licenses across teachers</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={fetchLicenses} size="sm"><Icon.Refresh />Refresh</Btn>
          <Btn variant="ghost" onClick={() => openAssignModal()} size="sm"><Icon.Users />Assign Teacher</Btn>
          <Btn onClick={() => setShowAddModal(true)} size="sm"><Icon.Plus />Add License</Btn>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Licenses" value={licenses.length} sub="Active pools" color="blue" />
        <StatCard label="Teachers Assigned" value={totalTeachers} sub={`of ${totalSlots} slots`} color="emerald" />
        <StatCard label="Slots Available" value={totalSlots - totalTeachers} sub="Ready to assign" color="amber" />
        <StatCard label="Full Licenses" value={fullLicenses} sub="At max capacity" color="rose" />
      </div>

      {/* Licenses */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : licenses.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-blue-400"><Icon.License /></div>
          <p className="font-semibold text-slate-600">No licenses yet</p>
          <p className="text-sm text-slate-400 mt-1">Add a Zoom host email to get started</p>
          <div className="mt-4"><Btn onClick={() => setShowAddModal(true)}><Icon.Plus />Add License</Btn></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {licenses.map((lic) => (
            <div key={lic.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500"><Icon.License /></div>
                    <div>
                      <p className="font-bold text-slate-800">{lic.zoom_email}</p>
                      <p className="text-xs text-slate-400 mt-0.5">ID: {lic.id?.slice(0, 8)}…</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge color={lic.current_count >= lic.max_capacity ? "rose" : lic.current_count > 0 ? "amber" : "emerald"}>
                      {lic.current_count >= lic.max_capacity ? "Full" : lic.current_count > 0 ? "Partial" : "Empty"}
                    </Badge>
                    <button
                      onClick={() => setExpandedId(expandedId === lic.id ? null : lic.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all duration-200"
                      style={{ transform: expandedId === lic.id ? "rotate(90deg)" : "rotate(0)" }}
                    >
                      <Icon.ChevronRight />
                    </button>
                  </div>
                </div>
                <div className="mt-4"><CapacityBar current={lic.current_count} max={lic.max_capacity} /></div>
              </div>

              {expandedId === lic.id && (
                <div className="border-t border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Assigned Teachers</p>
                  {(lic.teachers || []).length === 0 ? (
                    <p className="text-sm text-slate-400 py-2">No teachers assigned yet</p>
                  ) : (
                    <div className="space-y-2">
                      {lic.teachers.map((t) => {
                        const teacherCourses = getTeacherCourses(t.teacher_uuid);
                        return (
                          <div key={t.teacher_email} className="flex items-start justify-between bg-white rounded-xl px-3 py-2.5 border border-slate-100">
                            <div className="flex items-start gap-2.5 flex-1">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
                                {t.teacher_email?.[0]?.toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-700">{t.teacher_email}</p>
                                <p className="text-xs text-slate-400">{t.teacher_uuid?.slice(0, 12)}…</p>
                                {teacherCourses.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    <p className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                                      <Icon.Calendar />
                                      Assigned Courses ({teacherCourses.length})
                                    </p>
                                    <div className="space-y-1">
                                      {teacherCourses.map((course) => (
                                        <div key={course.id} className="flex items-start gap-1.5 text-xs text-slate-600 bg-blue-50 rounded-lg px-2 py-1.5">
                                          <span className="font-medium text-blue-700">•</span>
                                          <span className="flex-1">{course.title}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            <Btn variant="danger" size="sm" onClick={() => handleUnassign(lic.id, t.teacher_email)} className="shrink-0">
                              <Icon.Trash />Remove
                            </Btn>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {lic.current_count < lic.max_capacity && (
                    <div className="mt-3">
                      <Btn size="sm" onClick={() => openAssignModal(lic.id)}><Icon.Plus />Assign Teacher Here</Btn>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add License Modal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Register New License">
        <div className="space-y-4">
          <Input label="Zoom Host Email" type="email" placeholder="host@yourschool.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          <SelectField label="Max Capacity" value={newCap} onChange={(e) => setNewCap(e.target.value)}>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} teacher{n > 1 ? "s" : ""}</option>)}
          </SelectField>
          <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
            💡 Each Zoom Pro license can be shared by up to 4 teachers at a time.
          </div>
          <div className="flex gap-2 pt-1">
            <Btn variant="ghost" onClick={() => setShowAddModal(false)} className="flex-1">Cancel</Btn>
            <Btn onClick={handleAddLicense} loading={addLoading} className="flex-1">Register License</Btn>
          </div>
        </div>
      </Modal>

      {/* Assign Teacher Modal */}
      <Modal open={showAssignModal} onClose={() => { setShowAssignModal(false); setAssignLicId(""); setPreselectedLicId(""); setAssignEmail(""); setAssignUUID(""); setSelectedTeacherCourses([]); }} title="Assign Teacher to License">
        <div className="space-y-4">
          <SelectField 
            label="Select Teacher" 
            value={assignUUID} 
            onChange={(e) => handleTeacherSelect(e.target.value)}
            disabled={teachersLoading}
          >
            <option value="">-- Select a teacher --</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name} - {teacher.email}
              </option>
            ))}
          </SelectField>
          {teachersLoading && (
            <div className="flex items-center justify-center py-2">
              <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
          )}
          
          {/* Show selected teacher's courses */}
          {assignUUID && selectedTeacherCourses.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
              <p className="text-xs font-semibold text-blue-700 mb-2 flex items-center gap-1">
                <Icon.Calendar />
                Teacher's Assigned Courses ({selectedTeacherCourses.length})
              </p>
              <div className="space-y-1.5">
                {selectedTeacherCourses.map((course) => (
                  <div key={course.id} className="flex items-start gap-1.5 text-xs text-blue-700 bg-white rounded-lg px-2 py-1.5">
                    <span className="font-medium">•</span>
                    <span className="flex-1">{course.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {selectedTeacherCoursesLoading && (
            <div className="flex items-center justify-center py-3">
              <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
          )}
          
          <Input 
            label="Teacher Email (auto-filled)" 
            type="email" 
            placeholder="teacher@school.com" 
            value={assignEmail} 
            onChange={(e) => setAssignEmail(e.target.value)}
            disabled
          />
          <Input 
            label="Teacher UUID (auto-filled)" 
            placeholder="UUID from selected teacher" 
            value={assignUUID} 
            onChange={(e) => setAssignUUID(e.target.value)}
            disabled
          />
          <SelectField label="License (optional)" value={assignLicId} onChange={(e) => setAssignLicId(e.target.value)}>
            <option value="">Auto-pick (pack strategy)</option>
            {licenses.map((l) => (
              <option key={l.id} value={l.id} disabled={l.current_count >= l.max_capacity}>
                {l.zoom_email} ({l.current_count}/{l.max_capacity}){l.current_count >= l.max_capacity ? " — FULL" : ""}
              </option>
            ))}
          </SelectField>
          <div className="bg-amber-50 rounded-xl p-3 text-xs text-amber-700">
            ⚡ Auto-pick fills the most-used license first, keeping spare ones free.
          </div>
          <div className="flex gap-2 pt-1">
            <Btn variant="ghost" onClick={() => { setShowAssignModal(false); setAssignLicId(""); setPreselectedLicId(""); setAssignEmail(""); setAssignUUID(""); setSelectedTeacherCourses([]); }} className="flex-1">Cancel</Btn>
            <Btn onClick={handleAssign} loading={assignLoading} className="flex-1">Assign Teacher</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PAGE 2 — CREATE MEETING
// ══════════════════════════════════════════════════════════════════════════════
function TeacherCreateMeeting({ toast }) {
  const [form, setForm] = useState({
    topic: "", agenda: "", description: "", start_time: "",
    timezone: "Asia/Kolkata", duration: 60, type: 2,
    course_id: "", instructor_name: "", max_participants: "",
    password: "", default_password: true,
  });
  const [settings, setSettings] = useState({
    host_video: true, participant_video: true, join_before_host: false,
    mute_upon_entry: false, waiting_room: true, audio: "both", auto_recording: "cloud",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const setSetting = (k, v) => setSettings((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.topic) return toast("Topic is required", "error");
    setLoading(true);
    try {
      const body = {
        ...form,
        user_email: "placeholder@email.com", // backend uses JWT, not this
        duration: Number(form.duration),
        type: Number(form.type),
        max_participants: form.max_participants ? Number(form.max_participants) : null,
        settings,
      };
      if (!body.start_time) delete body.start_time;
      if (!body.password) delete body.password;
      if (!body.max_participants) delete body.max_participants;
      const res = await api.post("/zoom/teacher/meetings", body);
      if (res.detail) throw new Error(typeof res.detail === "string" ? res.detail : JSON.stringify(res.detail));
      setResult(res);
      toast("Meeting created ✅", "success");
    } catch (e) { toast(e.message || "Failed to create meeting", "error"); }
    finally { setLoading(false); }
  };

  if (result) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-800">Meeting Created ✅</h1>
          <Btn variant="ghost" onClick={() => setResult(null)}><Icon.Plus />New Meeting</Btn>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
          <p className="font-bold text-emerald-800 text-lg">{result.meeting_details?.topic}</p>
          <p className="text-sm text-emerald-600 mt-1">Meeting ID: {result.meeting_details?.meeting_id}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Meeting URLs</p>
            <a href={result.meeting_urls?.join_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Icon.Link />Join URL</a>
            <a href={result.meeting_urls?.start_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"><Icon.Link />Start URL (Host)</a>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule</p>
            <p className="text-sm text-slate-700"><span className="font-medium">Start:</span> {result.meeting_timing?.start_time || "Not scheduled"}</p>
            <p className="text-sm text-slate-700"><span className="font-medium">Duration:</span> {result.meeting_timing?.duration_minutes} min</p>
            <p className="text-sm text-slate-700"><span className="font-medium">Timezone:</span> {result.meeting_timing?.timezone}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">License Info</p>
          <p className="text-sm text-slate-700"><span className="font-medium">Zoom Host (License):</span> <span className="text-blue-600">{result.meeting_details?.zoom_host_email}</span></p>
          <p className="text-sm text-slate-700"><span className="font-medium">Your Account Email:</span> {result.meeting_details?.teacher_email}</p>
          <p className="text-sm text-slate-700"><span className="font-medium">Password:</span> {result.meeting_settings?.password || "—"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-800">Create Meeting</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your assigned Zoom license will be used automatically</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Meeting Details</p>
            <Input label="Topic *" placeholder="Python Basics Class" value={form.topic} onChange={(e) => set("topic", e.target.value)} />
            <Input label="Agenda" placeholder="What we'll cover today..." value={form.agenda} onChange={(e) => set("agenda", e.target.value)} />
            <Input label="Description" placeholder="Additional notes..." value={form.description} onChange={(e) => set("description", e.target.value)} />
            <Input label="Instructor Name" placeholder="Your name" value={form.instructor_name} onChange={(e) => set("instructor_name", e.target.value)} />
            <Input label="Course ID" placeholder="Optional — link to a course" value={form.course_id} onChange={(e) => set("course_id", e.target.value)} />
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule</p>
            <Input label="Start Time" type="datetime-local" value={form.start_time} onChange={(e) => set("start_time", e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Duration (min)" type="number" min={1} value={form.duration} onChange={(e) => set("duration", e.target.value)} />
              <SelectField label="Meeting Type" value={form.type} onChange={(e) => set("type", Number(e.target.value))}>
                <option value={1}>Instant</option>
                <option value={2}>Scheduled</option>
                <option value={8}>Recurring (Fixed)</option>
                <option value={3}>Recurring (No Fixed)</option>
              </SelectField>
            </div>
            <SelectField label="Timezone" value={form.timezone} onChange={(e) => set("timezone", e.target.value)}>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </SelectField>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security</p>
            <Toggle label="Default Password" desc="Use Zoom's auto-generated password" value={form.default_password} onChange={(v) => set("default_password", v)} />
            {!form.default_password && (
              <Input label="Custom Password" placeholder="Enter password" value={form.password} onChange={(e) => set("password", e.target.value)} />
            )}
            <Input label="Max Participants" type="number" placeholder="Unlimited if empty" value={form.max_participants} onChange={(e) => set("max_participants", e.target.value)} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Meeting Settings</p>
            {[
              { key: "host_video", label: "Host Video On", desc: "Start with host camera on" },
              { key: "participant_video", label: "Participant Video On", desc: "Start with participant cameras on" },
              { key: "join_before_host", label: "Join Before Host", desc: "Allow entry before host joins" },
              { key: "mute_upon_entry", label: "Mute on Entry", desc: "Participants join muted" },
              { key: "waiting_room", label: "Waiting Room", desc: "Host admits participants manually" },
            ].map(({ key, label, desc }) => (
              <Toggle key={key} label={label} desc={desc} value={settings[key]} onChange={(v) => setSetting(key, v)} />
            ))}
            <div className="grid grid-cols-2 gap-3 pt-3">
              <SelectField label="Audio" value={settings.audio} onChange={(e) => setSetting("audio", e.target.value)}>
                <option value="both">Both</option>
                <option value="voip">VoIP Only</option>
                <option value="telephony">Telephony Only</option>
              </SelectField>
              <SelectField label="Auto Recording" value={settings.auto_recording} onChange={(e) => setSetting("auto_recording", e.target.value)}>
                <option value="cloud">Cloud</option>
                <option value="local">Local</option>
                <option value="none">None</option>
              </SelectField>
            </div>
          </div>

          <Btn onClick={handleSubmit} loading={loading} size="lg" className="w-full justify-center">
            <Icon.Video />Create Meeting
          </Btn>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PAGE 3 — MEETINGS LIST
// ══════════════════════════════════════════════════════════════════════════════
function TeacherMeetingsList({ toast }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [courseFilter, setCourseFilter] = useState("");

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/zoom/teacher/meetings?page=${page}&page_size=10`;
      if (courseFilter) url += `&course_id=${courseFilter}`;
      const data = await api.get(url);
      setMeetings(data.meetings || []);
      setPagination(data.pagination || {});
    } catch { toast("Failed to fetch meetings", "error"); }
    finally { setLoading(false); }
  }, [page, courseFilter, toast]);

  useEffect(() => { fetchMeetings(); }, [fetchMeetings]);

  const handleDelete = async (meetingId, email) => {
    if (!window.confirm("Delete this meeting? This cannot be undone.")) return;
    try {
      const res = await api.delete(`/zoom/teacher/meetings/${meetingId}?user_email=${encodeURIComponent(email)}`);
      if (res.detail) throw new Error(res.detail);
      toast("Meeting deleted ✅", "success");
      fetchMeetings();
    } catch (e) { toast(e.message || "Failed to delete", "error"); }
  };

  const typeLabel = { 1: "Instant", 2: "Scheduled", 3: "Recurring", 8: "Recurring (Fixed)" };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">My Meetings</h1>
          <p className="text-sm text-slate-500 mt-0.5">{pagination.total_meetings || 0} total meetings</p>
        </div>
        <div className="flex gap-2">
          <input
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Filter by course ID..."
            value={courseFilter}
            onChange={(e) => { setCourseFilter(e.target.value); setPage(1); }}
          />
          <Btn variant="ghost" onClick={fetchMeetings} size="sm"><Icon.Refresh /></Btn>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : meetings.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-blue-400"><Icon.Video /></div>
          <p className="font-semibold text-slate-600">No meetings yet</p>
          <p className="text-sm text-slate-400 mt-1">Create your first meeting to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((m) => (
            <div key={m.id || m.meeting_id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shrink-0"><Icon.Video /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-slate-800 truncate">{m.topic}</p>
                      <Badge color={m.status === "active" ? "emerald" : "slate"}>{m.status}</Badge>
                      <Badge color="blue">{typeLabel[m.type] || "Scheduled"}</Badge>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">ID: {m.meeting_id}</p>
                    {m.start_time && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-500">
                        <Icon.Calendar />
                        {new Date(m.start_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        <span className="text-slate-300">·</span>{m.duration} min
                      </div>
                    )}
                    {m.teacher_email && (
                      <p className="text-xs text-slate-400 mt-1">
                        Zoom Host: <span className="text-blue-600 font-medium">{m.teacher_email}</span>
                        {m.teacher_email && m.teacher_email !== m.teacher_email && (
                          <span className="ml-1.5 text-slate-300">· Your email: <span className="text-slate-500">{m.teacher_email}</span></span>
                        )}
                      </p>
                    )}
                    {m.sessions?.length > 0 && (
                      <p className="text-xs text-amber-600 mt-1 font-medium">{m.sessions.length} sessions scheduled</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {m.join_url && (
                    <a href={m.join_url} target="_blank" rel="noreferrer">
                      <Btn size="sm" variant="ghost"><Icon.Link />Join</Btn>
                    </a>
                  )}
                  <Btn size="sm" variant="danger" onClick={() => handleDelete(m.meeting_id, m.teacher_email || m.teacher_email)}>
                    <Icon.Trash />
                  </Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.total_pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Btn variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!pagination.has_previous_page}>← Prev</Btn>
          <span className="text-sm text-slate-500 px-3">Page {pagination.current_page} of {pagination.total_pages}</span>
          <Btn variant="ghost" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!pagination.has_next_page}>Next →</Btn>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════════════════════════
const PAGES = [
  { id: "admin",    label: "License Pool",   Icon: Icon.License },
  { id: "create",   label: "Create Meeting", Icon: Icon.Video   },
  { id: "meetings", label: "My Meetings",    Icon: Icon.Users   },
];

export default function ZoomLicenseUI() {
  const [activePage, setActivePage] = useState("admin");
  const { toasts, toast, remove } = useToast();

  const renderPage = () => {
    if (activePage === "admin")    return <AdminDashboard toast={toast} />;
    if (activePage === "create")   return <TeacherCreateMeeting toast={toast} />;
    if (activePage === "meetings") return <TeacherMeetingsList toast={toast} />;
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Toast toasts={toasts} remove={remove} />

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Icon.Video />
              </div>
              <span className="font-black text-slate-800 text-lg tracking-tight">ZoomPool</span>
            </div>
            <div className="flex items-center gap-1">
              {PAGES.map(({ id, label, Icon: Ic }) => (
                <button
                  key={id}
                  onClick={() => setActivePage(id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    activePage === id ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Ic />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {renderPage()}
      </main>
    </div>
  );
}