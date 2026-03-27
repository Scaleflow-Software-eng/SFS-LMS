"use client";

import React, { useState, useEffect, useRef } from "react";

// API base and endpoints for Success Stories (according to prompt)
const API_PREFIX = process.env.NEXT_PUBLIC_BACKEND_URL;
const API_LIST = `${API_PREFIX}/success-stories/`;
const API_UPLOAD = `${API_PREFIX}/success-stories/upload`;
const API_DETAIL = (id: string) => `${API_PREFIX}/success-stories/${id}`;

// core type
type SuccessStory = {
  id: string;
  title: string;
  description?: string | null;
  file_url: string;
  image_url?: string | null;
  file_type: string;
  created_at?: string;
};

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

const SuccessStoriesAdminPage = () => {
  // --- State ---
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [fileType, setFileType] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [description, setDescription] = useState<string>("");

  // Ref for file and image input reset
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch all Success Stories (GET /api/v1/success-stories/)
  useEffect(() => {
    fetchStories();
    // eslint-disable-next-line
  }, []);

  async function fetchStories() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_LIST);
      if (!res.ok)
        throw new Error("Failed to fetch stories (GET /api/v1/success-stories/)");
      const data = await res.json();
      // Accept both data.resources and data.data if backend uses these keys, fallback to array directly
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data.resources)
          ? data.resources
          : Array.isArray(data.data)
            ? data.data
            : [];
      setStories(items);
    } catch (e: any) {
      setError(e?.message || "Error fetching stories");
    }
    setLoading(false);
  }

  // Create Free Success Story (POST /api/v1/success-stories/upload)
  async function handleAddStory(e: React.FormEvent) {
    e.preventDefault();
    setAddLoading(true);
    setError(null);
    if (!title || !fileType || !file) {
      setError("Title, file type, and file are required!");
      setAddLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("file_type", fileType);
      if (description) formData.append("description", description);
      formData.append("file", file);
      if (image) formData.append("image", image);

      const res = await fetch(API_UPLOAD, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errDetail = await res.text();
        throw new Error("Failed to upload story: " + errDetail);
      }
      await fetchStories();

      // Reset form fields
      setTitle("");
      setFileType("");
      setFile(null);
      setImage(null);
      setDescription("");
      // @ts-ignore
      if (fileInputRef.current) fileInputRef.current.value = "";
      // @ts-ignore
      if (imageInputRef.current) imageInputRef.current.value = "";
    } catch (e: any) {
      setError(e?.message || "Upload failed");
    }
    setAddLoading(false);
  }

  // Delete Free Success Story (DELETE /api/v1/success-stories/{id})
  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this story?")) return;
    setDeleteLoading(id);
    setError(null);
    try {
      const res = await fetch(API_DETAIL(id), { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete (DELETE /api/v1/success-stories/{id})");
      setStories((prev) => prev.filter((s) => s.id !== id));
    } catch (e: any) {
      setError(e?.message || "Delete failed");
    }
    setDeleteLoading(null);
  }

  // --- UI ---
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Manage Success Stories</h1>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">
          {error}
        </div>
      )}

      {/* Form to Add Success Story */}
      <form
        className="border p-5 mb-8 rounded shadow-sm bg-white"
        onSubmit={handleAddStory}
      >
        <h2 className="text-lg font-semibold mb-3">Create Free Success Stories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Title *</label>
            <input
              type="text"
              className="w-full border rounded p-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">File Type *</label>
            <select
              className="w-full border rounded p-2"
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              required
            >
              <option value="">Select type</option>
              <option value="pdf">PDF</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="document">Document</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">File Upload *</label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) =>
                setFile(e.target.files && e.target.files.length ? e.target.files[0] : null)
              }
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Image (optional)
            </label>
            <input
              type="file"
              ref={imageInputRef}
              onChange={(e) =>
                setImage(
                  e.target.files && e.target.files.length ? e.target.files[0] : null
                )
              }
              accept="image/*"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block mb-1 font-medium">Description</label>
            <textarea
              className="w-full border rounded p-2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Enter a description (optional)"
            />
          </div>
        </div>
        <div className="mt-4">
          <button
            type="submit"
            disabled={addLoading}
            className={classNames(
              "px-4 py-2 rounded text-white font-semibold",
              addLoading ? "bg-blue-300" : "bg-blue-600 hover:bg-blue-700"
            )}
          >
            {addLoading ? "Uploading..." : "Create Story"}
          </button>
        </div>
      </form>

      {/* All Success Stories List */}
      <div>
        <h2 className="text-lg font-semibold mb-4">All Success Stories</h2>
        {loading ? (
          <div>Loading...</div>
        ) : stories.length === 0 ? (
          <div className="text-gray-500">No stories found.</div>
        ) : (
          <div className="space-y-4">
            {stories.map((story) => (
              <div
                key={story.id}
                className="p-4 rounded border shadow-sm flex flex-col md:flex-row md:items-center gap-4 bg-slate-50"
              >
                {/* Image area */}
                {story.image_url ? (
                  <img
                    src={story.image_url}
                    alt={story.title}
                    className="w-20 h-20 object-cover rounded mr-4"
                  />
                ) : story.file_type === "image" ? (
                  <img
                    src={story.file_url}
                    alt={story.title}
                    className="w-20 h-20 object-cover rounded mr-4"
                  />
                ) : (
                  <div className="w-20 h-20 flex items-center justify-center rounded bg-gray-200 text-gray-400">
                    <span className="text-3xl">
                      {story.file_type === "pdf"
                        ? "📄"
                        : story.file_type === "video"
                        ? "🎬"
                        : "📁"}
                    </span>
                  </div>
                )}
                {/* Info area */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold">{story.title}</h3>
                  {story.description && (
                    <p className="text-sm text-gray-700 line-clamp-3">{story.description}</p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-2">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                      {story.file_type}
                    </span>
                    {story.created_at && (
                      <span className="text-gray-400 text-xs">
                        {new Date(story.created_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <a
                      href={story.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline text-sm"
                    >
                      Download/View File
                    </a>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:ml-4">
                  <button
                    onClick={() => handleDelete(story.id)}
                    disabled={deleteLoading === story.id}
                    className={classNames(
                      "px-3 py-1 rounded text-white",
                      deleteLoading === story.id ? "bg-red-300" : "bg-red-600 hover:bg-red-700"
                    )}
                  >
                    {deleteLoading === story.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuccessStoriesAdminPage;
