"use client";

import React, { useState, useEffect } from "react";

import axios from "axios";

import BlogModal from "./BlogModal";

import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Filter,
  X,
  Clock,
  Tag as TagIcon,
  User,
  Calendar,
} from "lucide-react";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState(null);

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [filterActive, setFilterActive] = useState(true);
  const [filterPending, setFilterPending] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [limit] = useState(10);

  // Available tags (extracted from blogs)
  const [availableTags, setAvailableTags] = useState([]);

  useEffect(() => {
    fetchBlogs();
  }, [searchQuery, selectedTag, filterActive, filterPending, currentPage]);

  const fetchBlogs = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page: currentPage,
          limit: limit,
          ...(searchQuery && { search: searchQuery }),
          ...(selectedTag && { tag: selectedTag }),
          ...(filterActive !== null && { is_active: filterActive }),
          ...(filterPending !== null && { is_pending_approval: filterPending }),
        },
      };

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`,
        config
      );
      setBlogs(response.data.blogs || []);
      setTotalCount(response.data.total || 0);

      // Extract unique tags from all blogs
      const tags = new Set();
      response.data.blogs?.forEach((blog) => {
        blog.tags?.forEach((tag) => tags.add(tag));
      });
      setAvailableTags(Array.from(tags));
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBlog = () => {
    setBlogToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditBlog = (blog) => {
    setBlogToEdit(blog);
    setIsModalOpen(true);
  };

  const handleDeleteBlog = async (blogId) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      const token = localStorage.getItem("access_token");
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blogId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchBlogs();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete blog");
    }
  };

  const handleToggleActive = async (blog) => {
    try {
      const token = localStorage.getItem("access_token");
      const payload = { is_active: !blog.is_active };
      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));

      await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs/${blog.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchBlogs();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to toggle blog status");
    }
  };

  const handleModalSuccess = () => {
    fetchBlogs();
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTag("");
    setFilterActive(true);
    setFilterPending(null);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {/* <div className="flex justify-between items-center mb-8"> */}
          {/* <div>
            <h1 className="text-4xl font-bold text-black mb-2">
              Blog Management
            </h1>
            <p className="text-gray-700">
              Manage all your blog posts in one place
            </p>
          </div> */}
          
        {/* </div> */}

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl dark:bg-black p-4 mb-6 border border-gray-200">
          
          <div className="flex flex-col md:flex-row gap-4">
          <button
            onClick={handleCreateBlog}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition shadow-lg"
          >
            <Plus size={20} />
            Create Blog
          </button>
            {/* Search */}
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search by title or subtitle..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:text-white rounded-lg text-black placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg transition ${
                showFilters
                  ? "bg-blue-500 text-white"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              <Filter size={20} />
              Filters
            </button>

            {/* Clear Filters */}
            {(searchQuery ||
              selectedTag ||
              filterActive !== true ||
              filterPending !== null) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
              >
                <X size={20} />
                Clear
              </button>
            )}
          </div>

          {/* Extended Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tag Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Tag
                </label>
                <select
                  value={selectedTag}
                  onChange={(e) => {
                    setSelectedTag(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-black focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Tags</option>
                  {availableTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>

              {/* Active Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filterActive === null ? "" : filterActive.toString()}
                  onChange={(e) => {
                    setFilterActive(
                      e.target.value === "" ? null : e.target.value === "true"
                    );
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-black focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              {/* Pending Approval */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Approval
                </label>
                <select
                  value={filterPending === null ? "" : filterPending.toString()}
                  onChange={(e) => {
                    setFilterPending(
                      e.target.value === "" ? null : e.target.value === "true"
                    );
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-black focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="true">Pending Approval</option>
                  <option value="false">Approved</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-black"></div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-600 text-xl mb-4">No blogs found</div>
            <button
              onClick={handleCreateBlog}
              className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
            >
              <Plus size={20} />
              Create Your First Blog
            </button>
          </div>
        ) : (
          <>
            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {blogs.map((blog) => (
                <div
                  key={blog.id}
                  className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-black hover:shadow-lg transition-all duration-300"
                >
                  {/* Cover Image */}
                  {blog.cover_image ? (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={blog.cover_image}
                        alt={blog.main_title}
                        className="w-full h-full object-cover"
                      />
                      {blog.cover_image_text && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                          <p className="text-white text-sm">
                            {blog.cover_image_text}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-48 bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-400 text-4xl font-bold">
                        {blog.main_title?.charAt(0) || "B"}
                      </span>
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-5">
                    {/* Status Badges */}
                    <div className="flex gap-2 mb-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          blog.is_active
                            ? "bg-green-50 text-green-700 border border-green-300"
                            : "bg-red-50 text-red-700 border border-red-300"
                        }`}
                      >
                        {blog.is_active ? "Active" : "Inactive"}
                      </span>
                      {blog.is_pending_approval && (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-300">
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-black mb-2 line-clamp-2">
                      {blog.main_title}
                    </h3>

                    {/* Subtitle */}
                    {blog.subtitle && (
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {blog.subtitle}
                      </p>
                    )}

                    {/* Meta Info */}
                    <div className="space-y-2 mb-4">
                      {blog.read_size && (
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                          <Clock size={16} className="text-gray-700" />
                          <span>{blog.read_size}</span>
                        </div>
                      )}

                      {blog.author_name && (
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                          <User size={16} className="text-gray-700" />
                          <span>{blog.author_name}</span>
                        </div>
                      )}

                      {blog.created_on && (
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                          <Calendar size={16} className="text-gray-700" />
                          <span>
                            {new Date(blog.created_on).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {blog.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs flex items-center gap-1 border border-gray-300"
                          >
                            <TagIcon size={12} />
                            {tag}
                          </span>
                        ))}
                        {blog.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs border border-gray-300">
                            +{blog.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Paragraph Count */}
                    {blog.blog_paragraph && (
                      <div className="text-sm text-gray-600 mb-4">
                        {blog.blog_paragraph.length} content blocks
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditBlog(blog)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition"
                      >
                        <Edit size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleToggleActive(blog)}
                        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition border ${
                          blog.is_active
                            ? "bg-yellow-50 text-yellow-700 border-yellow-300 hover:bg-yellow-100"
                            : "bg-green-50 text-green-700 border-green-300 hover:bg-green-100"
                        }`}
                      >
                        {blog.is_active ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>

                      <button
                        onClick={() => handleDeleteBlog(blog.id)}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-white text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-white border border-gray-300 text-black rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-4 py-2 rounded-lg transition ${
                          currentPage === page
                            ? "bg-blue-500 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-white border border-gray-300 text-black rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            )}

            {/* Stats */}
            <div className="mt-6 text-center text-gray-700">
              Showing {blogs.length} of {totalCount} blogs
            </div>
          </>
        )}
      </div>

      {/* Blog Modal */}
      <BlogModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        blogToEdit={blogToEdit}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
};

export default Blogs;
