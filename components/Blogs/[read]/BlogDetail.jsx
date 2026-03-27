"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, User, Calendar, Tag, Share2, Facebook, Twitter, Linkedin, Copy, Check } from "lucide-react";

const BACKEND_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`;

export default function BlogDetail({ slug }) {
  const router = useRouter();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      setLoading(true);
      setError(null);
      try {
        // !! Replace below with your actual backend endpoint !!
        const res = await fetch(`${BACKEND_URL}?slug=${encodeURIComponent(slug)}`);
        if (!res.ok) {
          throw new Error("Failed to fetch blog details");
        }
        const data = await res.json();
        // Assume API returns { blogs: [...] }
        const found = Array.isArray(data.blogs)
          ? data.blogs.find((b) => b.slug === slug)
          : null;

        if (found) {
          setBlog(found);
        } else {
          setError("Blog not found");
        }
      } catch (err) {
        setError("Failed to load blog content");
      } finally {
        setLoading(false);
      }
    };
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const copyToClipboard = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareOnSocial = (platform) => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(blog?.main_title || "");
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
    };
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], "_blank", "width=600,height=400");
    }
  };

  // Render backend HTML for each blog paragraph
  const renderBlogContent = (paragraphs) => {
    if (!paragraphs || !Array.isArray(paragraphs) || paragraphs.length === 0) return null;
    return paragraphs.map((para, idx) => (
      <div key={idx} className="mb-6">
        {para.image && (
          <div className="w-full h-64 relative mb-4 rounded-xl overflow-hidden shadow">
            <Image
              src={para.image}
              alt={blog.main_title + " paragraph image"}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div
          className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:list-disc prose-li:marker:text-indigo-600"
          dangerouslySetInnerHTML={{ __html: para.content }}
        />
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading blog...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-red-600 text-lg mb-4">{error || "Blog not found"}</p>
          <button
            onClick={() => router.push("/blogs")}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      {/* Back Button */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.push("/blogs")}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Blogs
        </motion.button>
      </div>

      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Cover Image */}
          {blog.cover_image && (
            <div className="relative h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden mb-8 shadow-xl">
              <Image
                src={blog.cover_image}
                alt={blog.main_title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Blog Header */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-lg mb-8">
            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {blog.tags && blog.tags.length > 0 ? (
                blog.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))
              ) : null}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-800 mb-6 leading-tight">
              {blog.main_title}
            </h1>
            {blog.subtitle && (
              <h2 className="text-xl sm:text-2xl font-medium text-gray-600 mb-4">{blog.subtitle}</h2>
            )}

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm sm:text-base text-gray-600 mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" />
                <span className="font-medium">{blog.author_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <span>{formatDate(blog.created_on)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                <span>{blog.read_size ? `${blog.read_size} read` : undefined}</span>
              </div>
            </div>

            {/* Share Buttons */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">Share:</span>
              <button
                onClick={() => shareOnSocial("facebook")}
                className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
                aria-label="Share on Facebook"
              >
                <Facebook size={18} />
              </button>
              <button
                onClick={() => shareOnSocial("twitter")}
                className="p-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-600 transition-colors"
                aria-label="Share on Twitter"
              >
                <Twitter size={18} />
              </button>
              <button
                onClick={() => shareOnSocial("linkedin")}
                className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                aria-label="Share on LinkedIn"
              >
                <Linkedin size={18} />
              </button>
              <button
                onClick={copyToClipboard}
                className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors flex items-center gap-1"
                aria-label="Copy link"
              >
                {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                {copied && <span className="text-xs text-green-600">Copied!</span>}
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Blog Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 lg:p-12 shadow-lg"
        >
          {renderBlogContent(blog.blog_paragraph)}
        </motion.div>
      </div>

      {/* Related Blogs or CTA */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-center text-white shadow-xl"
        >
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Start Learning?</h2>
          <p className="text-indigo-100 mb-6 max-w-2xl mx-auto">
            Join thousands of learners mastering languages with our expert-led courses and personalized guidance.
          </p>
          <button
            onClick={() => router.push("/shop")}
            className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-colors shadow-lg"
          >
            Explore Courses
          </button>
        </motion.div>
      </div>
    </article>
  );
}

