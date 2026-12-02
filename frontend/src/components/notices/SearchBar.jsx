import { Search, X } from 'lucide-react'

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search notices, courses, fees, or deadlines...',
}) {
  return (
    <div className="relative w-full">
      <Search
        className="w-4 h-4 text-[#86868b] dark:text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        enterKeyHint="search"
        aria-label="Search notices"
        className="w-full pl-10 pr-10 py-2.5 rounded-[11px] border border-black/[0.08] dark:border-white/[0.12] bg-[#f5f5f7] dark:bg-[#2c2c2e] text-[14px] text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#86868b] dark:placeholder:text-[#8e8e93] focus:outline-none focus:bg-white dark:focus:bg-[#1c1c1e] focus:ring-2 focus:ring-[#0071e3] dark:focus:ring-[#0a84ff] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search query"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#86868b] hover:text-[#1d1d1f] hover:bg-black/[0.06] dark:hover:text-[#f5f5f7] dark:hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
