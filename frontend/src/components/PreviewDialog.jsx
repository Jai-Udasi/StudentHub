import { useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
} from 'lucide-react';

export default function PreviewDialog({
  isOpen,
  mode,
  editingStudentId,
  values,
  submitting,
  submitError,
  onEditDetails,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        event.preventDefault();
        onEditDetails();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onEditDetails]);

  if (!isOpen) return null;

  const isEditMode = mode === 'edit';
  const title = isEditMode ? 'Preview Student Update' : 'Preview New Student';
  const description = isEditMode
    ? 'Please verify the updated details before saving changes to MongoDB.'
    : 'Please verify the student details below before creating the record.';
  const confirmLabel = isEditMode ? 'Confirm & Update' : 'Confirm & Save';
  const loadingLabel = isEditMode ? 'Updating...' : 'Saving...';

  const fields = [
    { label: 'First Name', value: values.firstName.trim() },
    { label: 'Last Name', value: values.lastName.trim() },
    { label: 'Gender', value: values.gender },
    { label: 'Age', value: `${Number(values.age)} yrs` },
    { label: 'Course', value: values.course.trim().replace(/\s+/g, ' ') },
  ];

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-dialog-heading"
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        <div className="border-b border-slate-200/70 bg-[#F5F3FF]/85 px-6 py-5 dark:border-slate-800 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7565F5] text-white shadow-xs">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="preview-dialog-heading"
                  className="text-lg font-bold text-[#0F172A] dark:text-white"
                >
                  {title}
                </h2>
                {isEditMode && editingStudentId && (
                  <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/25 dark:bg-[#0E0E1D] dark:text-[#B8F3D5]">
                    #{editingStudentId}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {description}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {submitError && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <dl className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-[#F5F3FF]/70 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0E0E1D]/70">
            {fields.map(({ label, value }) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <dt className="font-semibold text-slate-500 dark:text-slate-400">
                  {label}
                </dt>
                <dd className="max-w-[65%] break-words text-right font-bold text-[#0F172A] dark:text-white">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onEditDetails}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-200 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Edit Details
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7565F5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{loadingLabel}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{confirmLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
