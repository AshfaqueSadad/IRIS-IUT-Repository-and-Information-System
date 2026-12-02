const TONE_CLASSES = {
  neutral:
    'bg-black/[0.05] text-[#424245] border-black/[0.06] dark:bg-white/[0.08] dark:text-[#d1d1d6] dark:border-white/[0.08]',
  blue:
    'bg-[#0071e3]/10 text-[#0066cc] border-[#0071e3]/18 dark:bg-[#0a84ff]/16 dark:text-[#64d2ff] dark:border-[#0a84ff]/25',
  emerald:
    'bg-[#28cd41]/12 text-[#187d29] border-[#28cd41]/25 dark:bg-[#30d158]/16 dark:text-[#63e284] dark:border-[#30d158]/25',
  amber:
    'bg-[#ff9500]/12 text-[#b25000] border-[#ff9500]/25 dark:bg-[#ff9f0a]/16 dark:text-[#ffb340] dark:border-[#ff9f0a]/25',
  red:
    'bg-[#ff3b30]/12 text-[#c91c13] border-[#ff3b30]/22 dark:bg-[#ff453a]/16 dark:text-[#ff6961] dark:border-[#ff453a]/25',
}

export default function Badge({ children, tone = 'neutral', className = '' }) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.neutral
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${toneClass} ${className}`}
    >
      {children}
    </span>
  )
}
