import { CalendarClock, CheckCircle2, Clock } from 'lucide-react'
import Badge from '../ui/Badge'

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
    <section aria-label="Notice deadlines" className="space-y-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5 tabular-nums">
        <CalendarClock className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
        Deadlines ({items.length})
      </h3>

      <div className="space-y-2">
        {items.map((item, idx) => {
          const formatted = formatDateTime(item.dueDate)
          if (!formatted) return null

          return (
            <div
              key={`${item.title || 'deadline'}-${idx}`}
              className={`rounded-xl border p-3 space-y-1 ${
                formatted.isPast
                  ? 'bg-[#f5f5f7] border-black/[0.06] text-[#424245] dark:bg-[#2c2c2e]/70 dark:border-white/[0.08] dark:text-[#d1d1d6]'
                  : 'bg-[#ff9500]/10 border-[#ff9500]/25 text-[#1d1d1f] dark:bg-[#ff9f0a]/12 dark:border-[#ff9f0a]/25 dark:text-[#f5f5f7]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-[13px] font-semibold leading-snug text-balance">
                  {item.title || 'Deadline'}
                </p>
                <Badge tone={formatted.isPast ? 'neutral' : 'amber'} className="text-[10px] font-semibold">
                  {formatted.isPast ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                      Passed
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                      Upcoming
                    </>
                  )}
                </Badge>
              </div>

              <p className="text-[12px] font-medium tabular-nums text-[#424245] dark:text-[#d1d1d6]">
                {formatted.dateText}
                {formatted.timeText ? ` · ${formatted.timeText}` : ''}
              </p>

              {item.actionRequired && (
                <p className="text-[12px] text-[#6e6e73] dark:text-[#98989d] leading-relaxed text-pretty">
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
