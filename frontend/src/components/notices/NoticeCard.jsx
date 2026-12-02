import { Building2, Calendar, ChevronRight, Clock, Tag } from 'lucide-react'
import Badge from '../ui/Badge'
import Card from '../ui/Card'

export default function NoticeCard({ notice, onViewNotice }) {
  const { title, category, department, publishedDate, description, deadline } = notice

  return (
    <Card
      as="article"
      className="p-5 hover:border-black/20 dark:hover:border-white/20 transition-colors duration-150 flex flex-col justify-between gap-4"
    >
      <div className="space-y-2.5">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="blue">
              <Tag className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              {category}
            </Badge>
            <Badge tone="neutral">
              <Building2 className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              {department}
            </Badge>
          </div>

          {deadline && (
            <Badge tone="amber" className="font-semibold tabular-nums">
              <Clock className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              Due {deadline}
            </Badge>
          )}
        </div>

        {/* Title */}
        <h2 className="text-[16px] sm:text-[17px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] leading-[1.32] tracking-[-0.012em] text-balance">
          {title}
        </h2>

        {/* Optional Description */}
        {description && (
          <p className="text-[13px] text-[#6e6e73] dark:text-[#98989d] leading-[1.48] line-clamp-2 text-pretty">
            {description}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#86868b] dark:text-[#8e8e93] tabular-nums">
          <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          {publishedDate}
        </span>

        <button
          type="button"
          onClick={() => onViewNotice?.(notice)}
          aria-label={`View notice: ${title}`}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071e3] dark:text-[#0a84ff] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] rounded-md px-1.5 py-1 cursor-pointer active:scale-[0.97] transition-transform duration-150"
        >
          <span>View Notice</span>
          <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </Card>
  )
}
