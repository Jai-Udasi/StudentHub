import { Search, X } from 'lucide-react';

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
        <div className="relative flex flex-1 items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-[#7565F5] focus-within:ring-2 focus-within:ring-[#7565F5]/20 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80 dark:focus-within:border-[#7565F5]">
          <select
            aria-label="Search type"
            value={searchType}
            onChange={(e) => onSearchTypeChange(e.target.value)}
            className="h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-l-xl border-r border-slate-200 bg-[#F5F3FF] px-3 text-xs font-semibold text-[#17172B] outline-none sm:text-sm dark:border-slate-700/80 dark:bg-[#17172B] dark:text-slate-200"
          >
            <option value="firstName" className="dark:bg-[#17172B]">
              First Name
            </option>
            <option value="id" className="dark:bg-[#17172B]">
              Student ID
            </option>
          </select>

          <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />

          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchValueChange(e.target.value)}
            placeholder={
              searchType === 'id'
                ? 'Search exact Student ID (e.g. 1001)...'
                : 'Search by first name...'
            }
            aria-label="Search students"
            className="h-10 w-full bg-transparent px-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none dark:text-slate-100"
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
