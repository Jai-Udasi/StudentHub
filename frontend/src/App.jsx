import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Loader2,
  Plus,
  RefreshCw,
  Server,
  Sparkles,
  Trash2,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import CourseBreakdown from './components/CourseBreakdown';
import SearchBar from './components/SearchBar';
import CourseFilter from './components/CourseFilter';
import SortControl from './components/SortControl';
import StudentTable from './components/StudentTable';
import Pagination from './components/Pagination';
import StudentForm from './components/StudentForm';
import PreviewDialog from './components/PreviewDialog';
import DeleteDialog from './components/DeleteDialog';
import BulkDeleteDialog from './components/BulkDeleteDialog';
import ExportCsvDialog from './components/ExportCsvDialog';
import StudentDetailsModal from './components/StudentDetailsModal';
import Toast from './components/Toast';
import {
  API_BASE_URL,
  bulkDeleteStudents,
  createStudent,
  deleteStudent,
  exportStudentsCsv,
  getHealthStatus,
  getStudents,
  getStudentStats,
  updateStudent,
} from './services/api';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

const INITIAL_STATS = {
  totalStudents: 0,
  totalCourses: 0,
  averageAge: 0,
  newlyAddedStudents: 0,
  courses: [],
  courseBreakdown: [],
};

const INITIAL_PAGINATION = {
  totalRecords: 0,
  totalPages: 0,
  currentPage: 1,
  pageSize: 10,
};

const EMPTY_FORM_VALUES = {
  firstName: '',
  lastName: '',
  age: '',
  course: '',
  gender: '',
};

const VALID_GENDERS = new Set(['Male', 'Female', 'Other']);

function normalizeCourse(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function validateStudentForm(values, existingCourses = [], isAddingNewCourse = false) {
  const errors = {};

  const trimmedFirst = values.firstName.trim();
  if (!trimmedFirst) {
    errors.firstName = 'First name is required.';
  } else if (trimmedFirst.length > 100) {
    errors.firstName = 'First name must be 100 characters or fewer.';
  }

  const trimmedLast = values.lastName.trim();
  if (!trimmedLast) {
    errors.lastName = 'Last name is required.';
  } else if (trimmedLast.length > 100) {
    errors.lastName = 'Last name must be 100 characters or fewer.';
  }

  if (!VALID_GENDERS.has(values.gender)) {
    errors.gender = 'Please select a gender.';
  }

  const trimmedAge = String(values.age ?? '').trim();
  if (!trimmedAge) {
    errors.age = 'Age is required.';
  } else if (!POSITIVE_INT_REGEX.test(trimmedAge)) {
    errors.age = 'Age must be a positive whole number.';
  } else {
    const parsedAge = Number(trimmedAge);
    if (!Number.isSafeInteger(parsedAge) || parsedAge <= 0 || parsedAge > 150) {
      errors.age = 'Age must be a whole number between 1 and 150.';
    }
  }

  const trimmedCourse = values.course.trim().replace(/\s+/g, ' ');
  if (!trimmedCourse) {
    errors.course = 'Course is required.';
  } else if (trimmedCourse.length > 120) {
    errors.course = 'Course must be 120 characters or fewer.';
  } else if (isAddingNewCourse && existingCourses.length > 0) {
    const duplicate = existingCourses.find(
      (existing) => normalizeCourse(existing) === normalizeCourse(trimmedCourse)
    );
    if (duplicate) {
      errors.course = `"${duplicate}" already exists. Please select it from the dropdown instead.`;
    }
  }

  return errors;
}

function extractApiError(err, fallback) {
  const responseErrors = err?.response?.data?.errors;
  if (Array.isArray(responseErrors) && responseErrors.length > 0) {
    return responseErrors.join(' ');
  }
  return err?.response?.data?.message || err?.message || fallback;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem('studenthub-theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Backend statistics & course options
  const [stats, setStats] = useState(INITIAL_STATS);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  // Student listing & query state
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState('');

  const [searchType, setSearchType] = useState('firstName');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [sortBy, setSortBy] = useState('studentId');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [refreshTick, setRefreshTick] = useState(0);

  // Bulk selection & bulk delete modal state
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [bulkDeleteError, setBulkDeleteError] = useState('');
  const bulkDeletingRef = useRef(false);

  // CSV export dialog & loading state
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportError, setExportError] = useState('');

  // Unified Add / Edit Student modal & Preview Dialog state
  const [modalStep, setModalStep] = useState('closed'); // 'closed' | 'form' | 'preview'
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM_VALUES);
  const [isAddingNewCourse, setIsAddingNewCourse] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const submittingRef = useRef(false);

  // Single Delete confirmation modal state
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const deletingRef = useRef(false);

  // Quick-View Student Details modal state
  const [viewingStudent, setViewingStudent] = useState(null);

  // Toast notification state
  const [toast, setToast] = useState(null);

  // Health state (used in Settings view)
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState('');

  const showToast = useCallback((type, title, message = '') => {
    setToast({ id: Date.now(), type, title, message });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Lock background scroll while any modal is open
  const isAnyModalOpen =
    modalStep !== 'closed' ||
    deletingStudent !== null ||
    bulkDeleteOpen ||
    exportDialogOpen ||
    viewingStudent !== null;
  useEffect(() => {
    if (!isAnyModalOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isAnyModalOpen]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('studenthub-theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkMode]);

  // Debounce search input & reset page to 1 only when search value actually changes
  useEffect(() => {
    const nextSearch = searchInput.trim();
    if (nextSearch === debouncedSearch) return undefined;

    const timer = setTimeout(() => {
      setDebouncedSearch(nextSearch);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  // Clear selection whenever current page or query changes
  useEffect(() => {
    setSelectedIds([]);
  }, [page, limit, searchType, debouncedSearch, selectedCourse, sortBy, sortOrder]);

  // Validate numeric student ID input before querying backend
  const isInvalidIdSearch =
    searchType === 'id' &&
    searchInput.trim().length > 0 &&
    !POSITIVE_INT_REGEX.test(searchInput.trim());

  const searchValidationHint = isInvalidIdSearch
    ? 'Please enter a valid positive numeric Student ID (e.g. 1001).'
    : '';

  // Fetch dashboard statistics & distinct courses
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const response = await getStudentStats();
      setStats(response.data || INITIAL_STATS);
    } catch (err) {
      setStatsError(
        extractApiError(err, 'Failed to load dashboard statistics.')
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshTick]);

  // Fetch students whenever backend query parameters change
  useEffect(() => {
    if (
      searchType === 'id' &&
      debouncedSearch.length > 0 &&
      !POSITIVE_INT_REGEX.test(debouncedSearch)
    ) {
      return undefined;
    }

    let isCancelled = false;

    async function loadStudents() {
      setStudentsLoading(true);
      setStudentsError('');
      try {
        const response = await getStudents({
          page,
          limit,
          searchType,
          search: debouncedSearch,
          course: selectedCourse,
          sortBy,
          sortOrder,
        });

        if (!isCancelled) {
          const nextPagination = response.pagination || INITIAL_PAGINATION;

          if (nextPagination.totalPages > 0 && page > nextPagination.totalPages) {
            setPage(nextPagination.totalPages);
            return;
          }

          setStudents(response.data || []);
          setPagination(nextPagination);
        }
      } catch (err) {
        if (!isCancelled) {
          const message = extractApiError(
            err,
            'Unable to load students from the backend API.'
          );
          setStudents([]);
          setPagination(INITIAL_PAGINATION);
          setStudentsError(message);
          showToast('error', 'Failed to load students', message);
        }
      } finally {
        if (!isCancelled) {
          setStudentsLoading(false);
        }
      }
    }

    loadStudents();

    return () => {
      isCancelled = true;
    };
  }, [
    page,
    limit,
    searchType,
    debouncedSearch,
    selectedCourse,
    sortBy,
    sortOrder,
    refreshTick,
    showToast,
  ]);

  // Fetch backend health status when visiting Settings
  const fetchHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError('');
    try {
      const data = await getHealthStatus();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(
        extractApiError(err, 'Unable to reach the StudentHub backend API.')
      );
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'settings') {
      fetchHealth();
    }
  }, [activeTab, fetchHealth]);

  // Query filter/sort/pagination handlers
  const handleSearchTypeChange = (nextType) => {
    setSearchType(nextType);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  const handleCourseChange = (nextCourse) => {
    setSelectedCourse(nextCourse);
    setPage(1);
  };

  const handleOpenCourseInDirectory = (course) => {
    setSelectedCourse(course);
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
    setActiveTab('students');
  };

  const handleViewAllStudents = () => {
    setSelectedCourse('');
    setPage(1);
    setActiveTab('students');
  };

  const handleSortByChange = (nextSortBy) => {
    setSortBy(nextSortBy);
    setPage(1);
  };

  const handleSortOrderToggle = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  };

  const handlePageSizeChange = (nextLimit) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const handleClearAllFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSearchType('firstName');
    setSelectedCourse('');
    setPage(1);
  };

  const handleRefreshAll = () => {
    setRefreshTick((prev) => prev + 1);
  };

  // --- Bulk Selection & Bulk Delete ---
  const selectedStudents = useMemo(() => {
    const idSet = new Set(selectedIds);
    return students.filter((student) => idSet.has(student.studentId));
  }, [selectedIds, students]);

  const handleToggleSelectStudent = useCallback((studentId) => {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }, []);

  const handleToggleSelectAllVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const visibleIds = students.map((student) => student.studentId);
      const prevSet = new Set(prev);
      const allSelected =
        visibleIds.length > 0 && visibleIds.every((id) => prevSet.has(id));
      return allSelected ? [] : visibleIds;
    });
  }, [students]);

  const handleToggleBulkMode = useCallback(() => {
    setBulkMode((prev) => {
      if (prev) {
        setSelectedIds([]);
        setBulkDeleteError('');
      }
      return !prev;
    });
  }, []);

  const handleExitBulkMode = useCallback(() => {
    setBulkMode(false);
    setSelectedIds([]);
    setBulkDeleteError('');
  }, []);

  const handleOpenBulkDelete = useCallback(() => {
    if (selectedIds.length === 0) return;
    setBulkDeleteError('');
    setBulkDeleteOpen(true);
  }, [selectedIds.length]);

  const handleCancelBulkDelete = useCallback(() => {
    if (bulkDeletingRef.current) return;
    setBulkDeleteError('');
    setBulkDeleteOpen(false);
  }, []);

  const handleConfirmBulkDelete = useCallback(async () => {
    if (selectedIds.length === 0 || bulkDeletingRef.current) return;

    bulkDeletingRef.current = true;
    setBulkDeleting(true);
    setBulkDeleteError('');

    try {
      const result = await bulkDeleteStudents(selectedIds);
      const {
        deletedCount = 0,
        deletedIds = [],
        notFoundIds = [],
      } = result.data || {};

      setBulkDeleteOpen(false);
      setSelectedIds([]);
      setBulkMode(false);

      if (deletedIds.length >= students.length && page > 1) {
        setPage((prev) => prev - 1);
      }
      setRefreshTick((prev) => prev + 1);

      if (notFoundIds.length > 0) {
        const deletedList = deletedIds.map((id) => `#${id}`).join(', ');
        const missingList = notFoundIds.map((id) => `#${id}`).join(', ');
        showToast(
          'warning',
          'Bulk delete partially completed',
          `Deleted ${deletedCount} (${deletedList}). Not found: ${missingList}.`
        );
      } else {
        showToast(
          'success',
          'Bulk deletion successful',
          `Removed ${deletedCount} ${deletedCount === 1 ? 'student' : 'students'} from MongoDB.`
        );
      }
    } catch (err) {
      const message = extractApiError(
        err,
        'Bulk deletion failed. Please try again.'
      );
      setBulkDeleteError(message);
      showToast('error', 'Bulk deletion failed', message);
    } finally {
      bulkDeletingRef.current = false;
      setBulkDeleting(false);
    }
  }, [page, selectedIds, showToast, students.length]);

  // --- Export CSV Dialog & Download ---
  const handleOpenExportDialog = useCallback(() => {
    setExportError('');
    setExportDialogOpen(true);
  }, []);

  const handleCloseExportDialog = useCallback(() => {
    if (exportingCsv) return;
    setExportError('');
    setExportDialogOpen(false);
  }, [exportingCsv]);

  const handleConfirmExportCsv = useCallback(
    async (courseScope, filename) => {
      if (exportingCsv) return;

      setExportingCsv(true);
      setExportError('');
      try {
        const csvText = await exportStudentsCsv({
          course: courseScope,
          sortBy,
          sortOrder,
        });

        const lines = csvText
          .trim()
          .split(/\r?\n/)
          .filter((line) => line.length > 0);

        if (lines.length <= 1) {
          const scopeLabel = courseScope || 'All Courses';
          setExportDialogOpen(false);
          showToast(
            'warning',
            'No students to export',
            `No student records found for ${scopeLabel}.`
          );
          return;
        }

        const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);

        const exportedCount = lines.length - 1;
        const scopeLabel = courseScope || 'All Courses';
        setExportDialogOpen(false);
        showToast(
          'success',
          'CSV exported',
          `Downloaded ${exportedCount} ${exportedCount === 1 ? 'student' : 'students'} (${scopeLabel}) to ${filename}.`
        );
      } catch (err) {
        const message = extractApiError(
          err,
          'Failed to export CSV from the backend.'
        );
        setExportError(message);
        showToast('error', 'CSV export failed', message);
      } finally {
        setExportingCsv(false);
      }
    },
    [exportingCsv, showToast, sortBy, sortOrder]
  );

  // --- Add / Edit / Preview Flow (Single Reusable StudentForm) ---
  const handleOpenAddModal = useCallback(() => {
    setFormMode('add');
    setEditingStudentId(null);
    setFormValues(EMPTY_FORM_VALUES);
    setIsAddingNewCourse(stats.courses.length === 0);
    setFormErrors({});
    setSubmitError('');
    setModalStep('form');
  }, [stats.courses.length]);

  const handleOpenEditModal = useCallback(
    (student) => {
      const existingMatch = stats.courses.find(
        (c) => normalizeCourse(c) === normalizeCourse(student.course)
      );
      setFormMode('edit');
      setEditingStudentId(student.studentId);
      setFormValues({
        firstName: student.firstName ?? '',
        lastName: student.lastName ?? '',
        age: String(student.age ?? ''),
        course: existingMatch || student.course || '',
        gender: VALID_GENDERS.has(student.gender) ? student.gender : 'Other',
      });
      setIsAddingNewCourse(stats.courses.length === 0 || !existingMatch);
      setFormErrors({});
      setSubmitError('');
      setModalStep('form');
    },
    [stats.courses]
  );

  const handleCloseFormModal = useCallback(() => {
    if (submittingRef.current) return;
    setModalStep('closed');
    setFormErrors({});
    setSubmitError('');
  }, []);

  const handleFormFieldChange = useCallback((field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  // Validate form and open Preview Dialog without sending an API request
  const handleFormSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const validationErrors = validateStudentForm(
        formValues,
        stats.courses,
        isAddingNewCourse
      );
      if (Object.keys(validationErrors).length > 0) {
        setFormErrors(validationErrors);
        showToast(
          'warning',
          'Validation error',
          validationErrors.course && isAddingNewCourse
            ? validationErrors.course
            : 'Please fix the highlighted fields before continuing.'
        );
        return;
      }
      setFormErrors({});
      setSubmitError('');
      setModalStep('preview');
    },
    [formValues, isAddingNewCourse, showToast, stats.courses]
  );

  // Return from Preview Dialog to the SAME StudentForm preserving all values
  const handleReturnToEditDetails = useCallback(() => {
    if (submittingRef.current) return;
    setSubmitError('');
    setModalStep('form');
  }, []);

  // Execute POST or PUT only after Preview Dialog confirmation
  const handleConfirmSave = useCallback(async () => {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    const payload = {
      firstName: formValues.firstName.trim(),
      lastName: formValues.lastName.trim(),
      age: Number(formValues.age),
      course: formValues.course.trim().replace(/\s+/g, ' '),
      gender: formValues.gender,
    };

    try {
      if (formMode === 'edit' && editingStudentId !== null) {
        const result = await updateStudent(editingStudentId, payload);
        const updated = result.data;
        setModalStep('closed');
        setFormValues(EMPTY_FORM_VALUES);
        setEditingStudentId(null);
        setRefreshTick((prev) => prev + 1);
        showToast(
          'success',
          'Student updated',
          `${updated.firstName} ${updated.lastName} (#${updated.studentId}) was updated successfully.`
        );
      } else {
        const result = await createStudent(payload);
        const created = result.data;
        setModalStep('closed');
        setFormValues(EMPTY_FORM_VALUES);
        setRefreshTick((prev) => prev + 1);
        showToast(
          'success',
          'Student created',
          `${created.firstName} ${created.lastName} was added with Student ID #${created.studentId}.`
        );
      }
    } catch (err) {
      const message = extractApiError(
        err,
        formMode === 'edit'
          ? 'Failed to update student record. Please try again.'
          : 'Failed to create student record. Please try again.'
      );
      setSubmitError(message);
      showToast('error', 'Save failed', message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [editingStudentId, formMode, formValues, showToast]);

  // --- Single Delete Flow ---
  const handleOpenDeleteModal = useCallback((student) => {
    setDeleteError('');
    setDeletingStudent(student);
  }, []);

  const handleCancelDelete = useCallback(() => {
    if (deletingRef.current) return;
    setDeleteError('');
    setDeletingStudent(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingStudent || deletingRef.current) return;

    deletingRef.current = true;
    setDeleting(true);
    setDeleteError('');

    const target = deletingStudent;

    try {
      await deleteStudent(target.studentId);
      setDeletingStudent(null);
      setSelectedIds((prev) => prev.filter((id) => id !== target.studentId));

      if (students.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      }
      setRefreshTick((prev) => prev + 1);

      showToast(
        'success',
        'Student deleted',
        `${target.firstName} ${target.lastName} (#${target.studentId}) was permanently removed.`
      );
    } catch (err) {
      const message = extractApiError(
        err,
        'Failed to delete student. Please try again.'
      );
      setDeleteError(message);
      showToast('error', 'Delete failed', message);
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }, [deletingStudent, page, showToast, students.length]);

  const hasActiveFilters = Boolean(debouncedSearch || selectedCourse);
  const isHealthy = health?.status === 'ok';
  const isDbConnected = health?.database?.status === 'connected';

  return (
    <div className="dashboard-bg min-h-screen text-[#0F172A] transition-colors dark:text-slate-100">
      <Toast toast={toast} onDismiss={dismissToast} />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Header
            activeTab={activeTab}
            isDarkMode={isDarkMode}
            onToggleTheme={() => setIsDarkMode((prev) => !prev)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          {activeTab === 'settings' ? (
            <main className="space-y-6">
              <section className="glass-card rounded-2xl p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-slate-800">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                      System Connectivity
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      API Base URL:{' '}
                      <code className="font-mono font-semibold text-[#7565F5] dark:text-[#B8F3D5]">
                        {API_BASE_URL}
                      </code>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {!healthLoading && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          isHealthy
                            ? 'bg-[#B8F3D5]/70 text-[#17172B] dark:bg-[#B8F3D5]/20 dark:text-[#B8F3D5]'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {isHealthy ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        {isHealthy ? 'Connected' : 'Unavailable'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={fetchHealth}
                      disabled={healthLoading}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#7565F5] transition hover:bg-[#F5F3FF] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${healthLoading ? 'animate-spin' : ''}`}
                      />
                      Re-check
                    </button>
                  </div>
                </div>

                {healthError && (
                  <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {healthError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/70 bg-[#F5F3FF]/70 p-4 dark:border-slate-800 dark:bg-[#0E0E1D]/70">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <Server className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                      Express API
                    </div>
                    <p className="text-lg font-bold text-[#0F172A] dark:text-white">
                      {healthLoading
                        ? 'Checking...'
                        : isHealthy
                          ? 'Online'
                          : 'Offline'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {health?.service || 'GET /api/health'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-[#F5F3FF]/70 p-4 dark:border-slate-800 dark:bg-[#0E0E1D]/70">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <Database className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                      MongoDB
                    </div>
                    <p className="text-lg font-bold capitalize text-[#0F172A] dark:text-white">
                      {healthLoading
                        ? 'Checking...'
                        : isDbConnected
                          ? health.database.status
                          : 'Disconnected'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Database: {health?.database?.name || '—'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="glass-card rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#B8F3D5]">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                        Dashboard Appearance
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Currently using{' '}
                        {isDarkMode
                          ? 'Midnight Dark Glassmorphism'
                          : 'Soft Lavender Glassmorphism'}{' '}
                        theme.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDarkMode((prev) => !prev)}
                    className="cursor-pointer rounded-xl bg-[#7565F5] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6352E8]"
                  >
                    Switch to {isDarkMode ? 'Light' : 'Dark'} Mode
                  </button>
                </div>
              </section>
            </main>
          ) : activeTab === 'dashboard' ? (
            <main>
              {statsError && (
                <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  <span>{statsError}</span>
                  <button
                    type="button"
                    onClick={fetchStats}
                    className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Retry
                  </button>
                </div>
              )}

              <StatsCards
                stats={stats}
                loading={statsLoading}
                error={statsError}
              />

              <CourseBreakdown
                courseBreakdown={stats.courseBreakdown}
                totalStudents={stats.totalStudents}
                loading={statsLoading}
                onSelectCourse={handleOpenCourseInDirectory}
                onViewAllStudents={handleViewAllStudents}
              />
            </main>
          ) : (
            <main>
              {/* Student Listing Glass Card */}
              <section
                aria-label="Student directory"
                className="glass-card rounded-2xl"
              >
                {/* Card Header & Query Controls */}
                <div className="border-b border-slate-200/70 p-5 dark:border-slate-800">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                        Student Directory
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Live data fetched from MongoDB via Express API
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleClearAllFilters}
                          className="cursor-pointer rounded-xl border border-[#7565F5]/25 bg-[#F5F3FF] px-3 py-2 text-xs font-semibold text-[#7565F5] transition hover:bg-[#7565F5]/15 dark:border-[#7565F5]/30 dark:bg-[#7565F5]/15 dark:text-[#C4BCFF]"
                        >
                          Reset Filters
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleOpenExportDialog}
                        disabled={exportingCsv}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100 dark:hover:bg-white/10"
                      >
                        {exportingCsv ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7565F5]" />
                        ) : (
                          <Download className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                        )}
                        <span>{exportingCsv ? 'Exporting...' : 'Export CSV'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleRefreshAll}
                        disabled={studentsLoading || statsLoading}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-100 dark:hover:bg-white/10"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5] ${studentsLoading ? 'animate-spin' : ''}`}
                        />
                        Refresh
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#7565F5] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6352E8] sm:text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Student</span>
                      </button>
                    </div>
                  </div>

                  {/* Search + Course Filter + Sorting */}
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                    <SearchBar
                      searchType={searchType}
                      searchValue={searchInput}
                      onSearchTypeChange={handleSearchTypeChange}
                      onSearchValueChange={setSearchInput}
                      onClear={handleClearSearch}
                      validationHint={searchValidationHint}
                    />

                    <div className="flex flex-wrap items-center gap-2.5">
                      <CourseFilter
                        courses={stats.courses}
                        selectedCourse={selectedCourse}
                        onChange={handleCourseChange}
                      />

                      <SortControl
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSortByChange={handleSortByChange}
                        onSortOrderToggle={handleSortOrderToggle}
                      />

                      <button
                        type="button"
                        onClick={handleToggleBulkMode}
                        aria-pressed={bulkMode}
                        className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition ${
                          bulkMode
                            ? 'border-rose-500 bg-rose-600 text-white shadow-xs hover:bg-rose-700'
                            : 'border-rose-200 bg-rose-50/80 text-rose-600 hover:border-rose-300 hover:bg-rose-100/80 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20'
                        }`}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="leading-none">
                          {bulkMode ? 'Cancel Bulk' : 'Bulk Delete'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Contextual Bulk Selection Bar (shown only in Bulk Delete mode) */}
                  {bulkMode && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#7565F5]/25 bg-[#F5F3FF] px-4 py-2.5 dark:border-[#7565F5]/30 dark:bg-[#7565F5]/15">
                      <div className="flex items-center gap-2.5 text-xs font-bold text-[#0F172A] sm:text-sm dark:text-white">
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#7565F5] px-2 text-xs font-bold text-white">
                          {selectedIds.length}
                        </span>
                        <span>
                          {selectedIds.length === 0
                            ? 'Select students to delete'
                            : selectedIds.length === 1
                              ? 'student selected'
                              : 'students selected'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleToggleSelectAllVisible}
                          disabled={students.length === 0}
                          className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-[#7565F5] transition hover:bg-white disabled:opacity-50 dark:text-[#C4BCFF] dark:hover:bg-white/10"
                        >
                          {students.length > 0 &&
                          selectedIds.length === students.length
                            ? 'Deselect All'
                            : `Select All (${students.length})`}
                        </button>
                        <button
                          type="button"
                          onClick={handleExitBulkMode}
                          className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-white/10"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenBulkDelete}
                          disabled={selectedIds.length === 0}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Selected ({selectedIds.length})</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Student Table / Mobile Cards */}
                <StudentTable
                  students={students}
                  loading={studentsLoading}
                  error={studentsError}
                  activeSearch={debouncedSearch}
                  selectedCourse={selectedCourse}
                  bulkMode={bulkMode}
                  selectedIds={selectedIds}
                  onToggleSelect={handleToggleSelectStudent}
                  onRetry={handleRefreshAll}
                  onClearFilters={handleClearAllFilters}
                  onClearCourse={() => handleCourseChange('')}
                  onAddStudent={handleOpenAddModal}
                  onViewStudent={setViewingStudent}
                  onEditStudent={handleOpenEditModal}
                  onDeleteStudent={handleOpenDeleteModal}
                />

                {/* Pagination */}
                {!studentsError && (
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    totalRecords={pagination.totalRecords}
                    pageSize={limit}
                    loading={studentsLoading}
                    onPageChange={setPage}
                    onPageSizeChange={handlePageSizeChange}
                  />
                )}
              </section>
            </main>
          )}
        </div>
      </div>

      {/* Reusable StudentForm Modal (used for both Add & Edit) */}
      <StudentForm
        isOpen={modalStep === 'form'}
        mode={formMode}
        editingStudentId={editingStudentId}
        values={formValues}
        errors={formErrors}
        existingCourses={stats.courses}
        isAddingNewCourse={isAddingNewCourse}
        onCourseModeChange={setIsAddingNewCourse}
        onChange={handleFormFieldChange}
        onSubmit={handleFormSubmit}
        onClose={handleCloseFormModal}
      />

      {/* Preview Confirmation Dialog (shown before every POST and PUT) */}
      <PreviewDialog
        isOpen={modalStep === 'preview'}
        mode={formMode}
        editingStudentId={editingStudentId}
        values={formValues}
        submitting={submitting}
        submitError={submitError}
        onEditDetails={handleReturnToEditDetails}
        onConfirm={handleConfirmSave}
      />

      {/* Single Delete Confirmation Dialog */}
      <DeleteDialog
        isOpen={deletingStudent !== null}
        student={deletingStudent}
        deleting={deleting}
        deleteError={deleteError}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      {/* Bulk Delete Confirmation Dialog */}
      <BulkDeleteDialog
        isOpen={bulkDeleteOpen}
        selectedStudents={selectedStudents}
        deleting={bulkDeleting}
        deleteError={bulkDeleteError}
        onCancel={handleCancelBulkDelete}
        onConfirm={handleConfirmBulkDelete}
      />

      {/* Export CSV Course Scope Dialog */}
      <ExportCsvDialog
        isOpen={exportDialogOpen}
        courses={stats.courses}
        defaultCourse={selectedCourse}
        totalStudents={stats.totalStudents}
        exporting={exportingCsv}
        exportError={exportError}
        onCancel={handleCloseExportDialog}
        onConfirm={handleConfirmExportCsv}
      />

      {/* Read-Only Student Quick-View Details Modal */}
      <StudentDetailsModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEditModal}
      />
    </div>
  );
}
