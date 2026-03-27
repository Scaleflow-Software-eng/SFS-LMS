"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, User, Calendar, Search, Sparkles, TrendingUp, X } from "lucide-react";

const BACKEND_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`;

export default function Blogs() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBlogs() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(BACKEND_URL);
        if (!res.ok) throw new Error(`Error: ${res.status}`);
        const blogsData = await res.json();

        if (blogsData && blogsData.blogs) {
          // Fetch all blogs, no status filter
          const sortedBlogs = [...blogsData.blogs].sort((a, b) => {
            return new Date(b.created_on) - new Date(a.created_on);
          });
          setBlogs(sortedBlogs);
          setFilteredBlogs(sortedBlogs);
        } else {
          setBlogs([]);
          setFilteredBlogs([]);
        }
      } catch (err) {
        setError("Failed to load blogs. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  const allTags = React.useMemo(() => {
    const tagsArr = blogs.flatMap((blog) => blog.tags && Array.isArray(blog.tags) ? blog.tags : []);
    return ["All", ...Array.from(new Set(tagsArr))];
  }, [blogs]);

  useEffect(() => {
    let filtered = [...blogs];
    if (searchQuery.trim()) {
      filtered = filtered.filter((blog) => {
        const titleMatch = blog.main_title && blog.main_title.toLowerCase().includes(searchQuery.toLowerCase());
        const subtitleMatch = blog.subtitle && blog.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
        const authorMatch = blog.author_name && blog.author_name.toLowerCase().includes(searchQuery.toLowerCase());
        const tagMatch =
          blog.tags &&
          Array.isArray(blog.tags) &&
          blog.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
        const contentMatch = blog.blog_paragraph && blog.blog_paragraph.some(
          (par) => (par.content || "").toLowerCase().includes(searchQuery.toLowerCase())
        );
        return titleMatch || subtitleMatch || authorMatch || tagMatch || contentMatch;
      });
    }
    if (selectedTag !== "All") {
      filtered = filtered.filter((blog) =>
        Array.isArray(blog.tags) && blog.tags.includes(selectedTag)
      );
    }
    setFilteredBlogs(filtered);
  }, [searchQuery, selectedTag, blogs]);

  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date)) return "";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function handleBlogClick(blog) {
    if (!blog.slug) return;
    router.push(`/blogs/${blog.slug}`);
  }

  if (loading) {
    return (
      <section className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 px-6 py-16 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-indigo-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600 font-medium">Loading amazing content...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 px-6 py-16 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-red-100"
        >
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-red-600 text-lg font-semibold mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium"
          >
            Try Again
          </button>
        </motion.div>
      </section>
    );
  }

  const featuredBlog = filteredBlogs[0];

  return (
    <section className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section with Animated Gradient */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-20 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-indigo-400/20 via-purple-400/20 to-pink-400/20 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full mb-6 border border-indigo-200/50">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-700">Latest Insights & Stories</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 mb-6 leading-tight">
              Discover. Learn. Grow.
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Explore powerful stories, expert guides, and actionable tips to transform your language learning journey
            </p>
          </motion.div>
        </div>

        {/* Enhanced Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-12 sm:mb-16"
        >
          {/* Search Bar with Glass Effect */}
          <div className="relative mb-8 max-w-3xl mx-auto group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by title, content, author, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-transparent focus:outline-none text-gray-800 placeholder-gray-400 text-base"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Tag Filters with Better Styling */}
          <div className="flex flex-wrap gap-3 justify-center max-w-5xl mx-auto">
            {allTags.map((tag) => (
              <motion.button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  selectedTag === tag
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30"
                    : "bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200/50 hover:border-indigo-200 hover:shadow-md"
                }`}
              >
                {tag}
              </motion.button>
            ))}
          </div>

          {/* Results Count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mt-6"
          >
            <p className="text-sm text-gray-500 font-medium">
              {filteredBlogs.length} {filteredBlogs.length === 1 ? 'article' : 'articles'} found
            </p>
          </motion.div>
        </motion.div>

        {/* Featured Blog (if exists and showing all) */}
        {featuredBlog && selectedTag === "All" && !searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-16"
          >
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-800">Featured Article</h2>
            </div>
            <div
              onClick={() => handleBlogClick(featuredBlog)}
              className="group relative bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500 cursor-pointer border border-white/50"
            >
              <div className="grid lg:grid-cols-2 gap-0">
                <div className="relative h-64 lg:h-auto overflow-hidden">
                  {featuredBlog.cover_image ? (
                    <Image
                      src={featuredBlog.cover_image}
                      alt={featuredBlog.main_title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
                      <span className="text-4xl font-black text-white/30">
                        {featuredBlog.cover_image_text || featuredBlog.main_title?.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent lg:hidden"></div>
                </div>
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  {Array.isArray(featuredBlog.tags) && featuredBlog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {featuredBlog.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <h3 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors leading-tight">
                    {featuredBlog.main_title}
                  </h3>
                  {featuredBlog.subtitle && (
                    <p className="text-indigo-600 font-semibold mb-4">{featuredBlog.subtitle}</p>
                  )}
                  <p className="text-gray-600 text-base mb-6 line-clamp-3 leading-relaxed">
                    {featuredBlog.blog_paragraph && featuredBlog.blog_paragraph.length > 0
                      ? (featuredBlog.blog_paragraph[0].content || "").replace(/<[^>]+>/g, " ").slice(0, 200) + "..."
                      : ""}
                  </p>
                  <div className="flex items-center gap-6 text-sm text-gray-500 mb-6">
                    <span className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold text-xs">
                        {featuredBlog.author_name?.charAt(0) || "A"}
                      </div>
                      <span className="font-medium">{featuredBlog.author_name || "Anonymous"}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {formatDate(featuredBlog.created_on)}
                    </span>
                    {featuredBlog.read_size && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {featuredBlog.read_size}
                      </span>
                    )}
                  </div>
                  <button className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:gap-4 transition-all group-hover:text-indigo-700">
                    Read Full Article
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Blog Grid */}
        <AnimatePresence mode="wait">
          {filteredBlogs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-20"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-600 text-xl font-semibold mb-2">No articles found</p>
              <p className="text-gray-500">
                Try adjusting your search or filter criteria
              </p>
              {(searchQuery || selectedTag !== "All") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTag("All");
                  }}
                  className="mt-6 px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                >
                  Clear Filters
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedTag === "All" && !searchQuery ? "All Articles" : "Results"}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredBlogs.slice(selectedTag === "All" && !searchQuery ? 1 : 0).map((blog, index) => (
                  <motion.div
                    key={blog.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.4 }}
                    onClick={() => handleBlogClick(blog)}
                    className="group relative bg-white/90 backdrop-blur-xl rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer border border-white/50 flex flex-col"
                  >
                    {/* Image */}
                    <div className="relative h-56 overflow-hidden bg-gradient-to-br from-indigo-100 to-purple-100">
                      {blog.cover_image ? (
                        <Image
                          src={blog.cover_image}
                          alt={blog.main_title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      ) : blog.cover_image_text ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400">
                          <span className="text-3xl font-black text-white/40 p-4 text-center">
                            {blog.cover_image_text}
                          </span>
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-6xl font-black text-indigo-200">
                            {blog.main_title?.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex flex-col flex-grow">
                      {/* Tags */}
                      {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {blog.tags.slice(0, 2).map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                        {blog.main_title}
                      </h3>

                      {/* Subtitle */}
                      {blog.subtitle && (
                        <p className="text-indigo-600 text-sm font-semibold mb-3 line-clamp-1">
                          {blog.subtitle}
                        </p>
                      )}

                      {/* Excerpt */}
                      <p className="text-gray-600 text-sm mb-4 flex-grow line-clamp-3 leading-relaxed">
                        {blog.blog_paragraph && blog.blog_paragraph.length > 0
                          ? (blog.blog_paragraph[0].content || "").replace(/<[^>]+>/g, " ").slice(0, 120) + "..."
                          : ""}
                      </p>

                      {/* Meta */}
                      <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold text-[10px]">
                            {blog.author_name?.charAt(0) || "A"}
                          </div>
                          <span className="font-medium">{blog.author_name || "Anonymous"}</span>
                        </div>
                        {blog.read_size && (
                          <span className="flex items-center gap-1 text-gray-400">
                            <Clock className="w-3.5 h-3.5" />
                            {blog.read_size}
                          </span>
                        )}
                      </div>

                      {/* Read More */}
                      <button className="flex items-center gap-2 text-indigo-600 font-bold hover:gap-3 transition-all group-hover:text-indigo-700 mt-4 text-sm">
                        Read More
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}