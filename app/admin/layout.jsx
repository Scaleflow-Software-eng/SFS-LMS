"use client"

import { ThemeProvider } from "@/components/Admin/theme-provider"
import { Suspense } from "react"

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </Suspense>
  )
}

