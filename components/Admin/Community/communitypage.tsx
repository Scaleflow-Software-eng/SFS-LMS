"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  MessageCircle,
  Megaphone,
  Trash2,
  Plus,
  Send,
  Loader2,
  AlertCircle,
  RefreshCw,
  BookOpen,
  ThumbsUp,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

function getAuthHeaders(): HeadersInit {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
      : null;
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
}

// ─── API endpoints (admin + standard community) ─────────────────────────────
const API = {
  // Admin-only
  adminStatistics: () => `${API_BASE}/community/admin/statistics`,
  deletePost: (postId: string) => `${API_BASE}/community/${postId}`,
  deleteComment: (postId: string, commentId: string) =>
    `${API_BASE}/community/${postId}/comments/${commentId}`,
  courseCommunity: (courseId: string, sortBy = "recent") =>
    `${API_BASE}/community/course/${courseId}/community?sort_by=${sortBy}`,
  createCoursePost: (courseId: string) =>
    `${API_BASE}/community/course/${courseId}/posts`,
  addCourseComment: (courseId: string, postId: string) =>
    `${API_BASE}/community/course/${courseId}/posts/${postId}/comments`,
  likeCoursePost: (courseId: string, postId: string) =>
    `${API_BASE}/community/course/${courseId}/posts/${postId}/like`,
  likeCourseComment: (
    courseId: string,
    postId: string,
    commentId: string
  ) =>
    `${API_BASE}/community/course/${courseId}/posts/${postId}/comments/${commentId}/like`,
  // General community (admin can use same as others)
  uploadImage: () => `${API_BASE}/community/upload-image`,
  listPosts: (params?: { sort_by?: string; limit?: number; offset?: number }) => {
    const q = new URLSearchParams();
    if (params?.sort_by) q.set("sort_by", params.sort_by);
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.offset) q.set("offset", String(params.offset));
    const query = q.toString();
    return `${API_BASE}/community${query ? `?${query}` : ""}`;
  },
  getPost: (postId: string) => `${API_BASE}/community/${postId}`,
  createPost: () => `${API_BASE}/community`,
  likePost: (postId: string) => `${API_BASE}/community/${postId}/like`,
  addComment: (postId: string) => `${API_BASE}/community/${postId}/comments`,
  likeComment: (postId: string, commentId: string) =>
    `${API_BASE}/community/${postId}/comments/${commentId}/like`,
  updatePost: (postId: string) => `${API_BASE}/community/${postId}`,
  updateComment: (postId: string, commentId: string) =>
    `${API_BASE}/community/${postId}/comments/${commentId}`,
  myPosts: () => `${API_BASE}/community/me/posts`,
  myComments: () => `${API_BASE}/community/me/comments`,
};
const coursesListUrl = () => `${API_BASE}/courses`;

// ─── Types ─────────────────────────────────────────────────────────────────
interface StatItem {
  label: string;
  value: number | string;
}

interface AdminStatistics {
  total_posts?: number;
  total_comments?: number;
  total_users?: number;
  engagement?: Record<string, number> | number;
  [key: string]: unknown;
}

