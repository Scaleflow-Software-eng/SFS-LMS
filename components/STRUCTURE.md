# Components Structure Guide

This project is migrating to a feature-first component structure while preserving compatibility with the existing folders.

## Target folders

- `components/auth/` - authentication UI and flows
- `components/shared/` - shared layout/navigation primitives
- `components/student/` - student-facing dashboard and utilities
- `components/teacher/` - teacher-facing dashboard and utilities
- `components/admin/` - admin/super-admin UI
- `components/marketing/` - public/landing pages
- `components/ui/` - reusable design-system primitives

## Migration policy

1. Keep existing route URLs unchanged.
2. Prefer alias imports (`@/components/...`) over deep relative imports.
3. Use compatibility exports from new folders during migration.
4. Remove old imports only after all consumers are switched.

## Current compatibility exports

- `components/auth/LoginForm.jsx` -> `components/Login/Login.jsx`
- `components/shared/Header.jsx` -> `components/Common/Header.jsx`
- `components/shared/Footer.jsx` -> `components/Common/Footer.jsx`
- `components/marketing/Homepage.jsx` -> `components/HomeComponent.jsx`
- `components/student/DashboardLayout.jsx` -> `components/Student/dashboard-layout.jsx`
- `components/student/DashboardLiveHome.jsx` -> `components/Student/dashboard-live-home.jsx`
- `components/student/CalendarView.jsx` -> `components/Student/CalendarView.jsx`
- `components/teacher/CommunityPage.jsx` -> `components/Teacher/community-page.jsx`
- `components/admin/ThemeProvider.jsx` -> `components/Admin/theme-provider.jsx`
