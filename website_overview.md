# My Language Guru – Complete Website Overview

## 1. Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| React | React 19.1 |
| Styling | Tailwind CSS 4 |
| UI | Radix UI, shadcn-style components (Button, Card, Dialog, Sidebar, etc.) |
| Charts | Recharts |
| Forms | React Hook Form, Zod, @hookform/resolvers |
| State / Data | TanStack React Query, local state |
| Auth | JWT (localStorage: `access_token` / `authToken`), `utils/auth.js` (decode, expiry, role) |
| Video / Live | Zoom SDK (@zoom/meetingsdk, @zoom/videosdk) |
| Animation | Framer Motion |
| Fonts | Geist, Geist Mono (next/font/google) |
| Analytics | Vercel Analytics |

---

## 2. Application Structure

### 2.1 Public / Marketing

- **Home** – `/` (HomeComponent, hero, courses, resources, success stories, etc.)
- **About** – `/about`
- **Contact** – `/contactus`
- **FAQs** – `/faqs`
- **Success stories** – `/successstories`
- **Corporate programs** – `/corporateprograms`
- **Ambassadors** – `/ambassadors`
- **Careers** – `/careers`
- **Privacy & terms** – `/privacy-policies`, `/terms-condition`
- **Shop** – `/shop`
- **Blogs** – `/blogs`, `/blogs/[slug]`
- **Courses (overview)** – `/courses/french`, `/courses/german`, `/courses/spanish`, `/courses/japanese`, `/courses/mandarian`, `/courses/ilets`, etc.
- **Resources** – `/resources`, `/resources/french-grammar`, `/resources/ielts-tests`, etc.
- **Landing pages** – `/landingpages/...` (live, selfpaced, kids; e.g. TEF, TCF, DELF, Goethe, IELTS)
- **Learning paths** – `/learningpath/live`, `/learningpath/selfpaced`
- **Live classes** – `/live-classes`
- **Schedule** – `/schedule`
- **Tools** – `/frenchcalculator`
- **Auth** – `/login`, `/signup`, `/forget_password`
- **Enrollment** – `/course-enroll`, `/courseEnrollment`, `/course-enroll`

### 2.2 Student

- **Portal** – `/student` (layout + redirect)
- **Dashboard** – `/student/dashboard` (home, my course, assignments, assessments, community, profile, reports, resources, support, live classes)
- **Enroll** – `/student/enrollnow`, `/student/learning-style`
- **Payment** – `/student/payment`
- **Live classes dashboard** – `/student/live-classes/dashboard` (similar structure + recordings, payment)

### 2.3 Teacher

- **Dashboard** – `/teacher/dashboard` (assignments, community, enrolled students, manage-course, my-class, profile, reports, resources, student progress, student submission, zoom_calls, helpsupport)
- **Live / schedule** – `/teacher/live-classes`, `/teacher/schedule`

### 2.4 Admin

- **Dashboard** – `/admin/dashboard`  
  - Stats (users, courses, enrollments, revenue, assessments, leads), quick actions, charts, recent activity  
  - **Manage users** – `/admin/dashboard/manageUsers`, `/admin/dashboard/manageUsers/[userId]`  
  - **Enroll student** – `/admin/dashboard/enrollStudent`  
  - **Create courses** – `/admin/dashboard/createCourses`, duplicate: `/admin/dashboard/createCourses/duplicate/[courseId]`  
  - **Create assessments** – `/admin/dashboard/createAssessments`, `/admin/dashboard/createAssessments/[id]`  
  - **Leads** – `/admin/dashboard/leadsPage`  
  - **Teacher applications** – `/admin/dashboard/teacher-applications`  
  - **Reports** – `/admin/dashboard/reports` (revenue, usage, engagement; CSV export; fallback data)  
  - **Payments** – `/admin/dashboard/Payment_Subscription`  
  - **Certificates** – `/admin/dashboard/generateCertificate`  
  - **Query, blogs, marketing, tickets, register student** – `/admin/dashboard/query`, manage-blogs, marketingTools, tickets, registerStudent  
- **Subadmin** – `/admin/subadmin` (assignments, courses, leads, student-enrolment, registerStudent, tickets, blogs, resources, successstories, meta-ads-management, etc.)

### 2.5 API Routes

- **Zoom** – `/api/zoom/create-meeting`, `/api/zoom/generate-token`

---

## 3. Backend / Environment

- **Base URL** – `process.env.NEXT_PUBLIC_BACKEND_URL` (used across admin, teacher, student, components).
- **Auth** – Bearer token in `Authorization` header; token and role from `utils/auth.js` (decode, expiry, `getUserRole`, `hasRole`, `clearAuthData`).
- **Key backend concepts** – Users, courses, modules, lessons, enrollments, assessments, certificates, leads; pricing via `/courses/{id}/price?country=...` where used.

---

## 4. Optimizations in Place

- **Next.js** – `compress: true`; image `remotePatterns`, AVIF/WebP, `deviceSizes` / `imageSizes` in `next.config.mjs`.
- **SEO** – Root `metadata` (title, description, keywords, canonical, robots); `sitemap.js` for public and key flows (courses, resources, landing pages, login/signup, etc.).
- **Fonts** – Geist/Geist Mono via `next/font/google`.
- **Loading / errors** – Dashboard and Reports use guards (`API_BASE`, token), auto-retry, and Retry buttons; duplicate course page uses deferred fetch and 2 auto-retries.
- **Admin layout** – Auth/profile runs once on mount (ref) to avoid re-running on every route and improve first-load reliability.

---

## 5. What’s Not Fully Optimized / Gaps

- **No global middleware** – Auth is per layout (admin, subadmin, teacher, student). A single middleware could protect `/admin`, `/teacher`, `/student` and redirect unauthenticated users.
- **Mixed JS/TS** – Many `.jsx` and some `.tsx`; no project-wide TypeScript.
- **Duplicate navigation** – Sidebar tooltips can capture first click on desktop; removing or conditioning tooltips improves one-click navigation.
- **Heavy pages** – e.g. `createAssessments` and `createAssessments/[id]` are very large; could be split into smaller components or lazy-loaded sections.
- **Sitemap** – Static; doesn’t include dynamic routes (e.g. blog slugs, course IDs) unless you add them later.
- **Error boundary** – `global-error.jsx` exists; not every section has a local error boundary for granular fallbacks.

---

## 6. Is the Website “Completely Optimised and Working”?

- **Working** – Yes for the flows present: public pages, login/signup, student/teacher/admin dashboards, enrollments, courses, assessments, reports, payments, certificates, Zoom-related flows. Known fixes (dashboard load, reports fallback, duplicate course load) improve reliability.
- **Completely optimised** – No. You have good foundations (compression, images, fonts, SEO, some retries and guards). Remaining improvements: optional middleware for auth, further code-splitting on very large pages, consistent error/loading patterns, and (if needed) dynamic sitemap and more granular error boundaries.

---

## 7. Quick Reference – Important Paths

| Area | Path |
|------|------|
| Home | `/` |
| Login | `/login` |
| Student dashboard | `/student/dashboard` |
| Teacher dashboard | `/teacher/dashboard` |
| Admin dashboard | `/admin/dashboard` |
| Create course | `/admin/dashboard/createCourses` |
| Duplicate course | `/admin/dashboard/createCourses/duplicate/[courseId]` |
| Reports | `/admin/dashboard/reports` |
| Enroll student | `/admin/dashboard/enrollStudent` |
| Payments | `/admin/dashboard/Payment_Subscription` |