import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Plus,
  User,
  UserPen,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

const ADD_NEW_VALUE = '__ADD_NEW_COURSE__';

const GENDER_OPTIONS = [
  {
    value: 'Male',
    label: 'Male',
    dotClass: 'bg-sky-300 ring-1 ring-sky-400/50',
  },
  {
    value: 'Female',
    label: 'Female',
    dotClass: 'bg-pink-300 ring-1 ring-pink-400/50',
  },
  {
    value: 'Other',
    label: 'Other',
    dotStyle: {
      backgroundImage:
        'linear-gradient(135deg, #FCA5A5 0%, #FDE68A 25%, #86EFAC 50%, #93C5FD 75%, #E9D5FF 100%)',
    },
  },
];

function normalizeCourse(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export default function StudentForm({
  isOpen,
  mode,
  editingStudentId,
  values,
  errors,
  existingCourses = [],
  isAddingNewCourse,
  onCourseModeChange,
  onChange,
  onSubmit,
  onClose,
}) {
  const firstInputRef = useRef(null);
  const newCourseInputRef = useRef(null);
  const courseDropdownRef = useRef(null);

  const [courseMenuOpen, setCourseMenuOpen] = useState(false);

  // Close menu whenever modal opens/closes
  useEffect(() => {
    setCourseMenuOpen(false);
  }, [isOpen]);

  // Focus first field & handle Escape key
  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = setTimeout(() => {
      firstInputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (courseMenuOpen) {
          setCourseMenuOpen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, courseMenuOpen, onClose]);

  // Close course dropdown on outside click
  useEffect(() => {
    if (!courseMenuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        courseDropdownRef.current &&
        !courseDropdownRef.current.contains(event.target)
      ) {
        setCourseMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [courseMenuOpen]);

  if (!isOpen) return null;

  const isEditMode = mode === 'edit';
  const heading = isEditMode ? 'Edit Student' : 'Add Student';
  const subtitle = isEditMode
    ? 'Update the student details below. You will review changes before saving.'
    : 'Enter the new student details. You will preview them before saving to MongoDB.';
  const submitLabel = isEditMode ? 'Save Changes' : 'Add Student';

  const hasExistingCourses = existingCourses.length > 0;
  const trimmedCourse = (values.course || '').trim();
  const normalizedTyped = normalizeCourse(trimmedCourse);

  const matchingExistingCourse = existingCourses.find(
    (c) => normalizeCourse(c) === normalizedTyped
  );
  const isSelectedExisting =
    !isAddingNewCourse && Boolean(matchingExistingCourse);
  const isDuplicateNewCourse =
    isAddingNewCourse && hasExistingCourses && Boolean(matchingExistingCourse);

  const handleSelectCourseOption = (optionValue) => {
    setCourseMenuOpen(false);
    if (optionValue === ADD_NEW_VALUE) {
      onCourseModeChange(true);
      if (matchingExistingCourse) {
        onChange('course', '');
      }
      setTimeout(() => {
        newCourseInputRef.current?.focus();
      }, 20);
      return;
    }

    onCourseModeChange(false);
    onChange('course', optionValue);
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-heading"
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 bg-[#F5F3FF]/85 px-6 py-5 dark:border-slate-800 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7565F5] text-white shadow-xs">
              {isEditMode ? (
                <UserPen className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="student-form-heading"
                  className="text-lg font-bold text-[#0F172A] dark:text-white"
                >
                  {heading}
                </h2>
                {isEditMode && editingStudentId && (
                  <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/25 dark:bg-[#0E0E1D] dark:text-[#B8F3D5]">
                    #{editingStudentId}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-white hover:text-[#0F172A] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} noValidate className="space-y-4 p-6">
          {/* First Name & Last Name */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-firstName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <User className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="student-firstName"
                name="firstName"
                type="text"
                maxLength={100}
                value={values.firstName}
                onChange={(e) => onChange('firstName', e.target.value)}
                placeholder="e.g. Aarav"
                aria-invalid={Boolean(errors.firstName)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.firstName
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.firstName && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-lastName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <User className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Last Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-lastName"
                name="lastName"
                type="text"
                maxLength={100}
                value={values.lastName}
                onChange={(e) => onChange('lastName', e.target.value)}
                placeholder="e.g. Sharma"
                aria-invalid={Boolean(errors.lastName)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.lastName
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.lastName && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          {/* Gender */}
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              <Users className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
              Gender <span className="text-rose-500">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Gender"
              className="grid grid-cols-3 gap-2.5"
            >
              {GENDER_OPTIONS.map(({ value, label, dotClass, dotStyle }) => {
                const isSelected = values.gender === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChange('gender', value)}
                    className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                      isSelected
                        ? 'border-[#7565F5] bg-[#F5F3FF] text-[#7565F5] ring-2 ring-[#7565F5]/20 dark:border-[#7565F5] dark:bg-[#7565F5]/20 dark:text-white'
                        : 'border-slate-200 bg-white text-[#0F172A] hover:border-[#7565F5]/40 hover:bg-[#F5F3FF]/50 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-200 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={dotStyle}
                      className={`h-3 w-3 shrink-0 rounded-full ${dotClass || ''}`}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {errors.gender && (
              <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {errors.gender}
              </p>
            )}
          </div>

          {/* Age & Course */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="student-age"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Age <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-age"
                name="age"
                type="number"
                min="1"
                max="150"
                step="1"
                value={values.age}
                onChange={(e) => onChange('age', e.target.value)}
                placeholder="e.g. 20"
                aria-invalid={Boolean(errors.age)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.age
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.age && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.age}
                </p>
              )}
            </div>

            {/* Course: Existing Courses Dropdown + Add New Course Option */}
            <div className="sm:col-span-2">
              <label
                htmlFor={hasExistingCourses ? 'student-course-select' : 'student-course'}
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Course <span className="text-rose-500">*</span>
              </label>

              {hasExistingCourses && (
                <div ref={courseDropdownRef} className="relative">
                  <button
                    id="student-course-select"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={courseMenuOpen}
                    aria-invalid={Boolean(errors.course) && !isAddingNewCourse}
                    onClick={() => setCourseMenuOpen((prev) => !prev)}
                    className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left text-sm font-medium outline-none transition dark:bg-[#0E0E1D] ${
                      errors.course && !isAddingNewCourse
                        ? 'border-rose-400 ring-2 ring-rose-500/15'
                        : 'border-slate-200 hover:border-[#7565F5]/40 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                    }`}
                  >
                    <span
                      className={`truncate leading-none ${
                        isAddingNewCourse
                          ? 'font-semibold text-[#7565F5] dark:text-[#B8F3D5]'
                          : isSelectedExisting
                            ? 'text-[#0F172A] dark:text-white'
                            : 'text-slate-400'
                      }`}
                    >
                      {isAddingNewCourse
                        ? '+ Add New Course'
                        : isSelectedExisting
                          ? matchingExistingCourse
                          : 'Select a course...'}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        courseMenuOpen ? 'rotate-180 text-[#7565F5] dark:text-[#B8F3D5]' : ''
                      }`}
                    />
                  </button>

                  {courseMenuOpen && (
                    <ul
                      role="listbox"
                      aria-label="Select existing course or add new"
                      className="absolute right-0 bottom-full left-0 z-50 mb-1.5 max-h-56 overflow-y-auto rounded-xl border border-slate-200/95 bg-white/98 p-1.5 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-[#17172B]/98"
                    >
                      {existingCourses.map((courseOption) => {
                        const isSelected =
                          !isAddingNewCourse &&
                          normalizeCourse(courseOption) === normalizedTyped;
                        return (
                          <li
                            key={courseOption}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectCourseOption(courseOption)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                                isSelected
                                  ? 'bg-[#F5F3FF] font-semibold text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#C4BCFF]'
                                  : 'font-medium text-[#0F172A] hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="truncate">{courseOption}</span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#7565F5] dark:text-[#B8F3D5]" />
                              )}
                            </button>
                          </li>
                        );
                      })}

                      <li
                        role="separator"
                        className="my-1 border-t border-slate-200/80 dark:border-slate-700/80"
                      />

                      <li role="option" aria-selected={isAddingNewCourse}>
                        <button
                          type="button"
                          onClick={() => handleSelectCourseOption(ADD_NEW_VALUE)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                            isAddingNewCourse
                              ? 'bg-[#7565F5] text-white'
                              : 'text-[#7565F5] hover:bg-[#F5F3FF] dark:text-[#B8F3D5] dark:hover:bg-white/10'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Plus className="h-4 w-4" />
                            <span>Add New Course</span>
                          </span>
                          {isAddingNewCourse && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              )}

              {(!hasExistingCourses || isAddingNewCourse) && (
                <input
                  ref={newCourseInputRef}
                  id="student-course"
                  name="course"
                  type="text"
                  maxLength={120}
                  value={values.course}
                  onChange={(e) => onChange('course', e.target.value)}
                  placeholder="Enter new course (e.g. M.Tech AI)"
                  aria-invalid={Boolean(errors.course) || isDuplicateNewCourse}
                  className={`${
                    hasExistingCourses ? 'mt-2' : ''
                  } h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                    errors.course || isDuplicateNewCourse
                      ? 'border-rose-400 ring-2 ring-rose-500/15'
                      : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                  }`}
                />
              )}

              {isDuplicateNewCourse ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <span>
                    &ldquo;{matchingExistingCourse}&rdquo; already exists. Please
                    select it from the dropdown instead.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectCourseOption(matchingExistingCourse)}
                    className="cursor-pointer underline decoration-dotted underline-offset-2 text-[#7565F5] hover:text-[#6352E8] dark:text-[#B8F3D5]"
                  >
                    Use existing
                  </button>
                </div>
              ) : (
                errors.course && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {errors.course}
                  </p>
                )
              )}
            </div>
          </div>

          <p className="rounded-xl bg-[#F5F3FF] px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400">
            {isEditMode
              ? `Student ID #${editingStudentId} is managed by the backend and cannot be modified.`
              : 'A unique numeric Student ID will be automatically generated by the backend upon confirmation.'}
          </p>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/70 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-[#F5F3FF] hover:text-[#0F172A] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-300 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#7565F5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8]"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
