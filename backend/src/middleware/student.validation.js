import { AppError } from './error.middleware.js';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
const MAX_NAME_LENGTH = 100;
const MAX_COURSE_LENGTH = 120;
const MAX_AGE = 150;
const MAX_QUERY_LENGTH = 120;
const GENDER_MAP = new Map([
  ['male', 'Male'],
  ['female', 'Female'],
  ['other', 'Other'],
]);
const ALLOWED_SORT_FIELDS = new Set(['studentId', 'firstName', 'lastName', 'age']);
const ALLOWED_SORT_ORDERS = new Set(['asc', 'desc']);
const ALLOWED_SEARCH_TYPES = new Set(['firstName', 'id']);

export function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!POSITIVE_INT_REGEX.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function validateStudentPayload(req, _res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const errors = [];

  if (Object.prototype.hasOwnProperty.call(req.body, 'studentId')) {
    errors.push(
      'studentId is generated automatically by the server and cannot be supplied by the client'
    );
  }

  const { firstName, lastName, age, course, gender } = req.body;

  let cleanFirstName = '';
  if (typeof firstName !== 'string' || firstName.trim().length === 0) {
    errors.push('First name is required and cannot be empty');
  } else if (firstName.trim().length > MAX_NAME_LENGTH) {
    errors.push(`First name must be ${MAX_NAME_LENGTH} characters or fewer`);
  } else {
    cleanFirstName = firstName.trim();
  }

  let cleanLastName = '';
  if (typeof lastName !== 'string' || lastName.trim().length === 0) {
    errors.push('Last name is required and cannot be empty');
  } else if (lastName.trim().length > MAX_NAME_LENGTH) {
    errors.push(`Last name must be ${MAX_NAME_LENGTH} characters or fewer`);
  } else {
    cleanLastName = lastName.trim();
  }

  if (
    typeof age !== 'number' ||
    !Number.isSafeInteger(age) ||
    age <= 0 ||
    age > MAX_AGE
  ) {
    errors.push(`Age must be a positive integer between 1 and ${MAX_AGE}`);
  }

  let cleanCourse = '';
  if (typeof course !== 'string' || course.trim().length === 0) {
    errors.push('Course is required and cannot be empty');
  } else {
    const normalizedCourse = course.trim().replace(/\s+/g, ' ');
    if (normalizedCourse.length > MAX_COURSE_LENGTH) {
      errors.push(`Course must be ${MAX_COURSE_LENGTH} characters or fewer`);
    } else {
      cleanCourse = normalizedCourse;
    }
  }

  let cleanGender;
  if (gender !== undefined && gender !== null && gender !== '') {
    if (typeof gender !== 'string') {
      errors.push('Gender must be Male, Female, or Other');
    } else {
      const mapped = GENDER_MAP.get(gender.trim().toLowerCase());
      if (!mapped) {
        errors.push('Gender must be Male, Female, or Other');
      } else {
        cleanGender = mapped;
      }
    }
  }

  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }

  // Whitelist only allowed student fields to prevent mass assignment
  req.validatedStudent = {
    firstName: cleanFirstName,
    lastName: cleanLastName,
    age,
    course: cleanCourse,
    ...(cleanGender !== undefined ? { gender: cleanGender } : {}),
  };

  return next();
}

export function validateStudentIdParam(req, _res, next) {
  const parsedId = parsePositiveInt(req.params.id);

  if (parsedId === null) {
    return next(
      new AppError('Invalid student ID. Student ID must be a positive integer.', 400)
    );
  }

  req.studentId = parsedId;
  return next();
}

export function validateBulkDeletePayload(req, _res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const rawIds = req.body.studentIds ?? req.body.ids;

  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return next(
      new AppError('studentIds must be a non-empty array of positive integers', 400)
    );
  }

  const validIds = [];
  const invalidIds = [];

  for (const rawId of rawIds) {
    if (typeof rawId !== 'number' || !Number.isSafeInteger(rawId) || rawId <= 0) {
      invalidIds.push(rawId);
    } else {
      validIds.push(rawId);
    }
  }

  if (invalidIds.length > 0) {
    return next(
      new AppError(
        'All studentIds must be positive integers',
        400,
        invalidIds.map((id) => `Invalid student ID: ${String(id)}`)
      )
    );
  }

  req.bulkStudentIds = [...new Set(validIds)];
  return next();
}

export function validateStudentListQuery(req, _res, next) {
  const errors = [];

  const rawSearchType =
    typeof req.query.searchType === 'string' ? req.query.searchType.trim() : '';
  const rawSearch =
    typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const rawCourse =
    typeof req.query.course === 'string' ? req.query.course.trim() : '';
  const rawSortBy =
    typeof req.query.sortBy === 'string' ? req.query.sortBy.trim() : '';
  const rawSortOrder =
    typeof req.query.sortOrder === 'string'
      ? req.query.sortOrder.trim().toLowerCase()
      : typeof req.query.order === 'string'
        ? req.query.order.trim().toLowerCase()
        : '';

  if (rawSearch.length > MAX_QUERY_LENGTH) {
    errors.push(`search query must be ${MAX_QUERY_LENGTH} characters or fewer`);
  }

  if (rawCourse.length > MAX_COURSE_LENGTH) {
    errors.push(`course filter must be ${MAX_COURSE_LENGTH} characters or fewer`);
  }

  let searchType = rawSearchType;
  if (searchType && !ALLOWED_SEARCH_TYPES.has(searchType)) {
    errors.push("searchType must be either 'firstName' or 'id'");
  }

  let parsedSearchId = null;
  if (rawSearch) {
    if (!searchType) {
      searchType = 'firstName';
    }
    if (searchType === 'id') {
      parsedSearchId = parsePositiveInt(rawSearch);
      if (parsedSearchId === null) {
        errors.push(
          "search must be a positive numeric student ID when searchType is 'id'"
        );
      }
    }
  }

  const sortBy = rawSortBy || 'studentId';
  if (!ALLOWED_SORT_FIELDS.has(sortBy)) {
    errors.push(
      `Invalid sortBy parameter '${sortBy}'. Allowed values: firstName, lastName, age, studentId`
    );
  }

  const sortOrder = rawSortOrder || 'asc';
  if (!ALLOWED_SORT_ORDERS.has(sortOrder)) {
    errors.push(
      `Invalid sortOrder parameter '${sortOrder}'. Allowed values: asc, desc`
    );
  }

  let page = 1;
  if (req.query.page !== undefined && req.query.page !== '') {
    const parsedPage = parsePositiveInt(req.query.page);
    if (parsedPage === null) {
      errors.push('page must be a positive integer');
    } else {
      page = parsedPage;
    }
  }

  let limit = 10;
  if (req.query.limit !== undefined && req.query.limit !== '') {
    const parsedLimit = parsePositiveInt(req.query.limit);
    if (parsedLimit === null || parsedLimit > 100) {
      errors.push('limit must be a positive integer between 1 and 100');
    } else {
      limit = parsedLimit;
    }
  }

  if (errors.length > 0) {
    return next(new AppError('Invalid query parameters', 400, errors));
  }

  req.studentQuery = {
    searchType,
    search: rawSearch,
    searchId: parsedSearchId,
    course: rawCourse,
    sortBy,
    sortOrder,
    page,
    limit,
  };

  return next();
}
