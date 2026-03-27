"use client"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import SupportTicketsPage from "../../dashboard/query/page"

export default function SubAdminTicketsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-2xl font-bold">Manage Tickets</CardTitle>
            <CardDescription className="mt-2">
              View and manage all support tickets
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <SupportTicketsPage />
        </CardContent>
      </Card>
    </div>
  )
}
