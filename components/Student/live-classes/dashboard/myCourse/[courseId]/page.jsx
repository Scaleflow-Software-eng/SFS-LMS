import { CourseDetailPage } from "@/components/Student/course-details-page"
import { DashboardLayout } from "@/components/Student/dashboard-layout"


export default async function CourseDetail({ params, searchParams }) {
  const { courseId } = await params;
  const mode = (await searchParams)?.mode || null;

  return (
    <DashboardLayout mode={mode}>
      <CourseDetailPage courseId={courseId} dashboardMode={mode} />
    </DashboardLayout>
  )
}
