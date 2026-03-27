"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/Common/Header";
import Footer from "@/components/Common/Footer";
import { BookOpen, Download, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Dynamically import so it always only runs client-side
const BasicPopUpForm = dynamic(
  () => import("@/components/PopUpForm/Basic_PopUp_Form"),
  { ssr: false }
);

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Helper to get resource image if available (url, image, thumbnail, cover, etc)
function getResourceImage(resource) {
  if (!resource) return null;
  return (
    resource.image ||
    resource.thumbnail ||
    resource.cover_image ||
    resource.cover ||
    resource.image_url ||
    resource.thumbnail_url ||
    null
  );
}

// Utility to detect Safari browser
function isSafariBrowser() {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  // It's Safari if it's not Chrome or Android and includes "Safari"
  return (
    /^((?!chrome|android).)*safari/i.test(ua) &&
    !/chrome|crios|chromium/i.test(ua)
  );
}

// Generic cross-browser file download helper (Safari compatible)
async function crossBrowserDownload(fileUrl, fileName = "resource") {
  try {
    // Safari: cannot use <a download ...>, must set window.location.href
    if (isSafariBrowser()) {
      // Open the file in the current tab (best for Safari downloads)
      window.location.href = fileUrl;
      return;
    }
    // Other browsers: try blob
    const res = await fetch(fileUrl);
    if (!res.ok) throw new Error("File fetch failed");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName || "resource");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    // fallback: try opening in new tab;
    window.open(fileUrl, "_blank", "noopener");
  }
}

