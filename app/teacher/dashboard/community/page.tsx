"use client";

import TeacherCommunityPage from "@/components/Teacher/community-page";
/**
 * Teacher Community Dashboard Page
 * 
 * Displays the course community page for teachers.
 * Shows communities from all courses the teacher teaches.
 * Teachers can post announcements, comment, and like posts.
 * Access and actions are enforced based on backend and roles.
 */
export default function TeacherCommunityDashboardPage() {
  return (
    <div className="dark:bg-slate-150">
      <TeacherCommunityPage />
    </div>
  );
}