interface Author {
  id?: string;
  name?: string;
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

interface Post {
  id: string;
  title?: string;
  content?: string;
  post_type?: string;
  author?: Author;
  created_at?: string;
  updated_at?: string;
  likes_count?: number;
  comments_count?: number;
  liked?: boolean;
  comments?: Comment[];
  course_id?: string;
}

interface Comment {
  id: string;
  content?: string;
  author?: Author;
  created_at?: string;
  likes_count?: number;
  liked?: boolean;
}

interface Course {
  id: string | number;
  title?: string;
  name?: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function formatDate(s?: string): string {
  if (!s) return "";
  const d = new Date(s);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function authorName(a?: Author): string {
  if (!a) return "Unknown";
  if (typeof a === "string") return a;
  return (
    a.name ||
    [a.first_name, a.last_name].filter(Boolean).join(" ") ||
    a.username ||
    (a.email ? a.email.split("@")[0] : "") ||
    "Unknown"
  );
}

export default function AdminCommunityPage() {
  const [activeTab, setActiveTab] = useState("statistics");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Statistics (admin-only)
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Courses (for course community selector)
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [coursePosts, setCoursePosts] = useState<Post[]>([]);
  const [courseCommunityLoading, setCourseCommunityLoading] = useState(false);

  // General community feed
  const [generalPosts, setGeneralPosts] = useState<Post[]>([]);
  const [generalLoading, setGeneralLoading] = useState(false);
  const [generalSort, setGeneralSort] = useState("recent");

  // My posts & comments
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [myComments, setMyComments] = useState<Comment[]>([]);
  const [myContentLoading, setMyContentLoading] = useState(false);

  // Create post (general)
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createContent, setCreateContent] = useState("");
  const [createPostSubmitting, setCreatePostSubmitting] = useState(false);

  // Create announcement (course) – admin-only
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
  const [announcementCourseId, setAnnouncementCourseId] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");
  const [announcementSubmitting, setAnnouncementSubmitting] = useState(false);

  // Comment input (general and course)
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "post" | "comment";
    postId: string;
    commentId?: string;
  } | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    setError("");
    try {
      const res = await fetch(API.adminStatistics(), { headers: getAuthHeaders() });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || `Stats: ${res.status}`);
      }
      const data = await res.json();
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load statistics");
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const res = await fetch(coursesListUrl(), { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to load courses");
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.courses ?? data.data ?? [];
      setCourses(Array.isArray(list) ? list : []);
    } catch {
      setCourses([]);
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  const fetchCourseCommunity = useCallback(async () => {
    if (!selectedCourseId) {
      setCoursePosts([]);
      return;
    }
    setCourseCommunityLoading(true);
    setError("");
    try {
      const res = await fetch(API.courseCommunity(selectedCourseId), {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Failed to load course community");
      }
      const data = await res.json();
      const posts = data.community?.posts ?? data.posts ?? [];
      setCoursePosts(Array.isArray(posts) ? posts : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load course community");
      setCoursePosts([]);
    } finally {
      setCourseCommunityLoading(false);
    }
  }, [selectedCourseId]);

  const fetchGeneralFeed = useCallback(async () => {
    setGeneralLoading(true);
    setError("");
    try {
      const res = await fetch(API.listPosts({ sort_by: generalSort, limit: 50 }), {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Failed to load feed");
      }
      const data = await res.json();
      const posts = data.posts ?? data.results ?? (Array.isArray(data) ? data : []);
      setGeneralPosts(Array.isArray(posts) ? posts : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load feed");
      setGeneralPosts([]);
    } finally {
      setGeneralLoading(false);
    }
  }, [generalSort]);

  const fetchMyContent = useCallback(async () => {
    setMyContentLoading(true);
    setError("");
    try {
      const [postsRes, commentsRes] = await Promise.all([
        fetch(API.myPosts(), { headers: getAuthHeaders() }),
        fetch(API.myComments(), { headers: getAuthHeaders() }),
      ]);
      if (postsRes.ok) {
        const data = await postsRes.json();
        const list = data.posts ?? data.results ?? (Array.isArray(data) ? data : []);
        setMyPosts(Array.isArray(list) ? list : []);
      } else setMyPosts([]);
      if (commentsRes.ok) {
        const data = await commentsRes.json();
        const list = data.comments ?? data.results ?? (Array.isArray(data) ? data : []);
        setMyComments(Array.isArray(list) ? list : []);
      } else setMyComments([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load my content");
    } finally {
      setMyContentLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchCourses()]);
      if (mounted) setLoading(false);
    };
    run();
    return () => {
      mounted = false;
    };
  }, [fetchStats, fetchCourses]);

  useEffect(() => {
    if (activeTab === "statistics") fetchStats();
    if (activeTab === "general") fetchGeneralFeed();
    if (activeTab === "course") fetchCourseCommunity();
    if (activeTab === "my") fetchMyContent();
  }, [activeTab, fetchStats, fetchGeneralFeed, fetchCourseCommunity, fetchMyContent]);

  useEffect(() => {
    if (selectedCourseId && activeTab === "course") fetchCourseCommunity();
  }, [selectedCourseId, activeTab, fetchCourseCommunity]);

  const handleCreatePost = async () => {
    if (!createTitle.trim() || !createContent.trim()) {
      setError("Title and content are required");
      return;
    }
    setCreatePostSubmitting(true);
    setError("");
    try {
      const res = await fetch(API.createPost(), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: createTitle, content: createContent }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Failed to create post");
      }
      setShowCreatePost(false);
      setCreateTitle("");
      setCreateContent("");
      fetchGeneralFeed();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create post");
    } finally {
      setCreatePostSubmitting(false);
    }
  };

  const handleCreateAnnouncement = async () => {
    if (!announcementCourseId || !announcementTitle.trim() || !announcementContent.trim()) {
      setError("Course, title and content are required");
      return;
    }
    setAnnouncementSubmitting(true);
    setError("");
    try {
      const res = await fetch(API.createCoursePost(announcementCourseId), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: announcementTitle,
          content: announcementContent,
          post_type: "announcement",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Failed to create announcement");
      }
      setShowCreateAnnouncement(false);
      setAnnouncementCourseId("");
      setAnnouncementTitle("");
      setAnnouncementContent("");
      if (selectedCourseId === announcementCourseId) fetchCourseCommunity();
      fetchStats();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create announcement");
    } finally {
      setAnnouncementSubmitting(false);
    }
  };

  const handleLikePost = async (postId: string, isCourse: boolean) => {
    try {
      if (isCourse && selectedCourseId) {
        await fetch(API.likeCoursePost(selectedCourseId, postId), {
          method: "POST",
          headers: getAuthHeaders(),
        });
        fetchCourseCommunity();
      } else {
        await fetch(API.likePost(postId), {
          method: "POST",
          headers: getAuthHeaders(),
        });
        fetchGeneralFeed();
      }
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (
    postId: string,
    content: string,
    isCourse: boolean
  ) => {
    if (!content.trim()) return;
    try {
      if (isCourse && selectedCourseId) {
        await fetch(API.addCourseComment(selectedCourseId, postId), {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ content }),
        });
        fetchCourseCommunity();
      } else {
        await fetch(API.addComment(postId), {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ content }),
        });
        fetchGeneralFeed();
      }
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    } catch {
      setError("Failed to add comment");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setError("");
    try {
      if (deleteTarget.type === "post") {
        const res = await fetch(API.deletePost(deleteTarget.postId), {
          method: "DELETE",
          headers: getAuthHeaders(),
        });
        if (!res.ok) throw new Error("Failed to delete post");
        fetchGeneralFeed();
        fetchCourseCommunity();
        fetchStats();
      } else if (deleteTarget.commentId) {
        const res = await fetch(
          API.deleteComment(deleteTarget.postId, deleteTarget.commentId),
          { method: "DELETE", headers: getAuthHeaders() }
        );
        if (!res.ok) throw new Error("Failed to delete comment");
        fetchGeneralFeed();
        fetchCourseCommunity();
      }
      setDeleteTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const statCards: StatItem[] = stats
    ? [
        {
          label: "Total posts",
          value:
            typeof stats.total_posts === "number"
              ? stats.total_posts
              : (stats as Record<string, number>).total_posts ?? "—",
        },
        {
          label: "Total comments",
          value:
            typeof stats.total_comments === "number"
              ? stats.total_comments
              : (stats as Record<string, number>).total_comments ?? "—",
        },
        {
          label: "Community users",
          value:
            typeof stats.total_users === "number"
              ? stats.total_users
              : (stats as Record<string, number>).total_users ?? "—",
        },
        {
          label: "Engagement",
          value:
            typeof stats.engagement === "number"
              ? stats.engagement
              : typeof stats.engagement === "object" && stats.engagement !== null
                ? Object.values(stats.engagement).reduce((a, b) => Number(a) + Number(b), 0)
                : "—",
        },
      ]
    : [];

  const renderPost = (
    post: Post,
    isCourse: boolean,
    showDelete: boolean
  ) => {
    const pid = String(post.id);
    const comments = post.comments ?? [];
    const isExpanded = expandedPostId === pid;
    const commentText = commentInputs[pid] ?? "";

    return (
      <Card key={pid} className="overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{authorName(post.author).slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{authorName(post.author)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(post.created_at)}
                  {post.post_type && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {post.post_type}
                    </Badge>
                  )}
                </p>
              </div>
            </div>
            {showDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => setDeleteTarget({ type: "post", postId: pid })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          {(post.title || post.content) && (
            <div className="pt-1">
              {post.title && (
                <CardTitle className="text-base">{post.title}</CardTitle>
              )}
              {post.content && (
                <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-1">
                  {post.content}
                </p>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          <div className="flex items-center gap-4 text-sm">
            <button
              type="button"
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
              onClick={() => handleLikePost(pid, isCourse)}
            >
              <ThumbsUp className="h-4 w-4" />
              {post.likes_count ?? 0}
            </button>
            <button
              type="button"
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
              onClick={() =>
                setExpandedPostId(isExpanded ? null : pid)
              }
            >
              <MessageCircle className="h-4 w-4" />
              {comments.length || (post.comments_count ?? 0)}
            </button>
          </div>
          {isExpanded && (
            <div className="border-t pt-3 space-y-3">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-medium">{authorName(c.author)}</span>
                    <span className="text-muted-foreground ml-2">
                      {formatDate(c.created_at)}
                    </span>
                    {showDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive ml-1"
                        onClick={() =>
                          setDeleteTarget({
                            type: "comment",
                            postId: pid,
                            commentId: String(c.id),
                          })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                    <p className="text-muted-foreground mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) =>
                    setCommentInputs((prev) => ({ ...prev, [pid]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment(pid, commentText, isCourse);
                    }
                  }}
                />
                <Button
                  size="sm"
                  onClick={() => handleAddComment(pid, commentText, isCourse)}
                  disabled={!commentText.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Community (Admin)</h1>
          <p className="text-muted-foreground text-sm">
            View statistics, moderate posts and comments, create announcements.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="statistics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Statistics
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            General Feed
          </TabsTrigger>
          <TabsTrigger value="course" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Course Communities
          </TabsTrigger>
          <TabsTrigger value="my" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            My content
          </TabsTrigger>
        </TabsList>

        <TabsContent value="statistics" className="mt-6 space-y-6">
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchStats}
              disabled={statsLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${statsLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
          {statsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {statCards.map((item) => (
                <Card key={item.label}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {item.label}
                    </CardTitle>
                    <CardContent className="p-0 pt-2">
                      <p className="text-2xl font-bold">{item.value}</p>
                    </CardContent>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
          {!statsLoading && statCards.length === 0 && (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No statistics available. Ensure you have admin access.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="general" className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select value={generalSort} onValueChange={setGeneralSort}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="">
                <SelectItem value="recent" className="">Recent</SelectItem>
                <SelectItem value="popular" className="">Popular</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchGeneralFeed}
              disabled={generalLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${generalLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button onClick={() => setShowCreatePost(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New post
            </Button>
          </div>
          {generalLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-4">
              {generalPosts.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No posts in general community yet.
                  </CardContent>
                </Card>
              ) : (
                generalPosts.map((post) =>
                  renderPost(post, false, true)
                )
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="course" className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={selectedCourseId}
              onValueChange={setSelectedCourseId}
              disabled={coursesLoading}
            >
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select a course (admin can access any)" />
              </SelectTrigger>
              <SelectContent className="">
                {courses.map((c) => (
                  <SelectItem key={String(c.id)} value={String(c.id)} className="">
                    {c.title ?? c.name ?? `Course ${c.id}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchCourseCommunity}
              disabled={!selectedCourseId || courseCommunityLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${
                  courseCommunityLoading ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
            <Button onClick={() => setShowCreateAnnouncement(true)}>
              <Megaphone className="h-4 w-4 mr-2" />
              Create announcement
            </Button>
          </div>
          {courseCommunityLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : !selectedCourseId ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Select a course to view its community. As admin you can access any
                course community.
              </CardContent>
            </Card>
          ) : coursePosts.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No posts in this course community yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {coursePosts.map((post) =>
                renderPost(post, true, true)
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="my" className="mt-6 space-y-6">
          {myContentLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div>
                <h3 className="text-lg font-semibold mb-2">My posts</h3>
                {myPosts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No posts yet.</p>
                ) : (
                  <div className="space-y-4">
                    {myPosts.map((post) => renderPost(post, false, false))}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">My comments</h3>
                {myComments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No comments yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {myComments.map((c) => (
                      <li
                        key={c.id}
                        className="rounded-lg border p-3 text-sm"
                      >
                        <span className="font-medium">{authorName(c.author)}</span>
                        <span className="text-muted-foreground ml-2">
                          {formatDate(c.created_at)}
                        </span>
                        <p className="text-muted-foreground mt-1">{c.content}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Create post (general) */}
      <Dialog open={showCreatePost} onOpenChange={setShowCreatePost}>
        <DialogContent className="">
          <DialogHeader className="">
            <DialogTitle className="">Create post (general community)</DialogTitle>
            <DialogDescription className="">
              This will appear in the general community feed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Title</Label>
              <Input
                value={createTitle}
                onChange={(e) => setCreateTitle(e.target.value)}
                placeholder="Post title"
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={createContent}
                onChange={(e) => setCreateContent(e.target.value)}
                placeholder="Write your post..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter className="">
            <Button variant="outline" onClick={() => setShowCreatePost(false)} className="">
              Cancel
            </Button>
            <Button
              onClick={handleCreatePost}
              disabled={createPostSubmitting || !createTitle.trim() || !createContent.trim()}
              className=""
            >
              {createPostSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create announcement (course) – admin: triggers email to enrolled students */}
      <Dialog open={showCreateAnnouncement} onOpenChange={setShowCreateAnnouncement}>
        <DialogContent className="">
          <DialogHeader className="">
            <DialogTitle className="">Create announcement</DialogTitle>
            <DialogDescription className="">
              As admin, this is posted as an announcement and can trigger email to
              all enrolled students in the course.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Course</Label>
              <Select
                value={announcementCourseId}
                onValueChange={setAnnouncementCourseId}
              >
                <SelectTrigger className="">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent className="">
                  {courses.map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)} className="">
                      {c.title ?? c.name ?? `Course ${c.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Title</Label>
              <Input
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                placeholder="Announcement title"
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={announcementContent}
                onChange={(e) => setAnnouncementContent(e.target.value)}
                placeholder="Announcement content..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter className="">
            <Button variant="outline" onClick={() => setShowCreateAnnouncement(false)} className="">
              Cancel
            </Button>
            <Button
              onClick={handleCreateAnnouncement}
              disabled={
                announcementSubmitting ||
                !announcementCourseId ||
                !announcementTitle.trim() ||
                !announcementContent.trim()
              }
              className=""
            >
              {announcementSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Create announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="">
          <DialogHeader className="">
            <DialogTitle className="">Delete {deleteTarget?.type === "post" ? "post" : "comment"}?</DialogTitle>
            <DialogDescription className="">
              This action cannot be undone. As admin you can delete any post or
              comment.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} className="">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteSubmitting}
              className=""
            >
              {deleteSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
