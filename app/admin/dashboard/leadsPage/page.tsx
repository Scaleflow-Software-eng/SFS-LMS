"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Map API fields to table columns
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

// Utility function for rendering cell value
function getCellValue(lead: any, colKey: string) {
  // Match the variations used by backend vs. code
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
      // Accept both "preferredTime" and "preferred_time"
      return lead.preferredTime ?? lead.preferred_time ?? "-"
    case "query":
      return lead.query ?? "-"
    case "created_at":
      return formatDate(lead.created_at)
    default:
      return lead[colKey] ?? "-"
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return "-"
  const date = new Date(dateStr)
  return date.toLocaleString()
}

function exportToExcel(data: any[], columns: {key: string, label: string}[], filename = "leads.xlsx") {
  // Simple XLSX file generation for browser, no dependencies
  // We'll use CSV and set correct mimetype for Excel
  if (!data || !Array.isArray(data)) return;

  const headers = columns.map(col => `"${col.label}"`).join(",") + "\n";
  const rows = data.map(lead =>
    columns.map(col => {
      let value = getCellValue(lead, col.key);
      if (typeof value === "string") value = value.replace(/"/g, '""') // escape double quotes
      // Remove HTML tags if present (for tags around language/category)
      value = typeof value === "string" ? value.replace(/<[^>]+>/g, '') : value
      return `"${value ?? ""}"`
    }).join(",")
  ).join("\n");
  const csvContent = headers + rows;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
  }, 50);
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [languageFilter, setLanguageFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  useEffect(() => {
    const fetchLeads = async () => {
      setLoading(true);
      setError(null);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token")
            : null;

        const params = new URLSearchParams();
        if (languageFilter && languageFilter !== "all") {
          params.append("language", languageFilter);
        }
        if (categoryFilter && categoryFilter !== "all") {
          params.append("category", categoryFilter);
        }
        const queryString = params.toString();
        const baseUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`;
        const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;

        const res = await fetch(url, {
          headers: {
            accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`Failed to fetch leads: ${res.status} ${res.statusText}${errorText}`);
        }

        const data = await res.json();
        // The API responds with: { total: number, leads: Lead[] }
        const leadsArray = Array.isArray(data.leads) ? data.leads : [];
        setLeads(leadsArray)
        setTotal(typeof data.total === "number" ? data.total : leadsArray.length)
      } catch (e: any) {
        setError(e?.message || "An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, [languageFilter, categoryFilter]);

  // Get unique languages and categories from leads for filter dropdowns
  const uniqueLanguages = Array.from(new Set(leads.map(l => l.language).filter(Boolean)))
  const uniqueCategories = Array.from(new Set(leads.map(l => l.category).filter(Boolean)))

  const handleClearFilters = () => {
    setLanguageFilter("all");
    setCategoryFilter("all");
  };

  // Table styling helper for striped rows:
  const getRowClass = (idx: number) =>
    idx % 2 === 0
      ? "bg-white dark:bg-gray-950"
      : "bg-gray-50 dark:bg-gray-900";

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-7xl mx-auto p-6 md:p-10">
      {/* Filters + Export Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-4 md:p-6 mb-6 border-2 border-emerald-500 flex-shrink-0">
        <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center justify-between">
          <div className="flex flex-row flex-wrap gap-4 items-center">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Leads <span className="text-base text-muted-foreground font-medium">({total})</span>
            </h1>
            <Button
              type="button"
              variant="default"
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-5 py-2 ml-2"
              onClick={() => exportToExcel(leads, columns, "LEADS.xlsx")}
              disabled={leads.length === 0}
            >
              Export to Excel
            </Button>
          </div>
          <div className="flex gap-4 flex-1 sm:flex-none w-full sm:w-auto justify-end">
            <div className="flex-1 w-full sm:w-auto">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Language
              </label>
              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All Languages" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all" className="cursor-pointer">All Languages</SelectItem>
                  {uniqueLanguages.map((lang) => (
                    <SelectItem key={lang} value={lang as string} className="cursor-pointer">
                      {lang as string}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 w-full sm:w-auto">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Category
              </label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all" className="cursor-pointer">All Categories</SelectItem>
                  {uniqueCategories.map((cat) => (
                    <SelectItem key={cat} value={cat as string} className="cursor-pointer">
                      {cat as string}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(languageFilter !== "all" || categoryFilter !== "all") && (
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="border-2 border-emerald-500 hover:bg-emerald-50 hover:border-emerald-600 flex-shrink-0 mt-6 sm:mt-0"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Proper Tabular Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border-2 border-emerald-500 flex-1 min-h-0 flex flex-col overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full py-10 text-center text-gray-600 dark:text-gray-300 text-lg animate-pulse">
            Loading leads...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full py-6 text-center text-red-500 font-medium">{error}</div>
        ) : (
          <div className="flex-1 overflow-x-auto min-h-0">
            <table className="w-full min-w-[1150px] border border-collapse border-gray-200 dark:border-gray-800">
              <thead className="bg-emerald-50 dark:bg-gray-800 sticky top-0 z-10">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className="px-4 py-3 text-left font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-800 uppercase text-xs"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="p-6 text-center text-muted-foreground">
                      No leads found.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead, idx) => (
                    <tr
                      key={lead.id || idx}
                      className={`${getRowClass(idx)} hover:bg-emerald-50 dark:hover:bg-gray-700 transition`}
                    >
                      {columns.map(col => (
                        <td
                          key={col.key}
                          className={
                            "px-4 py-3 text-sm border-b border-gray-200 dark:border-gray-800" +
                            (col.key === "name" ? " font-semibold" : "") +
                            (col.key === "query" ? " max-w-xs truncate" : "")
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
          </div>
        )}
      </div>
    </div>
  )
}
