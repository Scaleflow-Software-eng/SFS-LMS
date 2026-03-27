// "use client";

import { useMemo, useState } from "react";
import { format, parseISO, isSameDay } from "date-fns";

function normalizeSessionDate(session) {
  if (!session?.start_time) return null;
  try {
    return parseISO(session.start_time);
  } catch {
    return null;
  }
}

export function CalendarView({ liveClasses = [], compact = false }) {
  const [selectedDate, setSelectedDate] = useState(null);

  const sessionsByDate = useMemo(() => {
    return liveClasses.reduce((acc, session) => {
      const date = normalizeSessionDate(session);
      if (!date) return acc;
      const key = format(date, "yyyy-MM-dd");
      if (!acc[key]) acc[key] = [];
      acc[key].push(session);
      return acc;
    }, {});
  }, [liveClasses]);

  const dateKeys = useMemo(() => Object.keys(sessionsByDate).sort(), [sessionsByDate]);

  const selectedSessions = useMemo(() => {
    if (!selectedDate) return [];
    const key = format(selectedDate, "yyyy-MM-dd");
    return sessionsByDate[key] || [];
  }, [selectedDate, sessionsByDate]);

  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-3 ${compact ? "max-w-sm" : ""}`}>
      <div className="mb-2 text-sm font-semibold text-slate-800">Session Calendar</div>
      {dateKeys.length === 0 ? (
        <p className="text-sm text-slate-500">No live sessions available.</p>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {dateKeys.slice(0, compact ? 8 : 20).map((key) => {
              const date = parseISO(`${key}T00:00:00`);
              const isSelected = selectedDate && isSameDay(selectedDate, date);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {format(date, "MMM d")}
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-2">
              <p className="mb-1 text-xs font-semibold text-slate-600">
                {format(selectedDate, "EEEE, MMMM d")}
              </p>
              {selectedSessions.length === 0 ? (
                <p className="text-xs text-slate-500">No sessions on this day.</p>
              ) : (
                <ul className="space-y-1 text-xs text-slate-700">
                  {selectedSessions.map((session, idx) => (
                    <li key={`${session.id || session.meeting_id || "session"}-${idx}`}>
                      {session.title || session.topic || "Live Session"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
