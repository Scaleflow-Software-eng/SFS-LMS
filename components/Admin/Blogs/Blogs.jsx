"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Filter,
  Edit3,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  Calendar,
  User,
  Tag,
  Clock,
  Image as ImageIcon,
  FileText,
  Loader2,
  X,
  Save,
  ArrowLeft,
  ArrowRight,
  Upload,
  Book,
  Globe,
} from "lucide-react";
import BlogModal from "./BlogModal";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    is_active: null,
    author_id: "",
    tags: "",
    skip: 0,
    limit: 12,
  });

  // Modal states
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

  useEffect(() => {
    loadBlogs();
  }, [filters]);

  const getAuthToken = () => localStorage.getItem("token");

  const showMessage = (message, type = "success") => {
    if (type === "success") {
      setSuccess(message);
      setError(null);
      setTimeout(() => setSuccess(null), 5000);
    } else {
      setError(message);
      setSuccess(null);
      setTimeout(() => setError(null), 5000);
    }
  };

  // API functions
  const loadBlogs = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();

      const params = new URLSearchParams();
      params.append("skip", filters.skip);
      params.append("limit", filters.limit);

      if (filters.is_active !== null) {
        params.append("is_active", filters.is_active);
      }
      if (filters.author_id) {
        params.append("author_id", filters.author_id);
      }
      if (filters.tags) {
        params.append("tags", filters.tags);
      }
      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            skip: 0,
            limit: 10, // you can also add limit if needed
          },
        }
      );

      const blogData = response.data?.blogs || response.data || [];
      console.log("Fetched blogs:", blogData);
      setBlogs(Array.isArray(blogData) ? blogData : []);
    } catch (err) {
      console.error("Failed to load blogs:", err);
      showMessage("Failed to load blogs", "error");
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteBlog = async (blogId, hardDelete = false) => {
    const confirmMessage = hardDelete
      ? "Are you sure you want to permanently delete this blog? This action cannot be undone."
      : "Are you sure you want to delete this blog?";

    if (!window.confirm(confirmMessage)) return;

    try {
      setLoading(true);
      const token = getAuthToken();

      const endpoint = `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogId}/hard`;

      await axios.delete(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });

      showMessage(
        `Blog ${hardDelete ? "permanently " : ""}deleted successfully!`
      );
      loadBlogs();
    } catch (err) {
      console.error("Failed to delete blog:", err);
      showMessage(
        err.response?.data?.detail || "Failed to delete blog",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleBlogStatus = async (blogId, isActive) => {
    try {
      setLoading(true);
      const token = getAuthToken();

      await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogId}`,
        { isActive: isActive },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      showMessage(
        `Blog ${isActive ? "activated" : "deactivated"} successfully!`
      );
      loadBlogs();
    } catch (err) {
      console.error("Failed to toggle blog status:", err);
      showMessage(
        err.response?.data?.detail || "Failed to update blog status",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEditBlog = (blog) => {
    setEditingBlog(blog);
    setShowBlogModal(true);
  };

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, skip: 0 }));
    loadBlogs();
  };

  const filteredBlogs = Array.isArray(blogs) ? blogs : [];

  return (
    <div className="h-full w-full bg-gray-50 dark:bg-gray-900 overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2 text-red-700">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-2 text-green-700">
            <CheckCircle className="w-5 h-5" />
            <span>{success}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Blog Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create and manage blog articles for your website
            </p>
          </div>
          <button
            onClick={() => {
              setEditingBlog(null);
              setShowBlogModal(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Blog
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <select
              value={filters.is_active === null ? "" : filters.is_active}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  is_active:
                    e.target.value === "" ? null : e.target.value === "true",
                  skip: 0,
                })
              }
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <input
              type="text"
              placeholder="Filter by tags (comma-separated)"
              value={filters.tags}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  tags: e.target.value,
                  skip: 0,
                })
              }
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />

            <button
              onClick={handleSearch}
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Filter className="w-5 h-5 mr-2" />
              Apply Filters
            </button>
          </div>
        </div>

        {/* Blogs Grid */}
        <BlogsGrid
          blogs={filteredBlogs}
          loading={loading}
          onEdit={handleEditBlog}
          onDelete={deleteBlog}
          onToggleActive={toggleBlogStatus}
        />

        {/* Blog Modal */}
        {showBlogModal && (
          <BlogModal
            isOpen={showBlogModal}
            onClose={() => {
              setShowBlogModal(false);
              setEditingBlog(null);
            }}
            editingBlog={editingBlog}
            onSuccess={() => {
              loadBlogs();
              setShowBlogModal(false);
              setEditingBlog(null);
            }}
            showMessage={showMessage}
          />
        )}
      </div>
    </div>
  );
};

// Blogs Grid Component
const BlogsGrid = ({ blogs, loading, onEdit, onDelete, onToggleActive }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Blogs ({blogs.length})
        </h2>
      </div>

      {blogs.length === 0 ? (
        <div className="text-center py-12">
          <Book className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No blogs found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
          {blogs.map((blog, index) => (
            <BlogCard
              key={blog._id || `blog-${index}`}
              blog={blog}
              onEdit={() => onEdit(blog)}
              onDelete={(hardDelete) => onDelete(blog._id, hardDelete)}
              onToggleActive={(isActive) => onToggleActive(blog._id, isActive)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Blog Card Component
const BlogCard = ({ blog, onEdit, onDelete, onToggleActive }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getExcerpt = (paragraphs) => {
    if (!paragraphs || paragraphs.length === 0) return "No content available";
    const firstParagraph = paragraphs[0];
    const text = firstParagraph.paragraph_text || "";
    return text.length > 150 ? text.substring(0, 150) + "..." : text;
  };

  return (
    <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-shadow overflow-hidden">
      {/* Blog Cover Image */}
      {blog.blog_cover_image && (
        <div className="h-48 w-full bg-gray-200 dark:bg-gray-600 overflow-hidden">
          <img
            src={blog.blog_cover_image}
            alt={blog.blog_main_title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-2 line-clamp-2">
              {blog.blog_main_title}
            </h3>
            {blog.blog_main_subtitle && (
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 line-clamp-1">
                {blog.blog_main_subtitle}
              </p>
            )}
            <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3">
              {getExcerpt(blog.blog_text_paragraphs)}
            </p>
          </div>
          <div className="flex space-x-2 ml-4">
            <button
              onClick={onEdit}
              className="p-1 text-amber-600 hover:text-amber-700 rounded"
              title="Edit blog"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onToggleActive(!blog.isActive)}
              className={`p-1 rounded ${
                blog.isActive
                  ? "text-green-600 hover:text-green-700"
                  : "text-gray-600 hover:text-gray-700"
              }`}
              title={blog.isActive ? "Make inactive" : "Make active"}
            >
              {blog.isActive ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => onDelete(false)}
              className="p-1 text-red-600 hover:text-red-700 rounded"
              title="Delete blog"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {/* Author Info */}
          <div className="flex items-center text-sm">
            <User className="w-4 h-4 mr-2 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">
              {blog.blog_author_name}
            </span>
          </div>

          {/* Date */}
          <div className="flex items-center text-sm">
            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">
              {formatDate(blog.createdOn)}
            </span>
          </div>

          {/* Read Time */}
          {blog.blog_read_size && (
            <div className="flex items-center text-sm">
              <Clock className="w-4 h-4 mr-2 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">
                {blog.blog_read_size}
              </span>
            </div>
          )}

          {/* Tags */}
          {blog.blog_tags && blog.blog_tags.length > 0 && (
            <div className="flex items-center text-sm">
              <Tag className="w-4 h-4 mr-2 text-gray-400" />
              <div className="flex flex-wrap gap-1">
                {blog.blog_tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-amber-100 text-amber-800 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {blog.blog_tags.length > 3 && (
                  <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    +{blog.blog_tags.length - 3}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Status badges */}
          <div className="flex flex-wrap gap-1 pt-2 border-t border-gray-200 dark:border-gray-600">
            {blog.isActive ? (
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                Active
              </span>
            ) : (
              <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                Inactive
              </span>
            )}

            {blog.isPendingApprovalFlag && (
              <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                Pending Approval
              </span>
            )}

            {blog.slug && (
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                <Globe className="w-3 h-3 inline mr-1" />
                {blog.slug}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blogs;
