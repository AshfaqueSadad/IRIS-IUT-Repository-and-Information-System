const VARIANT_CLASSES = {
  primary:
    'bg-[#0071e3] text-white hover:bg-[#0077ed] dark:bg-[#0a84ff] dark:hover:bg-[#3399ff] border border-transparent shadow-xs',
  secondary:
    'bg-white text-[#1d1d1f] border border-black/12 hover:bg-[#f5f5f7] dark:bg-[#2c2c2e] dark:text-[#f5f5f7] dark:border-white/14 dark:hover:bg-[#3a3a3c]',
  soft:
    'bg-[#0071e3]/10 text-[#0066cc] border border-[#0071e3]/15 hover:bg-[#0071e3]/16 dark:bg-[#0a84ff]/16 dark:text-[#409cff] dark:border-[#0a84ff]/25 dark:hover:bg-[#0a84ff]/24',
  danger:
    'bg-[#ff3b30]/10 text-[#d70015] border border-[#ff3b30]/20 hover:bg-[#ff3b30]/16 dark:bg-[#ff453a]/16 dark:text-[#ff6961] dark:border-[#ff453a]/25 dark:hover:bg-[#ff453a]/24',
  ghost:
    'bg-transparent text-[#6e6e73] border border-transparent hover:bg-black/[0.05] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:bg-white/[0.08] dark:hover:text-[#f5f5f7]',
}

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-[13px] gap-2',
  icon: 'p-2 text-xs',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium rounded-[10px] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:focus-visible:ring-[#0a84ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f5f7] dark:focus-visible:ring-offset-black ${
        disabled
          ? 'opacity-45 cursor-not-allowed'
          : 'cursor-pointer active:scale-[0.97]'
      } ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
