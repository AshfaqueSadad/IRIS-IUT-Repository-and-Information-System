import Button from './Button'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <section
      aria-label={title}
      className="bg-white dark:bg-[#1c1c1e] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] p-8 sm:p-12 text-center space-y-3"
    >
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#f5f5f7] dark:bg-[#2c2c2e] text-[#6e6e73] dark:text-[#98989d] flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <h2 className="text-[17px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.01em] text-balance">
        {title}
      </h2>
      {description && (
        <p className="text-[14px] text-[#6e6e73] dark:text-[#98989d] max-w-md mx-auto leading-relaxed text-pretty">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </section>
  )
}
