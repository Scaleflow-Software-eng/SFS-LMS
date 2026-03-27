"use client"

import MetaAdsManagement from "@/components/Admin/metaAdsManagement"

export default function SubAdminMetaAdsPage() {
  return (
    <div className="space-y-6">
      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-4 rounded-md mb-2">
        <div className="font-semibold">Heads up!</div>
        <div>This Meta Ads / Pixel Management page is still <span className="font-bold">under construction</span>. Features may be incomplete or in-progress.</div>
      </div>
      <MetaAdsManagement />
    </div>
  )
}
