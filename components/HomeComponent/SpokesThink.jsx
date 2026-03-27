"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

const BACKEND_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/blogs`;

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const SpokesThink = () => {
  const words = ["Read", "What", "Our", "Spokes", "Thinks"];

  const [allBlogs, setAllBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    async function fetchBlogs() {
      setLoading(true);
      setErr(null);
      try {
        const response = await fetch(BACKEND_URL);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();

        // Get up to 3 blogs, newest first
        let fetchedBlogs = [];
        if (Array.isArray(data.blogs)) {
          fetchedBlogs = [...data.blogs]
            .sort((a, b) => {
              if (a.created_on && b.created_on) {
                return new Date(b.created_on) - new Date(a.created_on);
              }
              return 0;
            })
            .slice(0, 3);
        }
        setAllBlogs(fetchedBlogs);
      } catch (e) {
        setErr("Could not load blogs.");
        setAllBlogs([]);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  return (
    <motion.section
      className="py-12 sm:py-16 bg-gray-50"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
      variants={containerVariants}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-gray-600 text-sm sm:text-base mb-6"
        >
          From the <span className="font-semibold text-gray-800">My Language Guru</span> Blog
        </motion.p>
        {/* Two-column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8 items-start">
          {/* LEFT SIDE - Title Words */}
          <motion.div
            className="col-span-1 flex flex-col justify-center"
            variants={containerVariants}
          >
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-4 text-center">
              {words.map((word, index) => (
                <motion.div
                  key={index}
                  className="bg-white rounded-lg shadow-lg p-3 sm:p-4 font-bold text-blue-900 text-lg sm:text-xl md:text-2xl"
                  variants={itemVariants}
                  whileHover={{
                    y: -5,
                    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                  }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  {word}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT SIDE - All Blogs */}
          <motion.div
            className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8"
            variants={containerVariants}
          >
            {loading ? (
              <div className="md:col-span-3 flex items-center justify-center min-h-[180px]">
                <span className="text-gray-400">Loading blogs...</span>
              </div>
            ) : err ? (
              <div className="md:col-span-3 text-center text-red-500">{err}</div>
            ) : allBlogs.length === 0 ? (
              <div className="md:col-span-3 text-center text-gray-400">No blogs found.</div>
            ) : (
              allBlogs.map((blog, index) => (
                <Link
                  key={blog.id || index}
                  href={
                    blog.slug ? `/blogs/${blog.slug}` : "#"
                  }
                  className="block"
                >
                  <motion.div
                    className="bg-white rounded-lg p-4 sm:p-6 shadow-lg h-full flex flex-col cursor-pointer"
                    variants={itemVariants}
                    whileHover={{
                      y: -5,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mb-4">
                      <div className="w-full h-32 bg-gray-200 rounded-lg mb-4 overflow-hidden relative">
                        {blog.cover_image ? (
                          <Image
                            src={blog.cover_image}
                            alt={blog.main_title || blog.title || "Blog Cover"}
                            fill
                            className="object-cover"
                          />
                        ) : blog.cover_image_text ? (
                          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400">
                            <span className="text-2xl font-black text-white/50 p-2 text-center">
                              {blog.cover_image_text}
                            </span>
                          </div>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-400 to-purple-500">
                            <span className="text-white text-4xl">
                              {blog.main_title && blog.main_title[0]
                                ? blog.main_title[0]
                                : "🧑‍🏫"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-4 flex-grow">
                      <h4 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {blog.main_title || blog.title}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {blog.author_name || blog.author || "Anonymous"}
                      </p>
                      <p className="text-xs text-gray-500 mb-4 line-clamp-3">
                        {
                          blog.excerpt ||
                          (blog.blog_paragraph &&
                            Array.isArray(blog.blog_paragraph) &&
                            blog.blog_paragraph.length > 0
                            ? (blog.blog_paragraph[0].content || "")
                                .replace(/<[^>]+>/g, " ")
                                .slice(0, 120) + "..."
                            : "")
                        }
                      </p>
                    </div>

                    <motion.div
                      className="flex items-center space-x-4 mt-auto"
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="text-orange-500 text-sm font-semibold">
                        Read Blog →
                      </span>
                      <div className="w-6 h-6 bg-indigo-600 rounded"></div>
                    </motion.div>
                  </motion.div>
                </Link>
              ))
            )}
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

export default SpokesThink;
