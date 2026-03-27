"use client"
import Header from "@/components/Common/Header"
import Footer from "@/components/Common/Footer"
import CourseEnrollment from "@/components/CourseEnrollment/couresEnrollment"
import { Suspense } from "react"

const CourseEnrollmentPage = () => {
    return (
        <div>
          <Header />
          <main>
            <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-lg">Loading...</div>}>
              <CourseEnrollment />
            </Suspense>
          </main>
          <Footer />
        </div>
      );
}

export default CourseEnrollmentPage;