export default function FrenchGrammarPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For PopUp download flow
  const [downloadPopUpOpen, setDownloadPopUpOpen] = useState(false);
  const [downloadResource, setDownloadResource] = useState(null);

  useEffect(() => {
    async function fetchFrenchResources() {
      setLoading(true);
      setError(null);
      try {
        // Step 1: First call the API to get all resources
        const res = await fetch(`${API_BASE_URL}/free-resources/`);
        if (!res.ok) {
          throw new Error("Failed to fetch resources");
        }
        let data = await res.json();

        // Accommodate different backend response styles
        let resourcesArray = [];
        if (Array.isArray(data)) {
          resourcesArray = data;
        } else if (Array.isArray(data.resources)) {
          resourcesArray = data.resources;
        } else if (Array.isArray(data.data)) {
          resourcesArray = data.data;
        } else {
          resourcesArray = [];
        }

        // Step 2: Check each resource's details and search for "french" keyword
        const filteredResources = [];

        for (const resource of resourcesArray) {
          // Check all possible fields where "french" might appear
          let searchableText = "";

          // Collect all text fields that might contain "french"
          const fieldsToCheck = [
            resource?.title,
            resource?.name,
            resource?.description,
            resource?.category,
            resource?.type,
            resource?.file_type,
            resource?.language,
            resource?.tags,
            resource?.resource_name,
            resource?.resource_title,
          ];

          // Combine all fields into a searchable string
          fieldsToCheck.forEach((field) => {
            if (field) {
              if (Array.isArray(field)) {
                searchableText += " " + field.join(" ").toLowerCase();
              } else {
                searchableText += " " + String(field).toLowerCase();
              }
            }
          });

          // Also check if the entire resource object stringified contains "french"
          const resourceString = JSON.stringify(resource).toLowerCase();

          // Check if "french" appears anywhere
          const hasFrench =
            searchableText.includes("french") || resourceString.includes("french");

          if (hasFrench) {
            filteredResources.push(resource);
          }
        }

        setResources(filteredResources);
      } catch (err) {
        setError(err?.message || "Error loading resources");
      }
      setLoading(false);
    }

    fetchFrenchResources();
  }, []);

  // Helper to decide if resource has a download link
  function getDownloadStatus(resource) {
    if (!resource) return "not-available";
    if (resource.download_url || resource.url || resource.file_url) {
      return "available";
    }
    return "not-available";
  }

  // Find the downloadable link for the resource
  function getResourceDownloadLink(resource) {
    return resource?.file_url || resource?.download_url || resource?.url || "#";
  }

  // PopUp download flow: After form submits, actually start download
  const handlePopUpDownloadSubmit = async (formFields) => {
    if (!downloadResource) return;
    const downloadUrl = getResourceDownloadLink(downloadResource);

    if (downloadUrl && downloadUrl !== "#") {
      let filename =
        downloadResource.title ||
        downloadResource.name ||
        downloadResource.resource_title ||
        "resource";
      filename = filename.replace(/\s+/g, "_");
      let ext = "";
      if (downloadResource.file_url)
        ext =
          "." +
          (downloadResource.file_url.split(".").pop() || "")
            .split("?")[0]
            .substr(0, 5);
      const finalFilename = `${filename}${ext}`;

      // Use cross-browser download helper with Safari special handling
      await crossBrowserDownload(downloadUrl, finalFilename);
    }
    setDownloadPopUpOpen(false);
    setDownloadResource(null);
  };

  // PopUp download flow: close popup
  const handlePopUpDownloadClose = () => {
    setDownloadPopUpOpen(false);
    setDownloadResource(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-12 sm:py-16">
          {/* Header Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-4">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span className="text-blue-600 font-semibold text-sm">
                Free Resource
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              French Grammar Guides
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Master French grammar with our comprehensive guides, exercises,
              and practice materials. From beginner basics to advanced
              structures.
            </p>
          </div>

          {/* Loading/Errors/Empty */}
          {loading ? (
            <div className="text-center my-16 text-blue-600 font-semibold text-xl animate-pulse">
              Loading French resources...
            </div>
          ) : error ? (
            <div className="text-center my-16 text-red-600 font-semibold text-lg">
              {error}
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center my-16 text-gray-600 font-semibold text-lg">
              No French grammar resources found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {resources.map((resource, index) => {
                if (!resource) return null;
                const downloadStatus = getDownloadStatus(resource);
                const resourceImage = getResourceImage(resource);

                return (
                  <div
                    key={resource.id || index}
                    className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center overflow-hidden">
                        {resourceImage ? (
                          <img
                            src={resourceImage}
                            alt={
                              resource.title || resource.name || "Resource Image"
                            }
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        ) : (
                          <FileText className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {resource.type ||
                          resource.file_type ||
                          "Resource"}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {resource.title ||
                        resource.name ||
                        resource.resource_title ||
                        "Untitled Resource"}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                      {resource.description || "French grammar material"}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>
                        {resource.size
                          ? resource.size
                          : resource.file_type ||
                            resource.type ||
                            "—"}
                      </span>
                      <span>
                        {resource.downloads !== undefined &&
                        resource.downloads !== null
                          ? `${resource.downloads} downloads`
                          : "Free"}
                      </span>
                    </div>
                    {downloadStatus === "available" ? (
                      <button
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                        onClick={() => {
                          setDownloadPopUpOpen(true);
                          setDownloadResource(resource);
                        }}
                      >
                        <Download className="w-5 h-5" />
                        Download Free
                      </button>
                    ) : (
                      <button
                        className="w-full bg-blue-300 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed"
                        disabled
                        title="No direct download available for this resource. It may be an online-only or viewable resource."
                      >
                        <Download className="w-5 h-5" />
                        Not Available
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* PopUp download form */}
          <BasicPopUpForm
            isOpen={downloadPopUpOpen}
            onClose={handlePopUpDownloadClose}
            onSubmit={handlePopUpDownloadSubmit}
          />

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Want More French Resources?
            </h2>
            <p className="text-blue-100 mb-6 text-lg">
              Explore our complete French course with live classes, interactive
              exercises, and expert guidance.
            </p>
            <Link href="/courses/french">
              <button className="bg-white text-blue-600 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2 mx-auto">
                View French Courses
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

