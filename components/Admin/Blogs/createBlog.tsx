import React, { useState } from "react";
import { Plus, X, Image, FileText, User, Tag, Clock, ArrowLeft } from "lucide-react";

const CreateBlog = () => {
  const [mainTitle, setMainTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [tags, setTags] = useState("");
  const [readSize, setReadSize] = useState("");
  const [coverImageText, setCoverImageText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [position, setPosition] = useState("");
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [authorImageFile, setAuthorImageFile] = useState(null);
  const [blogParagraphs, setBlogParagraphs] = useState([
    { content: "", localImage: null, image: "" }
  ]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleParagraphChange = (idx, key, value) => {
    setBlogParagraphs(paragraphs => paragraphs.map((p, i) =>
      i === idx ? { ...p, [key]: value } : p
    ));
  };

  const addParagraph = () => {
    setBlogParagraphs(paragraphs => [...paragraphs, { content: "", localImage: null, image: "" }]);
  };

  const removeParagraph = (idx) => {
    setBlogParagraphs(paragraphs => paragraphs.length > 1
      ? paragraphs.filter((_, i) => i !== idx)
      : paragraphs
    );
  };

  const handleReset = () => {
    setMainTitle("");
    setSubtitle("");
    setSlug("");
    setTags("");
    setReadSize("");
    setCoverImageText("");
    setAuthorName("");
    setPosition("");
    setCoverImageFile(null);
    setAuthorImageFile(null);
    setBlogParagraphs([{ content: "", localImage: null, image: "" }]);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const uploadImage = async (file) => {
    // Replace this with your actual image upload logic, e.g. S3, Cloudinary, etc.
    // Here it just returns a fake URL using a blob.
    if (!file) return "";
    // For demonstration, convert file to base64 (NOT suitable for prod!)
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      // 1. Upload images and collect URLs:
      let coverImageUrl = "";
      if (coverImageFile) {
        const result = await uploadImage(coverImageFile);
        coverImageUrl = typeof result === "string" ? result : "";
      }

      let authorImageUrl = "";
      if (authorImageFile) {
        const result = await uploadImage(authorImageFile);
        authorImageUrl = typeof result === "string" ? result : "";
      }

      // Paragraph images, as promises:
      const paragraphImagesPromises = blogParagraphs.map(async (para) => {
        if (para.localImage) {
          const imageUrl = await uploadImage(para.localImage);
          return imageUrl;
        }
        return para.image || "";
      });

      const paragraphImageUrls = await Promise.all(paragraphImagesPromises);

      // 2. Prepare body
      const body = {
        title: mainTitle,
        subtitle,
        slug,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        readSize,
        coverImage: coverImageUrl,
        coverImageText,
        author: {
          name: authorName,
          position,
          image: authorImageUrl
        },
        content: blogParagraphs.map((para, idx) => ({
          content: para.content,
          image: paragraphImageUrls[idx] || "",
        }))
      };

      // 3. Send to API
      const res = await fetch("/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        //   add Authorization header if needed
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create blog");
      }

      setSuccessMsg("Blog created successfully!");
      setLoading(false);
      setTimeout(() => handleReset(), 2000);
    } catch (e) {
      setErrorMsg(e.message || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Back button */}
            <button
              type="button"
              onClick={() => window.location.href = "/admin/subadmin/manage-blogs"}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-800 px-2 py-1 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <FileText className="w-6 h-6 text-slate-700" />
            <h1 className="text-2xl font-bold text-slate-800">Writer's Desk</h1>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
            >
              Reset
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              {loading ? "Publishing..." : "Publish"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {errorMsg}
          </div>
        )}

        <div className="space-y-8">
          <div className="bg-white rounded-xl shadow-sm p-8 space-y-6">
            <input
              type="text"
              value={mainTitle}
              onChange={e => setMainTitle(e.target.value)}
              placeholder="Your story title..."
              required
              className="w-full text-4xl font-bold text-slate-800 placeholder-slate-300 border-0 focus:outline-none focus:ring-0 p-0"
            />
            <input
              type="text"
              value={subtitle}
              onChange={e => setSubtitle(e.target.value)}
              placeholder="Add a subtitle (optional)"
              className="w-full text-xl text-slate-600 placeholder-slate-300 border-0 focus:outline-none focus:ring-0 p-0"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Metadata
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={e => setSlug(e.target.value)}
                  placeholder="your-blog-post-url"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Read Time
                </label>
                <input
                  type="text"
                  value={readSize}
                  onChange={e => setReadSize(e.target.value)}
                  placeholder="5 min read"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Tags</label>
                <input
                  type="text"
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  placeholder="technology, design, writing"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Image className="w-5 h-5" />
              Cover Image
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cover Image Text</label>
                <input
                  type="text"
                  value={coverImageText}
                  onChange={e => setCoverImageText(e.target.value)}
                  placeholder="Alt text for cover image"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Upload Cover Image</label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:border-slate-300 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setCoverImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="cover-image"
                  />
                  <label htmlFor="cover-image" className="cursor-pointer">
                    <Image className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-600">{coverImageFile ? coverImageFile.name : "Click to upload cover image"}</p>
                    <p className="text-sm text-slate-400 mt-1">PNG, JPG up to 10MB</p>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              Author
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={e => setAuthorName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Position</label>
                <input
                  type="text"
                  value={position}
                  onChange={e => setPosition(e.target.value)}
                  placeholder="Senior Writer"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Author Photo</label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-slate-300 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setAuthorImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="author-image"
                  />
                  <label htmlFor="author-image" className="cursor-pointer">
                    <User className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-600">{authorImageFile ? authorImageFile.name : "Click to upload author photo"}</p>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Content</h2>
              <button
                type="button"
                onClick={addParagraph}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Section
              </button>
            </div>

            {blogParagraphs.map((para, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-500">Section {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeParagraph(idx)}
                    disabled={blogParagraphs.length === 1}
                    className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <textarea
                  placeholder="Write your content here..."
                  value={para.content}
                  onChange={e => handleParagraphChange(idx, "content", e.target.value)}
                  required
                  rows={8}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent resize-none text-slate-700 leading-relaxed"
                />

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Section Image</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 hover:border-slate-300 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handleParagraphChange(idx, "localImage", e.target.files?.[0] || null)}
                      required={!para.image}
                      className="hidden"
                      id={`para-image-${idx}`}
                    />
                    <label htmlFor={`para-image-${idx}`} className="cursor-pointer">
                      {para.image ? (
                        <div className="space-y-2">
                          <img src={para.image} alt="section" className="w-full h-48 object-cover rounded-lg" />
                          <p className="text-sm text-slate-500 truncate">{para.image}</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Image className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                          <p className="text-slate-600">
                            {para.localImage ? para.localImage.name : "Click to upload image"}
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateBlog;