import { CalendarClock, CheckCircle2, Clock } from 'lucide-react'

function formatDateTime(value) {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return { dateText: String(value), timeText: null, isPast: false }

  const dateText = parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
  const timeText = parsed.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return {
    dateText,
    timeText,
    isPast: parsed.getTime() < Date.now(),
  }
}

export default function NoticeDeadlineSection({ deadlines, fallbackDeadline }) {
  const items = Array.isArray(deadlines) && deadlines.length > 0
    ? deadlines
    : fallbackDeadline
      ? [{ title: 'Notice Deadline', dueDate: fallbackDeadline, actionRequired: null }]
      : []

  if (items.length === 0) return null

  return (
    <section aria-label="Notice deadlines" className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
        <CalendarClock className="w-4 h-4 text-emerald-700" aria-hidden="true" />
        Deadlines ({items.length})
      </h3>

      <div className="space-y-2.5">
        {items.map((item, idx) => {
          const formatted = formatDateTime(item.dueDate)
          if (!formatted) return null

          return (
            <div
              key={`${item.title || 'deadline'}-${idx}`}
              className={`rounded-xl border p-3.5 space-y-1.5 ${
                formatted.isPast
                  ? 'bg-slate-50 border-slate-300 text-slate-800'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold leading-snug">
                  {item.title || 'Deadline'}
                </p>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    formatted.isPast
                      ? 'bg-slate-200 text-slate-700 border-slate-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  {formatted.isPast ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Passed
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      Upcoming
                    </>
                  )}
                </span>
              </div>

              <p className="text-xs font-medium">
                {formatted.dateText}
                {formatted.timeText ? ` at ${formatted.timeText}` : ''}
              </p>

              {item.actionRequired && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.actionRequired}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

