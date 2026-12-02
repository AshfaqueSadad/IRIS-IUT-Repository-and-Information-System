import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import Badge from '../ui/Badge'

const STATUS_CONFIG = {
  APPROVED: { label: 'Approved', icon: CheckCircle2, tone: 'emerald' },
  PENDING_REVIEW: { label: 'Pending Review', icon: Clock, tone: 'amber' },
  REJECTED: { label: 'Rejected', icon: AlertTriangle, tone: 'red' },
}

export default function NoticeStatusBadge({ status }) {
  if (!status || !STATUS_CONFIG[status]) return null
  const { label, icon: Icon, tone } = STATUS_CONFIG[status]

  return (
    <Badge tone={tone} className="font-semibold py-0.5">
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  )
}
