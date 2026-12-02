import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react'

const STATUS_STYLES = {
  APPROVED: {
    label: 'Approved',
    icon: CheckCircle2,
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    icon: Clock,
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  REJECTED: {
    label: 'Rejected',
    icon: AlertTriangle,
    classes: 'bg-red-50 text-red-800 border-red-200',
  },
}

export default function NoticeStatusBadge({ status }) {
  if (!status || !STATUS_STYLES[status]) return null

  const { label, icon: Icon, classes } = STATUS_STYLES[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Status: {label}</span>
    </span>
  )
}

