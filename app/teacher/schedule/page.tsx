"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ScheduleMeeting from "@/components/Zoom/ScheduleMeeting";

export default function TeacherSchedulePage() {
  const searchParams = useSearchParams();
  const editingMeetingId = searchParams.get("edit");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8">
      <ScheduleMeeting 
        editingMeetingId={editingMeetingId || undefined}
        onSuccess={() => window.location.href = "/teacher/dashboard/zoom_calls"}
      />
    </div>
  );
}
