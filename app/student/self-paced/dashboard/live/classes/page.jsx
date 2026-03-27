import { DashboardLayout } from "@/components/Student/dashboard-layout"
import { DashboardLiveClasses } from "@/components/Student/dashboard-live-classes"

export default function StudentLiveClassesPage() {
  return (
    <DashboardLayout mode="live">
      <DashboardLiveClasses />
    </DashboardLayout>
  )
}
