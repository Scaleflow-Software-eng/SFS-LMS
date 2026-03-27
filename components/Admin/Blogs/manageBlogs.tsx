import React, { useEffect, useState } from "react";

// Simple tag component
const Tag = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span
    style={{
      display: "inline-block",
      padding: "4px 12px",
      background:
        color === "green"
          ? "#f6ffed"
          : color === "orange"
          ? "#fff7e6"
          : "#fff1f0",
      color:
        color === "green"
          ? "#389e0d"
          : color === "orange"
          ? "#d46b08"
          : "#cf1322",
      border: `1px solid ${
        color === "green"
          ? "#b7eb8f"
          : color === "orange"
          ? "#ffd591"
          : "#ffa39e"
      }`,
      borderRadius: "4px",
      fontSize: "12px",
      fontWeight: 500,
    }}
  >
    {children}
  </span>
);

interface Blog {
  id: number;
  title: string;
  author: string;
  is_active: boolean;
  is_pending_approval: boolean;
  published?: boolean;
  tags?: string[];
  created_at?: string;
  [key: string]: any;
}

const API_BASE =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_BACKEND_URL || ""
    : "";

const ManageBlogs: React.FC = () => {
  // Filtering state
  const [search, setSearch] = useState<string>("");
  const [tag, setTag] = useState<string>("");
  const [isPendingApproval, setIsPendingApproval] = useState<boolean | "">("");
  const [isActive, setIsActive] = useState<boolean | "">(true);

  // Pagination state
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);

  // Data + UX state
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [totalBlogs, setTotalBlogs] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  // For confirmation before delete
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // For edit modal
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  // Fetch blogs with filters
  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setError(null);

      try {
        let token = "";
        if (typeof window !== "undefined") {
          token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
        }
        // Build query params
        const params = new URLSearchParams();
        params.append("page", String(page));
        params.append("limit", String(limit));
        if (search) params.append("search", search);
        if (tag) params.append("tag", tag);
        if (isPendingApproval !== "") params.append("is_pending_approval", String(isPendingApproval));
        if (isActive !== "") params.append("is_active", String(isActive));
        const url = `${API_BASE}/blogs?${params.toString()}`;

        const res = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch blogs: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        // Assume response data shape: { blogs: [ ... ], total: N }
        setBlogs(data.blogs || []);
        setTotalBlogs(data.total || 0);
      } catch (e: any) {
        setError(e.message || "Failed to fetch blogs");
        setBlogs([]);
        setTotalBlogs(0);
      }

      setLoading(false);
    };

    fetchBlogs();
  }, [search, tag, isPendingApproval, isActive, page, limit]);

  // Actions
  const refreshData = async () => {
    // Fetch blogs again with current filters after mutation
    setLoading(true);
    setError(null);
    try {
      let token = "";
      if (typeof window !== "undefined") {
        token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
      }
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("limit", String(limit));
      if (search) params.append("search", search);
      if (tag) params.append("tag", tag);
      if (isPendingApproval !== "") params.append("is_pending_approval", String(isPendingApproval));
      if (isActive !== "") params.append("is_active", String(isActive));
      const url = `${API_BASE}/blogs?${params.toString()}`;

      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch blogs: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      setBlogs(data.blogs || []);
      setTotalBlogs(data.total || 0);
    } catch (e: any) {
      setError(e.message || "Failed to fetch blogs");
      setBlogs([]);
      setTotalBlogs(0);
    }
    setLoading(false);
  };

  const handlePublish = async (id: number) => {
    try {
      let token = "";
      if (typeof window !== "undefined") {
        token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
      }
      const res = await fetch(`${API_BASE}/blogs/${id}/publish`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error("Failed to publish blog");
      setMessage({ text: "Blog published successfully!", type: "success" });
      await refreshData();
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ text: "Failed to publish blog", type: "error" });
    }
  };

  const handleUnpublish = async (id: number) => {
    try {
      let token = "";
      if (typeof window !== "undefined") {
        token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
      }
      const res = await fetch(`${API_BASE}/blogs/${id}/unpublish`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error("Failed to unpublish blog");
      setMessage({ text: "Blog unpublished successfully!", type: "success" });
      await refreshData();
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ text: "Failed to unpublish blog", type: "error" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      let token = "";
      if (typeof window !== "undefined") {
        token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
      }
      const res = await fetch(`${API_BASE}/blogs/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error("Failed to delete blog");
      setDeleteConfirmId(null);
      setMessage({ text: "Blog deleted successfully!", type: "success" });
      await refreshData();
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ text: "Failed to delete blog", type: "error" });
      setDeleteConfirmId(null);
    }
  };

  const handleSaveEdit = async (blog: Blog) => {
    try {
      let token = "";
      if (typeof window !== "undefined") {
        token = localStorage.getItem("access_token") || localStorage.getItem("authToken") || "";
      }
      const res = await fetch(`${API_BASE}/blogs/${blog.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: blog.title,
          author: blog.author,
          is_active: blog.is_active,
        }),
      });
      if (!res.ok) throw new Error("Failed to update blog");
      setEditingBlog(null);
      setMessage({ text: "Blog updated successfully!", type: "success" });
      await refreshData();
      setTimeout(() => setMessage(null), 3000);
    } catch (e: any) {
      setMessage({ text: "Failed to update blog", type: "error" });
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setTag("");
    setIsPendingApproval("");
    setIsActive(true);
    setPage(1);
  };

  const totalPages = Math.ceil(totalBlogs / limit);
  const hasActiveFilters = search || tag || isPendingApproval !== "" || isActive !== true;

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "24px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 600,
            margin: 0,
            marginBottom: 8,
          }}
        >
          Blog Management
        </h1>
        <p style={{ color: "#666", margin: 0 }}>
          Manage, publish, and organize your blog posts
        </p>
      </div>

      {/* Message Banner */}
      {message && (
        <div
          style={{
            background:
              message.type === "success"
                ? "#f6ffed"
                : message.type === "error"
                ? "#fff1f0"
                : "#e6f7ff",
            border: `1px solid ${
              message.type === "success"
                ? "#b7eb8f"
                : message.type === "error"
                ? "#ffa39e"
                : "#91d5ff"
            }`,
            color:
              message.type === "success"
                ? "#389e0d"
                : message.type === "error"
                ? "#cf1322"
                : "#0050b3",
            padding: "12px 16px",
            borderRadius: 8,
            marginBottom: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{message.text}</span>
          <button
            style={{
              background: "transparent",
              border: "none",
              fontSize: 20,
              cursor: "pointer",
              padding: 0,
              color: "inherit",
            }}
            onClick={() => setMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Filters Card */}
      <div
        style={{
          background: "white",
          border: "1px solid #e8e8e8",
          borderRadius: 8,
          padding: 20,
          marginBottom: 24,
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Filters</h3>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              style={{
                background: "transparent",
                border: "1px solid #d9d9d9",
                borderRadius: 4,
                padding: "4px 12px",
                cursor: "pointer",
                fontSize: 13,
                color: "#666",
              }}
            >
              Clear All
            </button>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
          }}
        >
          <input
            type="text"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{
              padding: "8px 12px",
              border: "1px solid #d9d9d9",
              borderRadius: 6,
              fontSize: 14,
              outline: "none",
              transition: "all 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#1890ff")}
            onBlur={(e) => (e.target.style.borderColor = "#d9d9d9")}
          />
          <input
            type="text"
            placeholder="Filter by tag..."
            value={tag}
            onChange={(e) => {
              setTag(e.target.value);
              setPage(1);
            }}
            style={{
              padding: "8px 12px",
              border: "1px solid #d9d9d9",
              borderRadius: 6,
              fontSize: 14,
              outline: "none",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#1890ff")}
            onBlur={(e) => (e.target.style.borderColor = "#d9d9d9")}
          />
          <select
            value={isPendingApproval === "" ? "" : String(isPendingApproval)}
            onChange={(e) => {
              setIsPendingApproval(
                e.target.value === ""
                  ? ""
                  : e.target.value === "true"
              );
              setPage(1);
            }}
            style={{
              padding: "8px 12px",
              border: "1px solid #d9d9d9",
              borderRadius: 6,
              fontSize: 14,
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="">All Approvals</option>
            <option value="true">Pending Approval</option>
            <option value="false">Approved</option>
          </select>
          <select
            value={isActive === "" ? "" : String(isActive)}
            onChange={(e) => {
              setIsActive(
                e.target.value === ""
                  ? ""
                  : e.target.value === "true"
              );
              setPage(1);
            }}
            style={{
              padding: "8px 12px",
              border: "1px solid #d9d9d9",
              borderRadius: 6,
              fontSize: 14,
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      {/* Results Summary */}
      <div
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <p style={{ color: "#666", margin: 0, fontSize: 14 }}>
          Showing {blogs.length > 0 ? (page - 1) * limit + 1 : 0} -{" "}
          {Math.min(page * limit, totalBlogs)} of {totalBlogs} blogs
        </p>
        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
          style={{
            padding: "6px 10px",
            border: "1px solid #d9d9d9",
            borderRadius: 6,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={50}>50 per page</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div
          style={{
            background: "#fff1f0",
            border: "1px solid #ffa39e",
            borderRadius: 8,
            padding: 24,
            textAlign: "center",
            color: "#cf1322",
          }}
        >
          <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>
            Failed to load blogs
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 14 }}>{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div
          style={{
            background: "white",
            border: "1px solid #e8e8e8",
            borderRadius: 8,
            padding: 48,
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              width: 40,
              height: 40,
              border: "3px solid #f0f0f0",
              borderTop: "3px solid #1890ff",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <p style={{ marginTop: 16, color: "#666" }}>Loading blogs...</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <>
          {blogs.length === 0 ? (
            <div
              style={{
                background: "white",
                border: "1px solid #e8e8e8",
                borderRadius: 8,
                padding: 48,
                textAlign: "center",
              }}
            >
              <p style={{ margin: 0, fontSize: 16, color: "#666" }}>
                No blogs found
              </p>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  style={{
                    marginTop: 16,
                    background: "#1890ff",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                    padding: "8px 16px",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                background: "white",
                border: "1px solid #e8e8e8",
                borderRadius: 8,
                overflow: "hidden",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{
                      background: "#fafafa",
                      borderBottom: "2px solid #e8e8e8",
                    }}
                  >
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      Title
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      Author
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      Tags
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "right",
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog, idx) => (
                    <tr
                      key={blog.id}
                      style={{
                        borderBottom:
                          idx < blogs.length - 1
                            ? "1px solid #f0f0f0"
                            : "none",
                        transition: "background 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#fafafa")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "white")
                      }
                    >
                      <td style={{ padding: "14px 16px" }}>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: 14,
                            color: "#262626",
                            marginBottom: 2,
                          }}
                        >
                          {blog.title}
                        </div>
                        {!blog.is_active && (
                          <span style={{ fontSize: 12, color: "#999" }}>
                            (Inactive)
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: "14px 16px",
                          fontSize: 14,
                          color: "#595959",
                        }}
                      >
                        {blog.author}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                          }}
                        >
                          {blog.published ? (
                            <Tag color="green">Published</Tag>
                          ) : (
                            <Tag color="red">Unpublished</Tag>
                          )}
                          {blog.is_pending_approval && (
                            <Tag color="orange">Pending Approval</Tag>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {blog.tags &&
                            blog.tags.slice(0, 2).map((t, i) => (
                              <span
                                key={i}
                                style={{
                                  background: "#f0f0f0",
                                  padding: "2px 8px",
                                  borderRadius: 4,
                                  fontSize: 11,
                                  color: "#666",
                                }}
                              >
                                {t}
                              </span>
                            ))}
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                          }}
                        >
                          {deleteConfirmId === blog.id ? (
                            <>
                              <span
                                style={{
                                  fontSize: 13,
                                  color: "#666",
                                  marginRight: 4,
                                }}
                              >
                                Delete?
                              </span>
                              <button
                                style={{
                                  background: "#ff4d4f",
                                  border: "none",
                                  color: "white",
                                  borderRadius: 4,
                                  padding: "5px 12px",
                                  cursor: "pointer",
                                  fontSize: 13,
                                  fontWeight: 500,
                                }}
                                onClick={() => handleDelete(blog.id)}
                              >
                                Yes
                              </button>
                              <button
                                style={{
                                  background: "#f0f0f0",
                                  border: "1px solid #d9d9d9",
                                  borderRadius: 4,
                                  padding: "5px 12px",
                                  cursor: "pointer",
                                  fontSize: 13,
                                }}
                                onClick={() => setDeleteConfirmId(null)}
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <>
                              {blog.published ? (
                                <button
                                  style={{
                                    background: "white",
                                    border: "1px solid #d9d9d9",
                                    borderRadius: 4,
                                    padding: "5px 12px",
                                    cursor: "pointer",
                                    fontSize: 13,
                                    color: "#595959",
                                  }}
                                  onClick={() => handleUnpublish(blog.id)}
                                >
                                  Unpublish
                                </button>
                              ) : (
                                <button
                                  style={{
                                    background: "#1890ff",
                                    border: "none",
                                    borderRadius: 4,
                                    color: "white",
                                    padding: "5px 12px",
                                    cursor: "pointer",
                                    fontSize: 13,
                                    fontWeight: 500,
                                  }}
                                  onClick={() => handlePublish(blog.id)}
                                >
                                  Publish
                                </button>
                              )}
                              <button
                                style={{
                                  background: "white",
                                  border: "1px solid #d9d9d9",
                                  borderRadius: 4,
                                  padding: "5px 12px",
                                  cursor: "pointer",
                                  fontSize: 13,
                                  color: "#595959",
                                }}
                                onClick={() => setEditingBlog(blog)}
                              >
                                Edit
                              </button>
                              <button
                                style={{
                                  background: "#fff1f0",
                                  border: "1px solid #ffa39e",
                                  color: "#cf1322",
                                  borderRadius: 4,
                                  padding: "5px 12px",
                                  cursor: "pointer",
                                  fontSize: 13,
                                }}
                                onClick={() => setDeleteConfirmId(blog.id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              style={{
                marginTop: 24,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
              }}
            >
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: "8px 16px",
                  border: "1px solid #d9d9d9",
                  borderRadius: 6,
                  background: page === 1 ? "#f5f5f5" : "white",
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  fontSize: 14,
                  color: page === 1 ? "#bfbfbf" : "#262626",
                }}
              >
                Previous
              </button>

              <div style={{ display: "flex", gap: 4 }}>
                {Array.from(
                  { length: Math.min(5, totalPages) },
                  (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        style={{
                          padding: "8px 12px",
                          border:
                            page === pageNum
                              ? "1px solid #1890ff"
                              : "1px solid #d9d9d9",
                          borderRadius: 6,
                          background:
                            page === pageNum ? "#1890ff" : "white",
                          color: page === pageNum ? "white" : "#262626",
                          cursor: "pointer",
                          fontSize: 14,
                          minWidth: 36,
                          fontWeight: page === pageNum ? 500 : 400,
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: "8px 16px",
                  border: "1px solid #d9d9d9",
                  borderRadius: 6,
                  background: page === totalPages ? "#f5f5f5" : "white",
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                  fontSize: 14,
                  color: page === totalPages ? "#bfbfbf" : "#262626",
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      {editingBlog && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setEditingBlog(null)}
        >
          <div
            style={{
              background: "white",
              borderRadius: 8,
              padding: 24,
              maxWidth: 500,
              width: "90%",
              maxHeight: "80vh",
              overflow: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0, marginBottom: 20 }}>Edit Blog</h3>

            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Title
              </label>
              <input
                type="text"
                value={editingBlog.title}
                onChange={(e) =>
                  setEditingBlog({ ...editingBlog, title: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "1px solid #d9d9d9",
                  borderRadius: 6,
                  fontSize: 14,
                }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Author
              </label>
              <input
                type="text"
                value={editingBlog.author}
                onChange={(e) =>
                  setEditingBlog({ ...editingBlog, author: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "1px solid #d9d9d9",
                  borderRadius: 6,
                  fontSize: 14,
                }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={editingBlog.is_active}
                  onChange={(e) =>
                    setEditingBlog({
                      ...editingBlog,
                      is_active: e.target.checked,
                    })
                  }
                  style={{ marginRight: 8 }}
                />
                Active
              </label>
            </div>

            <div
              style={{
                display: "flex",
                gap: 8,
                justifyContent: "flex-end",
                marginTop: 24,
              }}
            >
              <button
                onClick={() => setEditingBlog(null)}
                style={{
                  padding: "8px 16px",
                  border: "1px solid #d9d9d9",
                  borderRadius: 6,
                  background: "white",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveEdit(editingBlog)}
                style={{
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: 6,
                  background: "#1890ff",
                  color: "white",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBlogs;