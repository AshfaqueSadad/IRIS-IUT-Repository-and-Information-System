export default function DepartmentFilter({
  departments,
  selectedDepartment,
  onSelectDepartment,
}) {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1"
      role="group"
      aria-label="Filter by department"
    >
      {departments.map((dept) => {
        const isSelected = selectedDepartment === dept
        return (
          <button
            key={dept}
            type="button"
            onClick={() => onSelectDepartment(dept)}
            aria-pressed={isSelected}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] cursor-pointer ${
              isSelected
                ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                : 'bg-black/[0.05] text-[#424245] hover:bg-black/[0.09] dark:bg-white/[0.08] dark:text-[#d1d1d6] dark:hover:bg-white/[0.14]'
            }`}
          >
            {dept}
          </button>
        )
      })}
    </div>
  )
}
