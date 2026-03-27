"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FolderOpen, Plus, ArrowLeft } from "lucide-react"
import CreateFreeResource from "@/app/admin/dashboard/createFreeResource/page"

export default function SubAdminResourcesPage() {
  // Directly render the CreateFreeResource page within the UI, following the other subadmin pages pattern
  return (
    <div className="space-y-6">
      <Card>
        
        <CardContent>
          <CreateFreeResource />
        </CardContent>
      </Card>
    </div>
  )
}
