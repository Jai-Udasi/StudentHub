import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
} from 'lucide-react';
import SelectDropdown from './SelectDropdown';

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
      <div className="h-10">
        <SelectDropdown
          ariaLabel="Sort students by"
          value={sortBy}
          options={SORT_OPTIONS}
          onChange={onSortByChange}
          prefix="Sort: "
          icon={ArrowUpDown}
          buttonClassName="rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F172A] hover:border-[#7565F5]/40 hover:bg-[#F5F3FF]/60 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80 dark:text-slate-100 dark:hover:bg-white/10"
          menuClassName="min-w-[165px]"
        />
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
            <span className="hidden leading-none sm:inline">Asc</span>
          </>
        ) : (
          <>
            <ArrowDownWideNarrow className="h-4 w-4" />
            <span className="hidden leading-none sm:inline">Desc</span>
          </>
        )}
      </button>
    </div>
  );
}
