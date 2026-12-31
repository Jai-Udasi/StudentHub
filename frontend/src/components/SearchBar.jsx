import { Search, X } from 'lucide-react';
import SelectDropdown from './SelectDropdown';

const SEARCH_TYPE_OPTIONS = [
  { value: 'firstName', label: 'First Name' },
  { value: 'id', label: 'Student ID' },
];

export default function SearchBar({
  searchType,
  searchValue,
  onSearchTypeChange,
  onSearchValueChange,
  onClear,
  validationHint,
}) {
  return (
    <div className="flex-1">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex h-10 flex-1 items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-[#7565F5] focus-within:ring-2 focus-within:ring-[#7565F5]/20 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80 dark:focus-within:border-[#7565F5]">
          <div className="h-full shrink-0 border-r border-slate-200 dark:border-slate-700/80">
            <SelectDropdown
              ariaLabel="Search type"
              value={searchType}
              options={SEARCH_TYPE_OPTIONS}
              onChange={onSearchTypeChange}
              buttonClassName="rounded-l-xl bg-[#F5F3FF] px-3 text-xs font-semibold text-[#17172B] hover:bg-[#ECE8FF] sm:text-sm dark:bg-[#17172B] dark:text-slate-200 dark:hover:bg-white/10"
              menuClassName="min-w-[140px]"
            />
          </div>

          <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />

          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchValueChange(e.target.value)}
            placeholder={
              searchType === 'id'
                ? 'Search exact Student ID (e.g. 1005)...'
                : 'Search by first name (e.g. Aarav)...'
            }
            aria-label="Search students"
            className="h-full w-full bg-transparent px-2.5 text-sm leading-none text-[#0F172A] placeholder:text-slate-400 outline-none dark:text-slate-100"
          />

          {searchValue && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear search"
              title="Clear search"
              className="mr-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#F5F3FF] hover:text-[#0F172A] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {validationHint && (
        <p className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          {validationHint}
        </p>
      )}
    </div>
  );
}
