import Student from '../models/student.model.js';
import { getNextStudentId } from '../models/counter.model.js';
import { AppError } from '../middleware/error.middleware.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildStudentFilter({ searchType, search, searchId, course }) {
  const filter = {};

  if (course) {
    filter.course = new RegExp(`^${escapeRegex(course)}$`, 'i');
  }

  if (search) {
    if (searchType === 'id') {
      filter.studentId = searchId;
    } else {
      filter.firstName = new RegExp(escapeRegex(search), 'i');
    }
  }

  return filter;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  let str = String(value);
  // Protect against CSV formula injection in spreadsheet applications
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const getStudentStats = asyncHandler(async (_req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [[summary], rawCourseCounts] = await Promise.all([
    Student.aggregate([
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          averageAge: { $avg: '$age' },
          courses: { $addToSet: '$course' },
          newlyAddedStudents: {
            $sum: {
              $cond: [{ $gte: ['$createdAt', sevenDaysAgo] }, 1, 0],
            },
          },
        },
      },
    ]),
    Student.aggregate([
      {
        $group: {
          _id: { $toLower: { $trim: { input: '$course' } } },
          course: { $first: '$course' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Deduplicate courses case-insensitively and normalize whitespace
  const uniqueCourseMap = new Map();
  for (const entry of rawCourseCounts) {
    const normalized = String(entry.course || '').trim().replace(/\s+/g, ' ');
    const key = normalized.toLowerCase();
    if (!normalized) continue;
    if (uniqueCourseMap.has(key)) {
      uniqueCourseMap.get(key).count += entry.count;
    } else {
      uniqueCourseMap.set(key, { course: normalized, count: entry.count });
    }
  }

  const courseBreakdown = [...uniqueCourseMap.values()].sort(
    (a, b) =>
      b.count - a.count ||
      a.course.localeCompare(b.course, 'en', { sensitivity: 'base' })
  );

  const sortedCourses = courseBreakdown
    .map((item) => item.course)
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

  res.status(200).json({
    status: 'success',
    data: {
      totalStudents: summary?.totalStudents ?? 0,
      totalCourses: sortedCourses.length,
      averageAge:
        summary?.averageAge !== undefined && summary?.averageAge !== null
          ? Number(summary.averageAge.toFixed(1))
          : 0,
      newlyAddedStudents: summary?.newlyAddedStudents ?? 0,
      courses: sortedCourses,
      courseBreakdown,
    },
  });
});

export const createStudent = asyncHandler(async (req, res) => {
  const studentId = await getNextStudentId();
  const { firstName, lastName, age, course, gender } = req.validatedStudent;

  const student = await Student.create({
    studentId,
    firstName,
    lastName,
    age,
    course,
    gender: gender || 'Other',
  });

  res.status(201).json({
    status: 'success',
    message: 'Student created successfully',
    data: student,
  });
});

export const getStudents = asyncHandler(async (req, res) => {
  const { searchType, search, searchId, course, sortBy, sortOrder, page, limit } =
    req.studentQuery;

  const filter = buildStudentFilter({ searchType, search, searchId, course });
  const sortDirection = sortOrder === 'desc' ? -1 : 1;
  const sortOptions = { [sortBy]: sortDirection, studentId: sortDirection };
  const skip = (page - 1) * limit;

  const [students, totalRecords] = await Promise.all([
    Student.find(filter)
      .collation({ locale: 'en', strength: 2 })
      .sort(sortOptions)
      .skip(skip)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  const totalPages = totalRecords === 0 ? 0 : Math.ceil(totalRecords / limit);

  res.status(200).json({
    status: 'success',
    data: students,
    pagination: {
      totalRecords,
      totalPages,
      currentPage: page,
      pageSize: limit,
    },
  });
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ studentId: req.studentId });

  if (!student) {
    throw new AppError(`Student with ID ${req.studentId} not found`, 404);
  }

  res.status(200).json({
    status: 'success',
    data: student,
  });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const { firstName, lastName, age, course, gender } = req.validatedStudent;
  const updateFields = {
    firstName,
    lastName,
    age,
    course,
    ...(gender !== undefined ? { gender } : {}),
  };

  const student = await Student.findOneAndUpdate(
    { studentId: req.studentId },
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!student) {
    throw new AppError(`Student with ID ${req.studentId} not found`, 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Student updated successfully',
    data: student,
  });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const deletedStudent = await Student.findOneAndDelete({
    studentId: req.studentId,
  });

  if (!deletedStudent) {
    throw new AppError(`Student with ID ${req.studentId} not found`, 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Student deleted successfully',
    data: deletedStudent,
  });
});

export const bulkDeleteStudents = asyncHandler(async (req, res) => {
  const studentIds = req.bulkStudentIds;

  const existingDocs = await Student.find({
    studentId: { $in: studentIds },
  })
    .select('studentId')
    .lean();

  const existingSet = new Set(existingDocs.map((doc) => doc.studentId));
  const deletedIds = studentIds.filter((id) => existingSet.has(id));
  const notFoundIds = studentIds.filter((id) => !existingSet.has(id));

  if (deletedIds.length === 0) {
    throw new AppError(
      'No students found matching the provided student IDs',
      404
    );
  }

  const result = await Student.deleteMany({
    studentId: { $in: deletedIds },
  });

  const message =
    notFoundIds.length > 0
      ? `${result.deletedCount} student(s) deleted (${notFoundIds.length} ID(s) not found)`
      : `${result.deletedCount} student(s) deleted successfully`;

  res.status(200).json({
    status: 'success',
    message,
    data: {
      deletedCount: result.deletedCount,
      requestedIds: studentIds,
      deletedIds,
      notFoundIds,
    },
  });
});

export const exportStudentsCsv = asyncHandler(async (req, res) => {
  const { searchType, search, searchId, course, sortBy, sortOrder } =
    req.studentQuery;

  const filter = buildStudentFilter({ searchType, search, searchId, course });
  const sortDirection = sortOrder === 'desc' ? -1 : 1;
  const sortOptions = { [sortBy]: sortDirection, studentId: sortDirection };

  const students = await Student.find(filter)
    .collation({ locale: 'en', strength: 2 })
    .sort(sortOptions)
    .lean();

  const headers = [
    'studentId',
    'firstName',
    'lastName',
    'age',
    'course',
    'createdAt',
    'updatedAt',
  ];

  const rows = students.map((student) =>
    [
      student.studentId,
      student.firstName,
      student.lastName,
      student.age,
      student.course,
      student.createdAt ? new Date(student.createdAt).toISOString() : '',
      student.updatedAt ? new Date(student.updatedAt).toISOString() : '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\r\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="export-students.csv"'
  );
  res.status(200).send(csvContent);
});
