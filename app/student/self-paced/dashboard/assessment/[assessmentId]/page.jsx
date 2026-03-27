import { TakeAssessmentPage } from "@/components/Student/take-assessment-page"
// import { DashboardLayout } from "@/components/Student/dashboard-layout"

export default async function AssessmentPage({ params }) {
  const { assessmentId } = await params

  return (
    // <DashboardLayout>
      <TakeAssessmentPage />
    // </DashboardLayout>
  )
}

