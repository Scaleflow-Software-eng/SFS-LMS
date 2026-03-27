"use client";
import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Upload,
  Image as ImageIcon,
  Loader2,
  CheckCircle,
  AlertTriangle,
  FileText,
  Trash2 as DeleteIcon,
  Eye as ViewIcon,
  X,
  ChevronDown,
} from "lucide-react";

// Correct backend base URL for uploads and resource operations
const backend_url = process.env.NEXT_PUBLIC_BACKEND_URL;

const initialForm = {
  title: "",
  description: "",
  file: null as File | null,
  fileName: "",
  file_type: "",
  image: null as File | null,
  imageName: "",
  imagePreview: "",
};

type FreeResource = {
  id: string | number;
  title: string;
  description?: string | null;
  file_type: string;
  file_url: string;
  image_url?: string | null;
  created_at: string;
};

function extractMissingFieldsFromDetail(detail: any[]): string[] {
  if (!Array.isArray(detail)) return [];
  return detail
    .filter(
      (item) =>
        item.type === "missing" &&
        Array.isArray(item.loc) &&
        typeof item.loc[0] === "string"
    )
    .map((item) => item.loc[item.loc.length - 1]);
}

export default function AdminFreeResourceCreatePage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [resources, setResources] = useState<FreeResource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Fetch resources on mount
  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoadingResources(true);
    try {
      const url = `${backend_url}/free-resources/`;
      const res = await fetch(url, {
        method: "GET",
      });
      if (!res.ok) throw new Error("Failed to fetch resources");
      const data = await res.json();
      if (Array.isArray(data.resources)) {
        setResources(data.resources);
      } else if (Array.isArray(data.data)) {
        setResources(data.data);
      } else if (Array.isArray(data)) {
        setResources(data);
      } else {
        setResources([]);
      }
    } catch (err) {
      setResources([]);
    }
    setLoadingResources(false);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setForm((prev) => ({
      ...prev,
      file,
      fileName: file ? file.name : "",
      file_type: file
        ? (
            file.type ||
            (file.name.endsWith(".pdf")
              ? "pdf"
              : file.name.split(".").pop()?.toLowerCase() || "")
          )
        : "",
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const image = e.target.files?.[0] || null;
    setForm((prev) => ({
      ...prev,
      image,
      imageName: image ? image.name : "",
      imagePreview: image ? URL.createObjectURL(image) : "",
    }));
  };

  const handleImageRemove = () => {
    setForm((prev) => ({
      ...prev,
      image: null,
      imageName: "",
      imagePreview: "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    if (!form.title || !form.file || !form.file_type) {
      let missing = [];
      if (!form.title) missing.push("title");
      if (!form.file_type) missing.push("file_type");
      if (!form.file) missing.push("file");
      if (missing.length > 0) {
        setErrorMsg(
          `Please provide: ${missing
            .map((f) =>
              f === "title"
                ? "resource title"
                : f === "file"
                ? "upload a file"
                : f === "file_type"
                ? "file type (choose correct file)"
                : f
            )
            .join(", ")}.`
        );
        setSubmitting(false);
        return;
      }
    }

    try {
      const fd = new FormData();
      fd.append("file", form.file as File);
      if (form.image) {
        fd.append("image", form.image as File);
      }
      if (form.description) {
        fd.append("description", form.description);
      }

      let qFileType = form.file_type;
      if (
        qFileType.includes("/") &&
        ["pdf", "doc", "docx", "mp3", "wav", "mp4", "avi"].some((ext) =>
          qFileType.includes(ext)
        )
      ) {
        qFileType = qFileType.split("/")[1];
      }

      const query = new URLSearchParams();
      query.set("title", form.title);
      query.set("file_type", qFileType);

      const url = `${backend_url}/free-resources/upload?${query.toString()}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          accept: "application/json",
        },
        body: fd,
      });

      if (!res.ok) {
        let message = "Failed to create resource";
        try {
          const errorData = await res.json();
          if (Array.isArray(errorData?.detail)) {
            const missingFields = extractMissingFieldsFromDetail(errorData.detail);
            if (missingFields.length > 0) {
              const friendly = missingFields
                .map((f) =>
                  f === "title"
                    ? "resource title"
                    : f === "file_type"
                    ? "file type"
                    : f
                )
                .join(", ");
              message = `Missing required field(s): ${friendly}`;
            } else if (errorData.message) {
              message = errorData.message;
            }
          } else if (errorData.message) {
            message = errorData.message;
          }
        } catch {}
        throw new Error(message);
      }

      const data = await res.json();
      setSuccessMsg("Resource created successfully!");
      setForm(initialForm);
      fetchResources();
      setTimeout(() => {
        setSuccessMsg("");
        setShowForm(false);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) return;
    setDeletingId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const url = `${backend_url}/free-resources/${id}`;
      const res = await fetch(url, {
        method: "DELETE",
      });
      if (!res.ok) {
        let message = "Failed to delete resource";
        try {
          const errorData = await res.json();
          message = errorData.message || message;
        } catch {}
        throw new Error(message);
      }
      setSuccessMsg("Resource deleted successfully!");
      fetchResources();
      setTimeout(() => setSuccessMsg(""), 1200);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 -m-6 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white shadow-lg border border-gray-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-xl shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Free Resources</h1>
                <p className="text-sm text-gray-600 mt-1">Manage your educational resources</p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg hover:shadow-xl"
            >
              {showForm ? (
                <>
                  <X className="w-5 h-5" />
                  <span>Cancel</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-5 h-5" />
                  <span>Add New Resource</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success/Error Messages */}
        {successMsg && (
          <div className="mb-6 animate-in slide-in-from-top duration-300">
            <div className="bg-white shadow-lg border-l-4 border-green-500 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <span className="text-green-900 font-medium">{successMsg}</span>
              </div>
            </div>
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 animate-in slide-in-from-top duration-300">
            <div className="bg-white shadow-lg border-l-4 border-red-500 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <span className="text-red-900 font-medium">{errorMsg}</span>
              </div>
            </div>
          </div>
        )}

        {/* CREATE FORM - Collapsible */}
        {showForm && (
          <div className="bg-white shadow-xl border border-gray-200 rounded-2xl p-8 mb-6 animate-in slide-in-from-top duration-300">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <PlusCircle className="w-6 h-6 text-emerald-600" />
              Create New Resource
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="title">
                    Resource Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    required
                    value={form.title}
                    onChange={handleInputChange}
                    placeholder="e.g. DELF A1 Practice Paper Set"
                    autoFocus
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    value={form.description}
                    rows={3}
                    placeholder="Add a brief description of the resource..."
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="file">
                    Upload File <span className="text-red-500">*</span>
                  </label>
                  <label className="flex items-center justify-center gap-3 cursor-pointer bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 px-6 py-4 rounded-xl border-2 border-dashed border-emerald-300 transition-all group">
                    <Upload className="w-6 h-6 text-emerald-700 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-emerald-900">
                      {form.fileName || "Choose File"}
                    </span>
                    <input
                      type="file"
                      id="file"
                      name="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx,.mp3,.wav,.mp4,.avi"
                      onChange={handleFileChange}
                      required
                    />
                  </label>
                  {form.file && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{form.fileName}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-600">
                              {(form.file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                            {form.file_type && (
                              <span className="text-xs text-gray-500 uppercase">
                                {form.file_type}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-700 p-1"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              file: null,
                              fileName: "",
                              file_type: "",
                            }))
                          }
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="image">
                    Cover Image <span className="text-gray-500 text-xs">(Optional)</span>
                  </label>
                  <label className="flex items-center justify-center gap-3 cursor-pointer bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 px-6 py-4 rounded-xl border-2 border-dashed border-blue-300 transition-all group">
                    <ImageIcon className="w-6 h-6 text-blue-700 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-blue-900">
                      {form.imageName || "Choose Image"}
                    </span>
                    <input
                      type="file"
                      id="image"
                      name="image"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                  {form.image && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        {form.imagePreview && (
                          <img
                            src={form.imagePreview}
                            alt="Preview"
                            className="w-16 h-16 object-cover rounded-lg shadow-md flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{form.imageName}</p>
                          <span className="text-xs text-gray-600">
                            {(form.image.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-700 p-1"
                          onClick={handleImageRemove}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none disabled:cursor-not-allowed"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Creating Resource...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-5 h-5" />
                      <span>Create Resource</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* RESOURCE TABLE SECTION */}
        <div className="bg-white shadow-xl border border-gray-200 rounded-2xl overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                All Resources
                <span className="bg-emerald-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                  {resources.length}
                </span>
              </h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Cover
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    File
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loadingResources ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                        <span className="text-gray-500 font-medium">Loading resources...</span>
                      </div>
                    </td>
                  </tr>
                ) : resources.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <FileText className="w-12 h-12 text-gray-300" />
                        <p className="text-gray-500 font-medium">No resources found</p>
                        <p className="text-sm text-gray-400">Click "Add New Resource" to create your first resource</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  resources.map((resource, idx) => (
                    <tr
                      key={resource.id}
                      className="hover:bg-emerald-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-semibold text-gray-900">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium max-w-xs">
                        {resource.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-md">
                        <div className="line-clamp-2">
                          {resource.description || <span className="text-gray-400 italic">No description</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {resource.image_url ? (
                          <img
                            src={resource.image_url}
                            alt="Cover"
                            className="w-16 h-16 rounded-lg object-cover mx-auto border-2 border-gray-200 shadow-sm"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center mx-auto">
                            <ImageIcon className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold uppercase">
                          {resource.file_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <a
                          href={resource.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-900 font-medium hover:underline"
                        >
                          <ViewIcon className="w-4 h-4" />
                          View
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {resource.created_at
                          ? new Date(resource.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })
                          : "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          type="button"
                          className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-red-600 hover:text-white hover:bg-red-600 rounded-lg transition-all ${
                            deletingId === resource.id
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                          onClick={() => handleDelete(resource.id)}
                          disabled={deletingId === resource.id}
                          title="Delete Resource"
                        >
                          {deletingId === resource.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <DeleteIcon className="w-4 h-4" />
                          )}
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}