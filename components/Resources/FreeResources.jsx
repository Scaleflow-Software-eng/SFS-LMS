"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Sparkles, Download, BookOpen, Users, Award, TrendingUp, Star, Globe, Zap } from "lucide-react";

// Dynamically import BasicPopUpForm, so there's no SSR mismatch
const BasicPopUpForm = dynamic(
  () => import("../PopUpForm/Basic_PopUp_Form"),
  { ssr: false }
);

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Fetch free resources from the new endpoint
const getFreeResources = async () => {
  const response = await axios.get(`${API_BASE_URL}/free-resources/`);
  return response.data;
};

/**
 * Download file with Safari compatibility.
 * On Safari, direct blob downloads are blocked, so we fallback to setting window.location to the fileUrl
 * which prioritizes file download headers from the server. On other browsers, fallback to blob download.
 */
const downloadFile = async (fileUrl, fileName) => {
  try {
    const isSafari =
      /^((?!chrome|android).)*safari/i.test(navigator.userAgent) &&
      !/chrome/i.test(navigator.userAgent);

    if (isSafari) {
      // Direct download for Safari: just redirect to fileUrl for download behavior
      // (Force open as download if CORS and content-disposition are set on server)
      // Will open in the same tab; this is the most reliable for Safari
      window.location.href = fileUrl;
      return;
    }
    // For other browsers, try blob method
    const response = await axios.get(fileUrl, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName || 'resource');
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    // fallback if download fails, try to open as link (e.g. for PDFs)
    window.open(fileUrl, "_blank", "noopener");
  }
};

const FreeResources = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [resourceToOpen, setResourceToOpen] = useState(null);
  const [resources, setResources] = useState([]);
  const [stats, setStats] = useState({
    totalDownloads: 15420,
    activeUsers: 8350,
    resourcesCount: 0
  });

  useEffect(() => {
    getFreeResources()
      .then((data) => {
        const resourcesArray = Array.isArray(data?.resources) ? data.resources : [];
        setResources(resourcesArray);
        setStats(prev => ({ ...prev, resourcesCount: resourcesArray.length }));
      })
      .catch((error) => {
        console.error('Error fetching resources:', error);
      });
  }, []);

  // When form is submitted successfully, download or open the file
  const handlePopupFormSubmit = async () => {
    setIsPopupOpen(false);

    if (
      resourceToOpen &&
      resourceToOpen.file_url &&
      typeof window !== "undefined"
    ) {
      // Try to infer file name from URL or fallback
      let fileName = "resource";
      try {
        const urlObj = new URL(resourceToOpen.file_url);
        fileName = decodeURIComponent(urlObj.pathname.split("/").pop()) || "resource";
      } catch {}
      await downloadFile(resourceToOpen.file_url, fileName);
    }
    setResourceToOpen(null);
  };

  const handleAccessClick = (resource) => {
    setResourceToOpen(resource);
    setIsPopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
    setResourceToOpen(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50/30 to-indigo-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-300 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.15, 0.25, 0.15]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-300 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full blur-3xl"
        />
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-700"></div>
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16 md:py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20"
            >
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-semibold">100% Free • No Credit Card Required</span>
            </motion.div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
              Unlock Your Learning
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-200 to-orange-300">
                Potential Today
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Access premium educational resources, guides, and tools curated by industry experts. Start your journey to mastery with zero barriers.
            </p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-4 mb-12"
            >
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-all">
                <BookOpen className="w-5 h-5 text-yellow-300" />
                <span className="font-semibold">Expert Curated</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-all">
                <Download className="w-5 h-5 text-yellow-300" />
                <span className="font-semibold">Instant Access</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-all">
                <Award className="w-5 h-5 text-yellow-300" />
                <span className="font-semibold">Premium Quality</span>
              </div>
            </motion.div>

            {/* Stats Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
            >
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="w-6 h-6 text-yellow-300" />
                  <div className="text-4xl font-bold">{stats.totalDownloads.toLocaleString()}+</div>
                </div>
                <div className="text-blue-100 font-medium">Resources Downloaded</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Users className="w-6 h-6 text-yellow-300" />
                  <div className="text-4xl font-bold">{stats.activeUsers.toLocaleString()}+</div>
                </div>
                <div className="text-blue-100 font-medium">Active Learners</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <BookOpen className="w-6 h-6 text-yellow-300" />
                  <div className="text-4xl font-bold">{stats.resourcesCount}+</div>
                </div>
                <div className="text-blue-100 font-medium">Free Resources</div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full h-12 md:h-20">
            <path
              fill="#ffffff"
              fillOpacity="1"
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            ></path>
          </svg>
        </div>
      </div>

      {/* Trust Indicator */}
      <div className="bg-gradient-to-r from-blue-100 via-purple-100 to-indigo-100 py-4 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center text-gray-700 font-medium flex items-center justify-center gap-2 flex-wrap"
          >
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span>Rated 4.9/5</span>
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="flex items-center gap-1">
              <Globe className="w-4 h-4 text-blue-600" />
              <span>Trusted by thousands worldwide</span>
            </span>
          </motion.p>
        </div>
      </div>

      {/* Resources Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full mb-6"
          >
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="text-indigo-700 font-semibold text-sm">Premium Resources</span>
          </motion.div>

          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-blue-700 via-purple-700 to-indigo-700 bg-clip-text text-transparent">
            Explore Our Free Resources
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Hand-picked educational materials designed to accelerate your learning journey. Simply enter your email to get instant access.
          </p>
        </motion.div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {resources.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="inline-block p-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-4"
              >
                <BookOpen className="w-16 h-16 text-blue-600" />
              </motion.div>
              <p className="text-gray-500 text-lg font-medium">
                No free resources available at the moment.
              </p>
              <p className="text-gray-400 text-sm mt-2">
                Check back soon for new content!
              </p>
            </div>
          ) : (
            resources.map((resource, index) => {
              // Use image_url from backend, or fallback to placeholder if needed
              const resourceImage = resource.image_url && resource.image_url !== "" ? resource.image_url : null;
              return (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.4 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden flex flex-col border-2 border-gray-100 hover:border-blue-200 relative"
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 via-purple-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:via-purple-500/5 group-hover:to-indigo-500/5 transition-all duration-300 pointer-events-none z-10"></div>
                  
                  <div className="relative overflow-hidden">
                    <div className="relative h-48 w-full overflow-hidden">
                      {resourceImage && (
                        <Image
                          src={resourceImage}
                          alt={resource.title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      )}
                      {/* Gradient overlay on image */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                    </div>
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl z-20">
                      FREE
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow relative z-10">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {resource.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed flex-grow line-clamp-3">
                      {resource.description || ""}
                    </p>
                    
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <motion.button
                        onClick={() => handleAccessClick(resource)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white px-5 py-3 rounded-xl transition-all text-base font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
                      >
                        <Download className="w-5 h-5 group-hover:animate-bounce" />
                        Get Instant Access
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 py-16 px-6 mt-16 relative z-10">
        <div className="max-w-4xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Your Skills?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of learners who are already advancing their careers with our free resources.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                <span>No spam, ever</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                <span>Unsubscribe anytime</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                <span>Secure & private</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Popup form for getting access */}
      <BasicPopUpForm
        isOpen={isPopupOpen}
        onClose={handlePopupClose}
        onSubmit={handlePopupFormSubmit}
      />
    </div>
  );
};

export default FreeResources;
