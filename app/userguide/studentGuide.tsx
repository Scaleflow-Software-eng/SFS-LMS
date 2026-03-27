"use client";

import React from "react";

const sections = [
  {
    title: "👋 Getting Started",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <span className="font-bold">Sign up / Log in:</span> Access your student account using credentials provided by your teacher or through self-registration if enabled.
          </li>
          <li>
            <span className="font-bold">Update your profile:</span> After logging in, click on your name/avatar in the top-right and select <span className="font-mono">Profile</span> to update your details or password.
          </li>
          <li>
            Explore the dashboard to see your enrolled courses, recent activity, and announcements.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📚 Navigating Courses",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <span className="font-bold">My Courses:</span> On the dashboard or under the <span className="font-mono">Courses</span> tab, see all your enrolled courses. Click a course to enter.
          </li>
          <li>
            <span className="font-bold">Course Home:</span> Each course shows an overview, latest announcements, and quick links to lessons and resources.
          </li>
          <li>
            <span className="font-bold">Progress Tracking:</span> Your course page displays your progress for each lesson and which activities are completed or pending.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📝 Lessons & Learning Materials",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Lessons may include videos, readings, presentations, or other media. Complete each lesson in the sequence suggested by your teacher.
          </li>
          <li>
            Downloadable files (PDFs, docs, etc.) are available in the <span className="font-mono">Resources</span> section of the course.
          </li>
          <li>
            Mark lessons as completed as you finish them to update your progress.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📅 Assignments & Assessments",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <span className="font-bold">View assignments:</span> Go to the <span className="font-mono">Assignments</span> or <span className="font-mono">Assessments</span> section of your course.
          </li>
          <li>
            <span className="font-bold">Submit work:</span> Click on an assignment to view instructions and deadlines. Upload files or answer questions as required and click <span className="font-mono">Submit</span>.
          </li>
          <li>
            <span className="font-bold">Track status:</span> See submitted and pending assignments, grades, and teacher feedback in the same section.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "💬 Communication & Community",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Post questions or join discussions in the <span className="font-mono">Course Discussion</span> area or forums.
          </li>
          <li>
            Message your teachers or classmates directly if the <span className="font-mono">Messages</span> feature is enabled.
          </li>
          <li>
            Stay updated with class announcements and notifications shown in the notification bell or on your dashboard.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "🔔 Notifications & Announcements",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            New announcements from teachers are shown on your dashboard and in the <span className="font-mono">Announcements</span> tab of each course.
          </li>
          <li>
            System notifications inform you about assignment deadlines, new material, or feedback received.
          </li>
          <li>
            Review past notifications anytime by clicking the notification icon.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "⚙️ Account & Settings",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>Change your password:</b> Go to <span className="font-mono">Profile</span> &gt; <span className="font-mono">Settings</span>.
          </li>
          <li>
            <b>Update profile info:</b> Edit your contact info or avatar as needed.
          </li>
          <li>
            <b>Log out:</b> Use the menu in the top-right to securely sign out.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "❓ Need Help?",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Visit the <span className="font-mono">Help/FAQ</span> section for answers to common issues.
          </li>
          <li>
            For technical support, contact your teacher or email <span className="underline text-blue-600">support@example.com</span>.
          </li>
          <li>
            If you forget your password, use the <span className="font-mono">Forgot Password</span> link on the login page to reset it.
          </li>
        </ul>
      </>
    ),
  },
];

export default function StudentGuide() {
  return (
    <main className="max-w-3xl mx-auto my-8 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-blue-700 dark:text-blue-200">
        Student Guide
      </h1>
      <p className="mb-8 text-base text-gray-700 dark:text-gray-300 text-center">
        Welcome! This guide will help you navigate all key features for students on the learning platform.
      </p>
      <div className="space-y-8">
        {sections.map((sec, idx) => (
          <section key={idx} className="bg-blue-50 dark:bg-blue-950/30 rounded-xl shadow p-6 border border-blue-100 dark:border-blue-800/30">
            <h2 className="text-xl font-bold mb-2 text-blue-900 dark:text-blue-100">{sec.title}</h2>
            <div className="text-gray-800 dark:text-gray-300 text-base">
              {sec.content}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
