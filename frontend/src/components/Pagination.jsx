import { ChevronLeft, ChevronRight } from 'lucide-react';
import SelectDropdown from './SelectDropdown';

const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 50, label: '50' },
];

export default function Pagination({
  currentPage,
  totalPages,
  totalRecords,
  pageSize,
  loading,
  onPageChange,
  onPageSizeChange,
}) {
  const safeTotalPages = Math.max(totalPages, 1);
  const startRecord =
    totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  const canGoPrev = !loading && currentPage > 1;
  const canGoNext = !loading && currentPage < totalPages;

  return (
    <div className="flex flex-col gap-4 border-t border-slate-200/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/80">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
        <span className="tabular-nums">
          {totalRecords === 0 ? (
            'Showing 0 records'
          ) : (
            <>
              Showing{' '}
              <strong className="font-semibold text-[#0F172A] dark:text-white">
                {startRecord}–{endRecord}
              </strong>{' '}
              of{' '}
              <strong className="font-semibold text-[#0F172A] dark:text-white">
                {totalRecords}
              </strong>{' '}
              {totalRecords === 1 ? 'student' : 'students'}
            </>
          )}
        </span>

        <div className="inline-flex items-center gap-2">
          <span>Rows:</span>
          <div className="h-8">
            <SelectDropdown
              ariaLabel="Rows per page"
              value={pageSize}
              options={PAGE_SIZE_OPTIONS}
              disabled={loading}
              placement="top"
              onChange={(val) => onPageSizeChange(Number(val))}
              buttonClassName="rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#0F172A] hover:border-[#7565F5]/40 hover:bg-[#F5F3FF]/60 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100 dark:hover:bg-white/10"
              menuClassName="min-w-[76px]"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canGoPrev}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F172A] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100 dark:hover:bg-white/10"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="leading-none">Previous</span>
        </button>

        <span className="inline-flex h-8 items-center rounded-xl bg-[#F5F3FF] px-3 text-xs font-bold leading-none tabular-nums text-[#7565F5] sm:text-sm dark:bg-[#7565F5]/20 dark:text-[#C4BCFF]">
          Page {totalRecords === 0 ? 0 : currentPage} of{' '}
          {totalRecords === 0 ? 0 : safeTotalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canGoNext}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F172A] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100 dark:hover:bg-white/10"
        >
          <span className="leading-none">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
