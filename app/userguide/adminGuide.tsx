"use client";

import React from "react";

const sections = [
  {
    title: "👋 Getting Started as Admin",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>Log in using your admin credentials provided by the system owner.</li>
          <li>
            Upon logging in, you are directed to the Admin Dashboard where you can access all platform management tools.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📚 Managing Users",
    content: (
      <>
        <strong>User Types:</strong>
        <ul className="list-disc pl-6 mb-2">
          <li>Teachers</li>
          <li>Students</li>
          <li>Other admins (if applicable)</li>
        </ul>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <b>View users:</b> Use the <span className="font-mono">Users</span> tab to see a list of registered users. Filters allow searching by role or status.
          </li>
          <li>
            <b>Add new users:</b> Click on <span className="font-mono">Add User</span> and fill in the required info. Assign appropriate roles.
          </li>
          <li>
            <b>Edit user details:</b> Select a user and click <span className="font-mono">Edit</span> to update info or reset a password.
          </li>
          <li>
            <b>Remove/suspend users:</b> Click <span className="font-mono">Suspend</span> or <span className="font-mono">Delete</span> for user management and access control.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "🏫 Managing Courses & Content",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <b>View all courses:</b> Access the <span className="font-mono">Courses</span> section for a complete list.
          </li>
          <li>
            <b>Add a course:</b> Use the <span className="font-mono">Create Course</span> button. Specify course title, description, teachers, and upload any materials.
          </li>
          <li>
            <b>Edit or archive:</b> For existing courses, click <span className="font-mono">Edit</span> to update info or <span className="font-mono">Archive</span> to remove from active lists.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "📝 Monitoring Platform Activity",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>View activity logs:</b> Track user logins, resource uploads, and submissions via the <span className="font-mono">Activity Logs</span> tab.
          </li>
          <li>
            <b>Export reports:</b> Download CSV reports of user progress, resource usage, and assessment results for further analysis.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "🔔 Managing Notifications & Announcements",
    content: (
      <>
        <ul className="list-decimal pl-6 space-y-1">
          <li>
            <b>Create announcements:</b> Post important updates for teachers/students from the <span className="font-mono">Announcements</span> section.
          </li>
          <li>
            <b>Review previous announcements:</b> See the list of past notices and optionally delete or edit them.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "⚙️ Platform Settings",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <b>Manage global settings:</b> Update institute branding, default language, or other settings as allowed from the <span className="font-mono">Settings</span> menu.
          </li>
          <li>
            <b>Reset passwords or force logout:</b> From the <span className="font-mono">Users</span> menu, admins can trigger password resets or force logouts for security.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "❓ Support",
    content: (
      <>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            For technical support, contact the platform maintainer at <span className="underline text-blue-600">support@example.com</span>
          </li>
          <li>
            Visit the <span className="font-mono">Help/FAQ</span> section for troubleshooting common issues.
          </li>
        </ul>
      </>
    ),
  },
];


export default function AdminGuide() {
  return (
    <main className="max-w-3xl mx-auto my-8 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-purple-700 dark:text-purple-200">
        Admin Guide
      </h1>
      <p className="mb-8 text-base text-gray-700 dark:text-gray-300 text-center">
        This guide will help you understand the main admin features and workflows to efficiently manage your educational platform.
      </p>
      <div className="space-y-8">
        {sections.map((sec, idx) => (
          <section key={idx} className="bg-purple-50 dark:bg-purple-950/30 rounded-xl shadow p-6 border border-purple-100 dark:border-purple-800/30">
            <h2 className="text-xl font-bold mb-2 text-purple-900 dark:text-purple-100">{sec.title}</h2>
            <div className="text-gray-800 dark:text-gray-300 text-base">
              {sec.content}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

