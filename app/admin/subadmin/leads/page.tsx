"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Loader2, X, Download } from "lucide-react"

// Use the same 'columns' and cell mapping as in dashboard/leadsPage for consistency
const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Mobile No" },
  { key: "language", label: "Language" },
  { key: "category", label: "Category" },
  { key: "level", label: "Level" },
  { key: "university", label: "University" },
  { key: "city", label: "City" },
  { key: "country", label: "Country" },
  { key: "about", label: "About" },
  { key: "social", label: "Social" },
  { key: "preferredTime", label: "Preferred Time" },
  { key: "query", label: "Query" },
  { key: "created_at", label: "Created At" },
]

function formatDate(dateStr: string) {
  if (!dateStr) return "-"
  return new Date(dateStr).toLocaleString()
}

function getCellValue(lead: any, colKey: string) {
  switch (colKey) {
    case "phone":
      return lead.phone || lead.mobile_no || lead.mobile || "-"
    case "language":
    case "category":
    case "level":
    case "university":
    case "city":
    case "country":
    case "about":
    case "social":
      return lead[colKey] != null ? lead[colKey] : "-"
    case "preferredTime":
      return lead.preferredTime ?? lead.preferred_time ?? "-"
    case "query":
      return lead.query ?? "-"
    case "created_at":
      return formatDate(lead.created_at)
    default:
      return lead[colKey] ?? "-"
  }
}

// Export to Excel Helper without using xlsx
function exportToExcel(leads: any[]) {
  // Prepare CSV data
  const header = columns.map(col => `"${col.label.replace(/"/g, '""')}"`).join(",")

  const rows = leads.map(lead =>
    columns.map(col => {
      let value: any
      if (col.key === "created_at") {
        value = formatDate(lead.created_at)
      } else if (col.key === "phone") {
        value = lead.phone || lead.mobile_no || lead.mobile || "-"
      } else if (col.key === "preferredTime") {
        value = lead.preferredTime ?? lead.preferred_time ?? "-"
      } else if (col.key === "query") {
        value = lead.query ?? "-"
      } else if (
        [
          "language",
          "category",
          "level",
          "university",
          "city",
          "country",
          "about",
          "social",
        ].includes(col.key)
      ) {
        value = lead[col.key] != null ? lead[col.key] : "-"
      } else {
        value = lead[col.key] ?? "-"
      }
      // Escape double quotes by doubling them
      if (typeof value === "string" || typeof value === "number") {
        return `"${String(value).replace(/"/g, '""')}"`
      }
      return '""'
    }).join(",")
  )

  const csvContent = [header, ...rows].join("\r\n")

  // Create a Blob and trigger download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", "leads.csv")
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function SubAdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [languageFilter, setLanguageFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true)
      setError(null)

      try {
        const token = localStorage.getItem("access_token")

        const params = new URLSearchParams()
        if (languageFilter !== "all") params.append("language", languageFilter)
        if (categoryFilter !== "all") params.append("category", categoryFilter)

        const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/?${params.toString()}`

        const res = await fetch(url, {
          headers: {
            accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        })

        if (!res.ok) throw new Error("Failed to fetch leads")

        const data = await res.json()
        setLeads(data.leads ?? data ?? [])
        setTotal(data.total ?? data.length ?? 0)
      } catch (err: any) {
        setError(err.message || "Something went wrong")
      } finally {
        setLoading(false)
      }
    }

    fetchLeads()
  }, [languageFilter, categoryFilter])

  const uniqueLanguages = [...new Set(leads.map(l => l.language).filter(Boolean))]
  const uniqueCategories = [...new Set(leads.map(l => l.category).filter(Boolean))]

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportToExcel(leads)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6 bg-white dark:bg-gray-900">
      <Card className="shadow-sm">
        {/* <CardHeader className="border-b bg-muted/30">
          <CardTitle className="flex items-center justify-between ">
            <span className="text-xl font-semibold">
              Leads
              <span className="ml-2 text-sm text-muted-foreground">
                ({total})
              </span>
            </span>
          </CardTitle>
        </CardHeader> */}

        <CardContent className="p-6 space-y-6">
          {/* Filters & Export */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="text-sm font-medium mb-1 block">
                Language
              </label>
              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="All Languages" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem className="" value="all">All Languages</SelectItem>
                  {uniqueLanguages.map(lang => (
                    <SelectItem className="" key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">
                Category
              </label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem className="" value="all">All Categories</SelectItem>
                  {uniqueCategories.map(cat => (
                    <SelectItem className="" key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 items-end">
              {(languageFilter !== "all" || categoryFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setLanguageFilter("all")
                    setCategoryFilter("all")
                  }}
                  className="flex gap-2"
                >
                  <X className="w-4 h-4" />
                  Clear
                </Button>
              )}
              {/* Export to Excel Button */}
              <Button
                variant="secondary"
                className="flex gap-2"
                disabled={loading || leads.length === 0 || exporting}
                onClick={handleExport}
                title="Export to Excel"
              >
                {exporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Export to Excel
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="border rounded-lg bg-white dark:bg-gray-900 overflow-hidden">
            <div className="max-h-[60vh] overflow-y-auto">
              {loading && (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin w-6 h-6" />
                </div>
              )}

              {error && (
                <div className="text-center py-6 text-red-500">
                  {error}
                </div>
              )}

              {!loading && !error && (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-muted z-10">
                    <tr>
                      {columns.map(col => (
                        <th
                          key={col.key}
                          className="px-4 py-3 text-left font-semibold border-b"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leads.length === 0 ? (
                      <tr>
                        <td
                          colSpan={columns.length}
                          className="text-center py-8 text-muted-foreground"
                        >
                          No leads found
                        </td>
                      </tr>
                    ) : (
                      leads.map((lead) => (
                        <tr
                          key={lead.id}
                          className="bg-white dark:bg-gray-950 hover:bg-emerald-50 dark:hover:bg-gray-800 transition"
                        >
                          {columns.map(col => (
                            <td
                              key={col.key}
                              className={
                                col.key === "name"
                                  ? "px-4 py-3 font-medium text-sm"
                                  : col.key === "query"
                                  ? "px-4 py-3 max-w-xs truncate"
                                  : "px-4 py-3"
                              }
                              title={col.key === "query" ? ((lead.query ?? "-") as string) : undefined}
                            >
                              {col.key === "language"
                                ? (lead.language
                                    ? <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-200 text-xs">{lead.language}</span>
                                    : "-")
                                : col.key === "category"
                                ? (lead.category
                                    ? <span className="inline-block px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs">{lead.category}</span>
                                    : "-")
                                : getCellValue(lead, col.key)
                              }
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
