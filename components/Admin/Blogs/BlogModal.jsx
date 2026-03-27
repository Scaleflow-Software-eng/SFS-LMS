"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import ClientOnlyQuill from "./ClientOnlyQuill";
import {
  X,
  Save,
  ArrowLeft,
  ArrowRight,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  Video,
  Quote,
  Type,
  Hash,
  User,
  Calendar,
  Tag,
  Settings,
  Loader2,
  FileText,
  Link,
  Eye,
} from "lucide-react";

const BlogModal = ({
  isOpen,
  onClose,
  editingBlog,
  onSuccess,
  showMessage,
}) => {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    blog_main_title: "",
    blog_main_subtitle: "",
    blog_author_id: "",
    blog_author_name: "",
    blog_author_image: "",
    blog_cover_image: "",
    blog_cover_image_text: "",
    blog_text_paragraphs: [],
    blog_tags: [],
    references: [],
    blog_read_size: "5 mins",
    slug: "",
    blog_linked_tours: [],
    display_order_number: 0,
    isActive: true,
    isPendingApprovalFlag: false,
    append_paragraphs: false,
    // File uploads
    cover_image_file: null,
    author_image_file: null,
    coverImagePreview: null,
    authorImagePreview: null,
  });

  const [newTag, setNewTag] = useState("");
  const [newReference, setNewReference] = useState({
    reference_text: "",
    reference_url: "",
  });
  const [newTour, setNewTour] = useState({
    experience_slug: "",
    isActive: true,
  });

  // Fetch blog data when editing
  const fetchBlogData = async (blogId) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogId}`,
        {
          headers: {
            accept: "application/json",
          },
        }
      );

      const blogData = response.data;
      setFormData({
        blog_main_title: blogData.blog_main_title || "",
        blog_main_subtitle: blogData.blog_main_subtitle || "",
        blog_author_id: blogData.blog_author_id || "",
        blog_author_name: blogData.blog_author_name || "",
        blog_author_image: blogData.blog_author_image || "",
        blog_cover_image: blogData.blog_cover_image || "",
        blog_cover_image_text: blogData.blog_cover_image_text || "",
        blog_text_paragraphs: blogData.blog_text_paragraphs || [],
        blog_tags: blogData.blog_tags || [],
        references: blogData.references || [],
        blog_read_size: blogData.blog_read_size || "5 mins",
        slug: blogData.slug || "",
        blog_linked_tours: blogData.blog_linked_tours || [],
        display_order_number: blogData.display_order_number || 0,
        isActive: blogData.isActive !== undefined ? blogData.isActive : true,
        isPendingApprovalFlag:
          blogData.isPendingApprovalFlag !== undefined
            ? blogData.isPendingApprovalFlag
            : false,
        append_paragraphs: false,
        // File uploads
        cover_image_file: null,
        author_image_file: null,
        coverImagePreview: blogData.blog_cover_image,
        authorImagePreview: blogData.blog_author_image,
      });
    } catch (error) {
      console.error("Failed to fetch blog data:", error);
      showMessage("Failed to load blog data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (editingBlog && editingBlog._id) {
      // Fetch fresh blog data from API
      fetchBlogData(editingBlog._id);
    } else {
      // Reset form for new blog creation
      setFormData({
        blog_main_title: "",
        blog_main_subtitle: "",
        blog_author_id: "",
        blog_author_name: "",
        blog_author_image: "",
        blog_cover_image: "",
        blog_cover_image_text: "",
        blog_text_paragraphs: [],
        blog_tags: [],
        references: [],
        blog_read_size: "5 mins",
        slug: "",
        blog_linked_tours: [],
        display_order_number: 0,
        isActive: true,
        isPendingApprovalFlag: false,
        append_paragraphs: false,
        // File uploads
        cover_image_file: null,
        author_image_file: null,
        coverImagePreview: null,
        authorImagePreview: null,
      });
    }
  }, [editingBlog]);

  const getAuthToken = () => localStorage.getItem("token");

  const handleImageChange = (field, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData((prev) => ({
          ...prev,
          [field]: file,
          [field === "cover_image_file"
            ? "coverImagePreview"
            : "authorImagePreview"]: e.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();

      if (editingBlog) {
        // For updates, send JSON data (no file uploads in updates)
        const updateData = {
          blog_main_title: formData.blog_main_title,
          blog_main_subtitle: formData.blog_main_subtitle || null,
          blog_author_id: formData.blog_author_id || "admin-user",
          blog_author_name: formData.blog_author_name,
          blog_author_image: formData.blog_author_image || null,
          blog_cover_image: formData.blog_cover_image || null,
          blog_cover_image_text: formData.blog_cover_image_text || null,
          blog_text_paragraphs: formData.blog_text_paragraphs,
          blog_tags: formData.blog_tags,
          references: formData.references,
          blog_read_size: formData.blog_read_size,
          slug: formData.slug,
          blog_linked_tours: formData.blog_linked_tours,
          display_order_number: formData.display_order_number,
          isActive: formData.isActive,
          isPendingApprovalFlag: formData.isPendingApprovalFlag,
          append_paragraphs: formData.append_paragraphs,
        };

        await axios.put(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${editingBlog._id}`,
          updateData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              accept: "application/json",
            },
          }
        );
      } else {
        // For new blogs, use FormData for file uploads
        const submitData = new FormData();

        // Add text fields
        submitData.append("blog_main_title", formData.blog_main_title);
        if (formData.blog_main_subtitle)
          submitData.append("blog_main_subtitle", formData.blog_main_subtitle);
        submitData.append(
          "blog_author_id",
          formData.blog_author_id || "admin-user"
        );
        submitData.append("blog_author_name", formData.blog_author_name);
        if (formData.blog_author_image && !formData.author_image_file) {
          submitData.append("blog_author_image", formData.blog_author_image);
        }
        if (formData.blog_cover_image && !formData.cover_image_file) {
          submitData.append("blog_cover_image", formData.blog_cover_image);
        }
        if (formData.blog_cover_image_text)
          submitData.append(
            "blog_cover_image_text",
            formData.blog_cover_image_text
          );

        // Add JSON fields
        submitData.append(
          "blog_text_paragraphs",
          JSON.stringify(formData.blog_text_paragraphs)
        );
        if (formData.blog_tags.length > 0) {
          submitData.append("blog_tags", JSON.stringify(formData.blog_tags));
        }
        if (formData.references.length > 0) {
          submitData.append("references", JSON.stringify(formData.references));
        }
        submitData.append("blog_read_size", formData.blog_read_size);
        submitData.append("slug", formData.slug);
        if (formData.blog_linked_tours.length > 0) {
          submitData.append(
            "blog_linked_tours",
            JSON.stringify(formData.blog_linked_tours)
          );
        }
        submitData.append(
          "display_order_number",
          formData.display_order_number
        );

        // Add files
        if (formData.cover_image_file) {
          submitData.append("cover_image_file", formData.cover_image_file);
        }
        if (formData.author_image_file) {
          submitData.append("author_image_file", formData.author_image_file);
        }

        await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`,
          submitData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      showMessage(`Blog ${editingBlog ? "updated" : "created"} successfully!`);
      onSuccess();
    } catch (err) {
      console.error("Failed to save blog:", err);
      showMessage(
        err.response?.data?.detail ||
          `Failed to ${editingBlog ? "update" : "create"} blog`,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const addToArray = (field, item) => {
    // Handle different types of items
    if (typeof item === "string") {
      if (!item.trim()) return;
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], item.trim()],
      }));
    } else {
      // Handle objects (references, tours, etc.)
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], item],
      }));
    }
  };

  const removeFromArray = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const steps = [
    { id: 1, title: "Basic Info", icon: FileText },
    { id: 2, title: "Content", icon: Type },
    { id: 3, title: "Media", icon: ImageIcon },
    { id: 4, title: "Settings", icon: Settings },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {editingBlog ? "Edit Blog" : "Create New Blog"}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Step {currentStep} of {steps.length}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Step Progress */}
          <div className="flex items-center mb-6">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium ${
                    step.id <= currentStep
                      ? "bg-amber-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  <step.icon className="w-5 h-5" />
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step.id < currentStep ? "bg-amber-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          <form onSubmit={(e) => e.preventDefault()}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <BasicInfoStep
                formData={formData}
                setFormData={setFormData}
                newTag={newTag}
                setNewTag={setNewTag}
                addToArray={addToArray}
                removeFromArray={removeFromArray}
              />
            )}

            {/* Step 2: Content */}
            {currentStep === 2 && (
              <ContentStep formData={formData} setFormData={setFormData} />
            )}

            {/* Step 3: Media */}
            {currentStep === 3 && (
              <MediaStep
                formData={formData}
                setFormData={setFormData}
                handleImageChange={handleImageChange}
              />
            )}

            {/* Step 4: Settings */}
            {currentStep === 4 && (
              <SettingsStep
                formData={formData}
                setFormData={setFormData}
                newReference={newReference}
                setNewReference={setNewReference}
                newTour={newTour}
                setNewTour={setNewTour}
                addToArray={addToArray}
                removeFromArray={removeFromArray}
                editingBlog={editingBlog}
              />
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-600 mt-6">
              <button
                type="button"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
                className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </button>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>

                {currentStep < steps.length ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentStep(Math.min(steps.length, currentStep + 1))
                    }
                    className="flex items-center px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={
                      loading ||
                      !formData.blog_main_title ||
                      !formData.blog_author_name ||
                      !formData.slug
                    }
                    className="flex items-center px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {loading
                      ? "Saving..."
                      : editingBlog
                      ? "Update Blog"
                      : "Create Blog"}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Step Components
const BasicInfoStep = ({
  formData,
  setFormData,
  newTag,
  setNewTag,
  addToArray,
  removeFromArray,
}) => (
  <div className="space-y-6">
    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
      Basic Information
    </h4>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Blog Title *
        </label>
        <input
          type="text"
          required
          value={formData.blog_main_title}
          onChange={(e) => {
            const title = e.target.value;
            const slug = title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "");
            setFormData({
              ...formData,
              blog_main_title: title,
              slug: slug,
            });
          }}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Enter blog title"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Blog Subtitle
        </label>
        <input
          type="text"
          value={formData.blog_main_subtitle}
          onChange={(e) =>
            setFormData({ ...formData, blog_main_subtitle: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Enter blog subtitle"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Author Name *
        </label>
        <input
          type="text"
          required
          value={formData.blog_author_name}
          onChange={(e) =>
            setFormData({ ...formData, blog_author_name: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Enter author name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Read Time
        </label>
        <input
          type="text"
          value={formData.blog_read_size}
          onChange={(e) =>
            setFormData({ ...formData, blog_read_size: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="e.g., 5 mins"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          URL Slug *
        </label>
        <input
          type="text"
          required
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="url-friendly-slug"
        />
        <p className="text-xs text-gray-500 mt-1">
          This will be used in the blog URL. Auto-generated from title.
        </p>
      </div>
    </div>

    {/* Tags */}
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Tags
      </label>
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Add a tag..."
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addToArray("blog_tags", newTag);
              setNewTag("");
            }
          }}
        />
        <button
          type="button"
          onClick={() => {
            addToArray("blog_tags", newTag);
            setNewTag("");
          }}
          className="px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {formData.blog_tags.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center px-3 py-1 text-sm bg-amber-100 text-amber-800 rounded-full"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeFromArray("blog_tags", index)}
              className="ml-2 text-amber-600 hover:text-amber-800"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  </div>
);

const ContentStep = ({ formData, setFormData }) => {
  const [rawContent, setRawContent] = useState("");
  const [editingParagraphIndex, setEditingParagraphIndex] = useState(null);
  const [newParagraph, setNewParagraph] = useState({
    paragraph_text: "",
    subheader_text: "",
    is_subheader_present_at_start_flag: false,
    is_image_present_at_end_flag: false,
    is_video_present_at_end_flag: false,
    para_end_image_url: "",
    para_end_image_text: "",
    para_end_video_url: "",
    para_end_video_text: "",
    is_quotation_flag: false,
  });

  const addParagraph = () => {
    if (!newParagraph.paragraph_text.trim()) return;

    const paragraph = {
      _id: Date.now().toString(),
      display_order: formData.blog_text_paragraphs.length + 1,
      ...newParagraph,
    };

    setFormData({
      ...formData,
      blog_text_paragraphs: [...formData.blog_text_paragraphs, paragraph],
    });

    setNewParagraph({
      paragraph_text: "",
      subheader_text: "",
      is_subheader_present_at_start_flag: false,
      is_image_present_at_end_flag: false,
      is_video_present_at_end_flag: false,
      para_end_image_url: "",
      para_end_image_text: "",
      para_end_video_url: "",
      para_end_video_text: "",
      is_quotation_flag: false,
    });
  };

  const removeParagraph = (index) => {
    setFormData({
      ...formData,
      blog_text_paragraphs: formData.blog_text_paragraphs.filter(
        (_, i) => i !== index
      ),
    });
  };

  const updateParagraph = (index, field, value) => {
    const updated = formData.blog_text_paragraphs.map((para, i) =>
      i === index ? { ...para, [field]: value } : para
    );
    setFormData({ ...formData, blog_text_paragraphs: updated });
  };

  const startEditingParagraph = (index) => {
    setEditingParagraphIndex(index);
  };

  const saveEditingParagraph = () => {
    setEditingParagraphIndex(null);
  };

  const cancelEditingParagraph = () => {
    setEditingParagraphIndex(null);
  };

  return (
    <div className="space-y-6">
      <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
        Blog Content
      </h4>

      {/* Add New Paragraph */}
      <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
        <h5 className="text-md font-medium text-gray-900 dark:text-white mb-4">
          Add New Paragraph
        </h5>

        {/* Paragraph Options */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={newParagraph.is_subheader_present_at_start_flag}
              onChange={(e) =>
                setNewParagraph({
                  ...newParagraph,
                  is_subheader_present_at_start_flag: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Has Subheader</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={newParagraph.is_quotation_flag}
              onChange={(e) =>
                setNewParagraph({
                  ...newParagraph,
                  is_quotation_flag: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Quote Style</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={newParagraph.is_image_present_at_end_flag}
              onChange={(e) =>
                setNewParagraph({
                  ...newParagraph,
                  is_image_present_at_end_flag: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Has Image</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={newParagraph.is_video_present_at_end_flag}
              onChange={(e) =>
                setNewParagraph({
                  ...newParagraph,
                  is_video_present_at_end_flag: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Has Video</span>
          </label>
        </div>

        {/* Subheader */}
        {newParagraph.is_subheader_present_at_start_flag && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Subheader
            </label>
            <input
              type="text"
              value={newParagraph.subheader_text}
              onChange={(e) =>
                setNewParagraph({
                  ...newParagraph,
                  subheader_text: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Enter subheader text"
            />
          </div>
        )}

        {/* Paragraph Content */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Paragraph Content *
          </label>
          <ClientOnlyQuill
            value={newParagraph.paragraph_text}
            onChange={(content) =>
              setNewParagraph({
                ...newParagraph,
                paragraph_text: content || "",
              })
            }
            placeholder="Write your paragraph content here..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Use rich text formatting with the editor toolbar above.
          </p>
        </div>

        {/* Image Fields */}
        {newParagraph.is_image_present_at_end_flag && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Image URL
              </label>
              <input
                type="url"
                value={newParagraph.para_end_image_url}
                onChange={(e) =>
                  setNewParagraph({
                    ...newParagraph,
                    para_end_image_url: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Image Caption
              </label>
              <input
                type="text"
                value={newParagraph.para_end_image_text}
                onChange={(e) =>
                  setNewParagraph({
                    ...newParagraph,
                    para_end_image_text: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Image caption"
              />
            </div>
          </div>
        )}

        {/* Video Fields */}
        {newParagraph.is_video_present_at_end_flag && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Video URL
              </label>
              <input
                type="url"
                value={newParagraph.para_end_video_url}
                onChange={(e) =>
                  setNewParagraph({
                    ...newParagraph,
                    para_end_video_url: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Video Caption
              </label>
              <input
                type="text"
                value={newParagraph.para_end_video_text}
                onChange={(e) =>
                  setNewParagraph({
                    ...newParagraph,
                    para_end_video_text: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Video caption"
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={addParagraph}
          disabled={!newParagraph.paragraph_text.trim()}
          className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Paragraph
        </button>
      </div>

      {/* Existing Paragraphs */}
      {formData.blog_text_paragraphs.length > 0 && (
        <div>
          <h5 className="text-md font-medium text-gray-900 dark:text-white mb-4">
            Blog Paragraphs ({formData.blog_text_paragraphs.length})
          </h5>
          <div className="space-y-4">
            {formData.blog_text_paragraphs.map((paragraph, index) => (
              <div
                key={paragraph._id || index}
                className="border border-gray-200 dark:border-gray-600 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <h6 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Paragraph {index + 1}
                    {paragraph.is_quotation_flag && (
                      <Quote className="w-4 h-4 inline ml-2" />
                    )}
                    {paragraph.is_image_present_at_end_flag && (
                      <ImageIcon className="w-4 h-4 inline ml-1" />
                    )}
                    {paragraph.is_video_present_at_end_flag && (
                      <Video className="w-4 h-4 inline ml-1" />
                    )}
                  </h6>
                  <div className="flex items-center space-x-2">
                    {editingParagraphIndex === index ? (
                      <>
                        <button
                          type="button"
                          onClick={saveEditingParagraph}
                          className="text-green-600 hover:text-green-700"
                          title="Save changes"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditingParagraph}
                          className="text-gray-600 hover:text-gray-700"
                          title="Cancel editing"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditingParagraph(index)}
                        className="text-blue-600 hover:text-blue-700"
                        title="Edit paragraph"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeParagraph(index)}
                      className="text-red-600 hover:text-red-700"
                      title="Delete paragraph"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Subheader */}
                {paragraph.is_subheader_present_at_start_flag && (
                  <div className="mb-2">
                    {editingParagraphIndex === index ? (
                      <input
                        type="text"
                        value={paragraph.subheader_text}
                        onChange={(e) =>
                          updateParagraph(
                            index,
                            "subheader_text",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="Enter subheader text"
                      />
                    ) : (
                      paragraph.subheader_text && (
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          {paragraph.subheader_text}
                        </p>
                      )
                    )}
                  </div>
                )}

                {/* Paragraph Content */}
                <div className="mb-4">
                  {editingParagraphIndex === index ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Edit Paragraph Content
                      </label>
                      <ClientOnlyQuill
                        value={paragraph.paragraph_text}
                        onChange={(content) =>
                          updateParagraph(
                            index,
                            "paragraph_text",
                            content || ""
                          )
                        }
                        placeholder="Edit your paragraph content here..."
                      />
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600 dark:text-gray-400 prose max-w-none">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: paragraph.paragraph_text,
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Image/Video URLs - only show in edit mode */}
                {editingParagraphIndex === index && (
                  <div className="space-y-4">
                    {/* Paragraph Options */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={paragraph.is_subheader_present_at_start_flag}
                          onChange={(e) =>
                            updateParagraph(
                              index,
                              "is_subheader_present_at_start_flag",
                              e.target.checked
                            )
                          }
                          className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="ml-2 text-sm">Has Subheader</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={paragraph.is_quotation_flag}
                          onChange={(e) =>
                            updateParagraph(
                              index,
                              "is_quotation_flag",
                              e.target.checked
                            )
                          }
                          className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="ml-2 text-sm">Quote Style</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={paragraph.is_image_present_at_end_flag}
                          onChange={(e) =>
                            updateParagraph(
                              index,
                              "is_image_present_at_end_flag",
                              e.target.checked
                            )
                          }
                          className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="ml-2 text-sm">Has Image</span>
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={paragraph.is_video_present_at_end_flag}
                          onChange={(e) =>
                            updateParagraph(
                              index,
                              "is_video_present_at_end_flag",
                              e.target.checked
                            )
                          }
                          className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="ml-2 text-sm">Has Video</span>
                      </label>
                    </div>

                    {/* Image Fields */}
                    {paragraph.is_image_present_at_end_flag && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Image URL
                          </label>
                          <input
                            type="url"
                            value={paragraph.para_end_image_url}
                            onChange={(e) =>
                              updateParagraph(
                                index,
                                "para_end_image_url",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="https://example.com/image.jpg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Image Caption
                          </label>
                          <input
                            type="text"
                            value={paragraph.para_end_image_text}
                            onChange={(e) =>
                              updateParagraph(
                                index,
                                "para_end_image_text",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="Image caption"
                          />
                        </div>
                      </div>
                    )}

                    {/* Video Fields */}
                    {paragraph.is_video_present_at_end_flag && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Video URL
                          </label>
                          <input
                            type="url"
                            value={paragraph.para_end_video_url}
                            onChange={(e) =>
                              updateParagraph(
                                index,
                                "para_end_video_url",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="https://youtube.com/watch?v=..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Video Caption
                          </label>
                          <input
                            type="text"
                            value={paragraph.para_end_video_text}
                            onChange={(e) =>
                              updateParagraph(
                                index,
                                "para_end_video_text",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="Video caption"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MediaStep = ({ formData, setFormData, handleImageChange }) => (
  <div className="space-y-6">
    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
      Media & Images
    </h4>

    {/* Cover Image */}
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Cover Image
      </label>
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              handleImageChange("cover_image_file", e.target.files[0])
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        {formData.coverImagePreview && (
          <div className="w-20 h-20 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden">
            <img
              src={formData.coverImagePreview}
              alt="Cover preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      <div className="mt-2">
        <input
          type="text"
          value={formData.blog_cover_image_text}
          onChange={(e) =>
            setFormData({ ...formData, blog_cover_image_text: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Cover image caption"
        />
      </div>
    </div>

    {/* Author Image */}
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Author Image
      </label>
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              handleImageChange("author_image_file", e.target.files[0])
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        {formData.authorImagePreview && (
          <div className="w-20 h-20 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden">
            <img
              src={formData.authorImagePreview}
              alt="Author preview"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        )}
      </div>
    </div>

    {/* Or URL inputs */}
    <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Or provide image URLs directly:
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cover Image URL
          </label>
          <input
            type="url"
            value={formData.blog_cover_image}
            onChange={(e) =>
              setFormData({ ...formData, blog_cover_image: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="https://example.com/cover-image.jpg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Author Image URL
          </label>
          <input
            type="url"
            value={formData.blog_author_image}
            onChange={(e) =>
              setFormData({ ...formData, blog_author_image: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="https://example.com/author-image.jpg"
          />
        </div>
      </div>
    </div>
  </div>
);

const SettingsStep = ({
  formData,
  setFormData,
  newReference,
  setNewReference,
  newTour,
  setNewTour,
  addToArray,
  removeFromArray,
  editingBlog,
}) => (
  <div className="space-y-6">
    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
      Settings & References
    </h4>

    {/* Basic Settings */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Display Order
        </label>
        <input
          type="number"
          min="0"
          value={formData.display_order_number}
          onChange={(e) =>
            setFormData({
              ...formData,
              display_order_number: parseInt(e.target.value) || 0,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      {editingBlog && (
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.checked })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Active</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.isPendingApprovalFlag}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isPendingApprovalFlag: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Pending Approval</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.append_paragraphs}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  append_paragraphs: e.target.checked,
                })
              }
              className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-sm">Append New Paragraphs</span>
          </label>
        </div>
      )}
    </div>

    {/* References */}
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        References
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
        <input
          type="text"
          value={newReference.reference_text}
          onChange={(e) =>
            setNewReference({ ...newReference, reference_text: e.target.value })
          }
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Reference title..."
        />
        <input
          type="url"
          value={newReference.reference_url}
          onChange={(e) =>
            setNewReference({ ...newReference, reference_url: e.target.value })
          }
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Reference URL..."
        />
      </div>
      <button
        type="button"
        onClick={() => {
          if (newReference.reference_text.trim()) {
            addToArray("references", newReference);
            setNewReference({ reference_text: "", reference_url: "" });
          }
        }}
        disabled={!newReference.reference_text.trim()}
        className="w-full px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-2"
      >
        <Plus className="w-4 h-4 inline mr-2" />
        Add Reference
      </button>
      <div className="space-y-1">
        {formData.references.map((ref, index) => (
          <div
            key={index}
            className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded"
          >
            <div>
              <span className="text-sm font-medium">{ref.reference_text}</span>
              {ref.reference_url && (
                <div className="text-xs text-gray-500">
                  <Link className="w-3 h-3 inline mr-1" />
                  {ref.reference_url}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeFromArray("references", index)}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>

    {/* Linked Tours */}
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Linked Tours
      </label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
        <input
          type="text"
          value={newTour.experience_slug}
          onChange={(e) =>
            setNewTour({ ...newTour, experience_slug: e.target.value })
          }
          className="md:col-span-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Experience slug (e.g., agra-fort-tour)..."
        />
        <label className="flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700">
          <input
            type="checkbox"
            checked={newTour.isActive}
            onChange={(e) =>
              setNewTour({ ...newTour, isActive: e.target.checked })
            }
            className="rounded border-gray-300 text-amber-600 focus:ring-amber-500 mr-2"
          />
          <span className="text-sm">Active</span>
        </label>
      </div>
      <button
        type="button"
        onClick={() => {
          if (newTour.experience_slug.trim()) {
            addToArray("blog_linked_tours", newTour);
            setNewTour({ experience_slug: "", isActive: true });
          }
        }}
        disabled={!newTour.experience_slug.trim()}
        className="w-full px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-2"
      >
        <Plus className="w-4 h-4 inline mr-2" />
        Add Linked Tour
      </button>
      <div className="space-y-1">
        {formData.blog_linked_tours.map((tour, index) => (
          <div
            key={index}
            className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded"
          >
            <div>
              <span className="text-sm font-medium">
                {tour.experience_slug || tour}
              </span>
              {tour.isActive !== undefined && (
                <span
                  className={`ml-2 text-xs px-2 py-1 rounded-full ${
                    tour.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {tour.isActive ? "Active" : "Inactive"}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeFromArray("blog_linked_tours", index)}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default BlogModal;
