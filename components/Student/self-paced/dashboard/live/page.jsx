import { DashboardLayout } from "@/components/Student/dashboard-layout"
import { DashboardLiveHome } from "@/components/Student/dashboard-live-home"

export default function StudentLiveDashboardPage() {
  return (
    <DashboardLayout mode="live">
      <DashboardLiveHome />
    </DashboardLayout>
  )
}
