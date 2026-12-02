export default function Card({
  children,
  as: Component = 'div',
  className = '',
  ...props
}) {
  return (
    <Component
      className={`bg-white dark:bg-[#1c1c1e] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}
