import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
} from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'studentId', label: 'Student ID' },
  { value: 'firstName', label: 'First Name' },
  { value: 'lastName', label: 'Last Name' },
  { value: 'age', label: 'Age' },
];

export default function SortControl({
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderToggle,
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-[#7565F5] focus-within:ring-2 focus-within:ring-[#7565F5]/20 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80">
        <ArrowUpDown className="mr-2 h-4 w-4 shrink-0 text-[#7565F5] dark:text-[#B8F3D5]" />
        <select
          aria-label="Sort students by"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
          className="h-10 cursor-pointer bg-transparent pr-1 text-sm font-medium text-[#0F172A] outline-none dark:text-slate-100"
        >
          {SORT_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="dark:bg-[#17172B]"
            >
              Sort: {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onSortOrderToggle}
        aria-label={`Sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}. Click to switch.`}
        title={
          sortOrder === 'asc'
            ? 'Ascending — click for Descending'
            : 'Descending — click for Ascending'
        }
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#7565F5] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] dark:border-slate-700/80 dark:bg-[#0E0E1D]/80 dark:text-[#B8F3D5] dark:hover:bg-white/10"
      >
        {sortOrder === 'asc' ? (
          <>
            <ArrowUpNarrowWide className="h-4 w-4" />
            <span className="hidden sm:inline">Asc</span>
          </>
        ) : (
          <>
            <ArrowDownWideNarrow className="h-4 w-4" />
            <span className="hidden sm:inline">Desc</span>
          </>
        )}
      </button>
    </div>
  );
}
