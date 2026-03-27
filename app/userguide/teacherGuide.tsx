"use client";

import React from "react";

const sections = [
  {
    title: "👋 Getting Started as a Teacher",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Log in using your teacher account credentials.
          </li>
          <li>
            After logging in, you'll land on your Teacher Dashboard where you can access your assigned courses and related tools.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📖 Managing Your Courses",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <b>View and select courses:</b> Use the <span className="font-mono">Courses</span> tab to see all your assigned courses.
          </li>
          <li>
            <b>Edit course content:</b> Select a course and navigate to <span className="font-mono">Lessons</span> or <span className="font-mono">Materials</span> to add, remove, or update lessons, resources, and activities.
          </li>
          <li>
            <b>Publish/update materials:</b> Upload files, add links/videos, and schedule when materials are visible to students.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📝 Creating & Grading Assignments",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <b>Create assignments or quizzes:</b> In a course, go to the <span className="font-mono">Assignments</span> tab, click <span className="font-mono">Create Assignment</span>, and follow the prompts.
          </li>
          <li>
            <b>Set due dates and instructions:</b> Specify requirements and attach files or links as needed.
          </li>
          <li>
            <b>Review student submissions:</b> Select an assignment to see who submitted work, view uploads, and leave feedback.
          </li>
          <li>
            <b>Grade and return assignments:</b> Enter scores and remarks; students will be notified of their results.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📊 Tracking Student Progress",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>Monitor completion:</b> Use the <span className="font-mono">Progress</span> or <span className="font-mono">Analytics</span> tab in each course to view which students have completed lessons, watched videos, or finished assignments.
          </li>
          <li>
            <b>Export reports:</b> Download CSV or Excel reports for attendance, engagement, or grades.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "💬 Communicating with Students",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>Send Announcements:</b> Use the <span className="font-mono">Announcements</span> feature to post updates or reminders for your class.
          </li>
          <li>
            <b>Message individuals or groups:</b> Use the in-app messaging tools or comment on assignments to provide feedback.
          </li>
          <li>
            <b>Host discussions:</b> Enable the <span className="font-mono">Forum/Discussion</span> feature for student Q&A and class community.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "⚙️ Managing Class Settings",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>Invite or remove students:</b> Use the <span className="font-mono">Participants</span> list in a course to add or remove students as needed.
          </li>
          <li>
            <b>Adjust course visibility:</b> Publish, unpublish, or archive courses depending on term dates or class needs.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "❓ Support & Help",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Visit the <span className="font-mono">Help/FAQ</span> section for guides, common troubleshooting steps, and platform tips.
          </li>
          <li>
            For technical support, contact the administrator or email <span className="underline text-blue-600">support@example.com</span>.
          </li>
        </ul>
      </>
    ),
  },
];

export default function TeacherGuide() {
  return (
    <main className="max-w-3xl mx-auto my-8 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-green-700 dark:text-green-200">
        Teacher Guide
      </h1>
      <p className="mb-8 text-base text-gray-700 dark:text-gray-300 text-center">
        Welcome! This guide helps teachers manage classes, materials, student progress, and communication on the platform.
      </p>
      <div className="space-y-8">
        {sections.map((sec, idx) => (
          <section key={idx} className="bg-green-50 dark:bg-green-950/30 rounded-xl shadow p-6 border border-green-100 dark:border-green-800/30">
            <h2 className="text-xl font-bold mb-2 text-green-900 dark:text-green-100">{sec.title}</h2>
            <div className="text-gray-800 dark:text-gray-300 text-base">
              {sec.content}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

