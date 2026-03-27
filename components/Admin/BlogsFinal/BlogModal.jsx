"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  X,
  Plus,
  Trash2,
  GripVertical,
  Image as ImageIcon,
} from "lucide-react";
import dynamic from "next/dynamic";

const ClientOnlyQuill = dynamic(() => import("../Blogs/ClientOnlyQuill"), {
  ssr: false,
});

const BlogModal = ({ isOpen, onClose, blogToEdit, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    main_title: "",
    subtitle: "",
    author_name: "",
    position: "",
    slug: "",
    tags: [],
    read_size: "5 mins",
    cover_image_text: "",
    blog_paragraph: [],
  });

  const [tagInput, setTagInput] = useState("");
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [authorImageFile, setAuthorImageFile] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [authorImagePreview, setAuthorImagePreview] = useState("");

  const [currentParagraph, setCurrentParagraph] = useState({
    content: "",
    image: null,
  });
  const [paragraphImageFile, setParagraphImageFile] = useState(null);
  const [paragraphImagePreview, setParagraphImagePreview] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    if (blogToEdit) {
      setFormData({
        main_title: blogToEdit.main_title || "",
        subtitle: blogToEdit.subtitle || "",
        author_name: blogToEdit.author_name || "",
        position: blogToEdit.position || "",
        slug: blogToEdit.slug || "",
        tags: blogToEdit.tags || [],
        read_size: blogToEdit.read_size || "5 mins",
        cover_image_text: blogToEdit.cover_image_text || "",
        blog_paragraph: blogToEdit.blog_paragraph || [],
      });
      setCoverImagePreview(blogToEdit.cover_image || "");
      setAuthorImagePreview(blogToEdit.author_image || "");
    } else {
      resetForm();
    }
  }, [blogToEdit]);

  const resetForm = () => {
    setFormData({
      main_title: "",
      subtitle: "",
      author_name: "",
      position: "",
      slug: "",
      tags: [],
      read_size: "5 mins",
      cover_image_text: "",
      blog_paragraph: [],
    });
    setTagInput("");
    setCoverImageFile(null);
    setAuthorImageFile(null);
    setCoverImagePreview("");
    setAuthorImagePreview("");
    setCurrentParagraph({ content: "", image: null });
    setParagraphImageFile(null);
    setParagraphImagePreview("");
    setEditingIndex(null);
    setCurrentStep(1);
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const generateSlug = () => {
    const slug = formData.main_title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setFormData((prev) => ({ ...prev, slug }));
  };

  const handleAddTag = (e) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, tagInput.trim()],
        }));
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === "cover") {
        setCoverImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setCoverImagePreview(reader.result);
        reader.readAsDataURL(file);
      } else {
        setAuthorImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setAuthorImagePreview(reader.result);
        reader.readAsDataURL(file);
      }
    }
  };

  const handleParagraphImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setParagraphImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setParagraphImagePreview(reader.result);
        // ✅ Store the FILE object, not base64, so we can upload it properly
        setCurrentParagraph((prev) => ({ ...prev, _imageFile: file, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddParagraph = () => {
    if (!currentParagraph.content.trim()) {
      setError("Paragraph content cannot be empty");
      return;
    }

    const paragraphToAdd = {
      content: currentParagraph.content,
      // ✅ Keep existing http URL if editing, otherwise use preview (will be uploaded on submit)
      image: currentParagraph.image || null,
      // ✅ Store file reference separately so we can upload it later
      _imageFile: currentParagraph._imageFile || null,
    };

    if (editingIndex !== null) {
      const updated = [...formData.blog_paragraph];
      updated[editingIndex] = paragraphToAdd;
      setFormData((prev) => ({ ...prev, blog_paragraph: updated }));
      setEditingIndex(null);
    } else {
      setFormData((prev) => ({
        ...prev,
        blog_paragraph: [...prev.blog_paragraph, paragraphToAdd],
      }));
    }

    setCurrentParagraph({ content: "", image: null, _imageFile: null });
    setParagraphImageFile(null);
    setParagraphImagePreview("");
    setError("");
  };

  const handleEditParagraph = (index) => {
    const para = formData.blog_paragraph[index];
    setCurrentParagraph(para);
    setParagraphImagePreview(para.image || "");
    setEditingIndex(index);
  };

  const handleDeleteParagraph = (index) => {
    setFormData((prev) => ({
      ...prev,
      blog_paragraph: prev.blog_paragraph.filter((_, i) => i !== index),
    }));
  };

  const handleMoveParagraph = (index, direction) => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= formData.blog_paragraph.length) return;

    const updated = [...formData.blog_paragraph];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setFormData((prev) => ({ ...prev, blog_paragraph: updated }));
  };

  // ✅ Helper: convert base64 or File to an uploadable File object
  const toFile = (source, filename) => {
    if (source instanceof File) return source;
    if (typeof source === "string" && source.startsWith("data:image")) {
      const [meta, base64Data] = source.split(",");
      const mimeType = meta.split(":")[1].split(";")[0];
      const ext = mimeType.split("/")[1];
      const bytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
      return new File([bytes], `${filename}.${ext}`, { type: mimeType });
    }
    return null;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const authHeader = { Authorization: `Bearer ${token}` };

      // ── Step 1: Upload paragraph images that are new (base64 or File) ──────
      let updatedParagraphs = [...formData.blog_paragraph];

      // Collect paragraphs that need image upload (have a _imageFile or base64 image)
      const toUpload = [];
      updatedParagraphs.forEach((para, index) => {
        const needsUpload =
          para._imageFile instanceof File ||
          (typeof para.image === "string" && para.image.startsWith("data:image"));

        if (needsUpload) {
          toUpload.push({ index, source: para._imageFile || para.image });
        }
      });

      if (toUpload.length > 0) {
        const imageUploadFormData = new FormData();

        toUpload.forEach(({ index, source }, i) => {
          const file = toFile(source, `paragraph-${index}`);
          if (file) imageUploadFormData.append("images", file);
        });

        const uploadResponse = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/upload/paragraph-images`,
          imageUploadFormData,
          { headers: { ...authHeader, "Content-Type": "multipart/form-data" } }
        );

        const uploadedUrls = uploadResponse.data.urls;
        toUpload.forEach(({ index }, urlIndex) => {
          updatedParagraphs[index] = {
            content: updatedParagraphs[index].content,
            image: uploadedUrls[urlIndex] || null,
            // ✅ Remove _imageFile — backend doesn't need it
          };
        });
      }

      // ✅ Strip _imageFile from all paragraphs before sending to backend
      const cleanParagraphs = updatedParagraphs.map(({ content, image }) => ({
        content,
        // ✅ Only include image if it's a valid http(s) URL — backend rejects base64
        ...(image && image.startsWith("http") ? { image } : {}),
      }));

      // ── Step 2: Create or Update blog ───────────────────────────────────────
      if (blogToEdit) {
        // UPDATE
        const payload = {
          main_title: formData.main_title,
          subtitle: formData.subtitle,
          slug: formData.slug,
          tags: formData.tags,
          read_size: formData.read_size,
          cover_image_text: formData.cover_image_text,
          blog_paragraph: cleanParagraphs,
        };

        const updateFormData = new FormData();
        updateFormData.append("payload", JSON.stringify(payload));
        // ✅ author_name and position go as separate form fields (matches backend signature)
        if (formData.author_name) updateFormData.append("author_name", formData.author_name);
        if (formData.position) updateFormData.append("position", formData.position);
        if (coverImageFile) updateFormData.append("cover_image_file", coverImageFile);
        if (authorImageFile) updateFormData.append("author_image_file", authorImageFile);

        await axios.put(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogToEdit.id}`,
          updateFormData,
          { headers: { ...authHeader, "Content-Type": "multipart/form-data" } }
        );
      } else {
        // CREATE
        const createFormData = new FormData();
        createFormData.append("main_title", formData.main_title);
        createFormData.append("subtitle", formData.subtitle || "");
        createFormData.append("author_name", formData.author_name || "");
        createFormData.append("position", formData.position || "");
        createFormData.append("slug", formData.slug);
        createFormData.append("tags", JSON.stringify(formData.tags));
        createFormData.append("read_size", formData.read_size);
        createFormData.append("cover_image_text", formData.cover_image_text || "");
        createFormData.append("blog_paragraph", JSON.stringify(cleanParagraphs));

        if (coverImageFile) createFormData.append("cover_image_file", coverImageFile);
        if (authorImageFile) createFormData.append("author_image_file", authorImageFile);

        await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`,
          createFormData,
          { headers: { ...authHeader, "Content-Type": "multipart/form-data" } }
        );
      }

      onSuccess();
      handleClose();
    } catch (err) {
      console.error("❌ Blog save error:", err);
      console.error("Response:", err.response?.data);
      setError(
        err.response?.data?.detail || err.message || "Failed to save blog"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const canProceed = () => {
    if (currentStep === 1) return formData.main_title && formData.slug;
    if (currentStep === 2) return formData.blog_paragraph.length > 0;
    return true;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-gradient-to-br from-slate-900 via-white-200 to-slate-900 rounded-2xl shadow-2xl overflow-hidden">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">
            {blogToEdit ? "Edit Blog" : "Create New Blog"}
          </h2>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex justify-center gap-4 px-6 py-4 bg-slate-800/50">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition ${
                currentStep === step
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                  : currentStep > step
                  ? "bg-teal-500 text-white"
                  : "bg-slate-700 text-slate-400"
              }`}
            >
              <span className="font-bold">{step}</span>
              <span className="text-sm">
                {step === 1 ? "Basic Info" : step === 2 ? "Content" : "Media"}
              </span>
            </div>
          ))}
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-200px)] px-6 py-6">
          {error && (
            <div className="mb-4 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
              {error}
            </div>
          )}

          {/* ── Step 1: Basic Info ── */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Main Title *</label>
                <input type="text" name="main_title" value={formData.main_title} onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter blog title" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Subtitle</label>
                <input type="text" name="subtitle" value={formData.subtitle} onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter subtitle" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Author Name</label>
                <input type="text" name="author_name" value={formData.author_name} onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter author name" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Position</label>
                <input type="text" name="position" value={formData.position} onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter author position" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Slug *</label>
                <div className="flex gap-2">
                  <input type="text" name="slug" value={formData.slug} onChange={handleInputChange}
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="blog-slug-url" />
                  <button onClick={generateSlug}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600">
                    Generate
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Read Size</label>
                <input type="text" name="read_size" value={formData.read_size} onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 5 mins" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Tags</label>
                <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Type and press Enter to add tags" />
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm flex items-center gap-2">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-300"><X size={14} /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Cover Image Text</label>
                <textarea name="cover_image_text" value={formData.cover_image_text} onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Text overlay for cover image" />
              </div>
            </div>
          )}

          {/* ── Step 2: Content ── */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4">
                  {editingIndex !== null ? "Edit Paragraph" : "Add New Paragraph"}
                </h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-200 mb-2">Content</label>
                  <ClientOnlyQuill
                    value={currentParagraph.content}
                    onChange={(content) => setCurrentParagraph((prev) => ({ ...prev, content }))}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Paragraph Image <span className="text-gray-400 text-xs">(optional)</span>
                  </label>
                  <div className="border-2 border-dashed border-slate-700 rounded-lg p-4 text-center hover:border-blue-500 transition">
                    {paragraphImagePreview ? (
                      <div className="relative">
                        <img src={paragraphImagePreview} alt="Paragraph" className="max-h-48 mx-auto rounded-lg" />
                        <button
                          onClick={() => {
                            setParagraphImagePreview("");
                            setParagraphImageFile(null);
                            setCurrentParagraph((prev) => ({ ...prev, image: null, _imageFile: null }));
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <ImageIcon size={32} className="mx-auto text-gray-500 mb-2" />
                        <input type="file" accept="image/*" onChange={handleParagraphImageChange}
                          className="hidden" id="paragraph-image-upload" />
                        <label htmlFor="paragraph-image-upload" className="cursor-pointer text-purple-400 hover:text-purple-300">
                          Click to upload image for this paragraph
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <button onClick={handleAddParagraph}
                  className="w-full px-4 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-lg hover:from-teal-600 hover:to-emerald-600 flex items-center justify-center gap-2">
                  <Plus size={20} />
                  {editingIndex !== null ? "Update Paragraph" : "Add Paragraph"}
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white">
                  Paragraphs ({formData.blog_paragraph.length})
                </h3>
                {formData.blog_paragraph.map((para, index) => (
                  <div key={index} className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex items-start gap-3">
                    <div className="flex flex-col gap-2">
                      <button onClick={() => handleMoveParagraph(index, "up")} disabled={index === 0}
                        className="text-gray-400 hover:text-white disabled:opacity-30">▲</button>
                      <GripVertical size={20} className="text-gray-500" />
                      <button onClick={() => handleMoveParagraph(index, "down")}
                        disabled={index === formData.blog_paragraph.length - 1}
                        className="text-gray-400 hover:text-white disabled:opacity-30">▼</button>
                    </div>

                    <div className="flex-1">
                      {para.image && (
                        <img src={para.image} alt="Paragraph" className="w-full max-h-32 object-cover rounded-lg mb-2" />
                      )}
                      <div className="text-gray-300 text-sm line-clamp-3"
                        dangerouslySetInnerHTML={{ __html: para.content }} />
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => handleEditParagraph(index)} className="text-blue-400 hover:text-blue-300">Edit</button>
                      <button onClick={() => handleDeleteParagraph(index)} className="text-red-400 hover:text-red-300">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 3: Media ── */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Cover Image</label>
                <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-blue-500 transition">
                  {coverImagePreview ? (
                    <div className="relative">
                      <img src={coverImagePreview} alt="Cover" className="max-h-64 mx-auto rounded-lg" />
                      <button onClick={() => { setCoverImagePreview(""); setCoverImageFile(null); }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon size={48} className="mx-auto text-gray-500 mb-2" />
                      <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, "cover")}
                        className="hidden" id="cover-upload" />
                      <label htmlFor="cover-upload" className="cursor-pointer text-blue-400 hover:text-blue-300">
                        Click to upload cover image
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Author Image</label>
                <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-blue-500 transition">
                  {authorImagePreview ? (
                    <div className="relative">
                      <img src={authorImagePreview} alt="Author" className="max-h-64 mx-auto rounded-lg" />
                      <button onClick={() => { setAuthorImagePreview(""); setAuthorImageFile(null); }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon size={48} className="mx-auto text-gray-500 mb-2" />
                      <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, "author")}
                        className="hidden" id="author-upload" />
                      <label htmlFor="author-upload" className="cursor-pointer text-blue-400 hover:text-blue-300">
                        Click to upload author image
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-slate-800 px-6 py-4 flex justify-between items-center border-t border-slate-700">
          <button onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))} disabled={currentStep === 1}
            className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed">
            Previous
          </button>

          <div className="flex gap-2">
            {currentStep < 3 ? (
              <button onClick={() => setCurrentStep((prev) => prev + 1)} disabled={!canProceed()}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed">
                Next
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading}
                className="px-6 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-lg hover:from-teal-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? "Saving..." : blogToEdit ? "Update Blog" : "Create Blog"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogModal;