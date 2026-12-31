import { Router } from 'express';
import {
  bulkDeleteStudents,
  createStudent,
  deleteStudent,
  exportStudentsCsv,
  getStudentById,
  getStudents,
  getStudentStats,
  updateStudent,
} from '../controllers/student.controller.js';
import {
  validateBulkDeletePayload,
  validateStudentIdParam,
  validateStudentListQuery,
  validateStudentPayload,
} from '../middleware/student.validation.js';

const router = Router();

// Static routes must be defined before parameterized /:id routes
router.get('/stats', getStudentStats);
router.get('/export', validateStudentListQuery, exportStudentsCsv);
router.delete('/bulk', validateBulkDeletePayload, bulkDeleteStudents);

router.post('/', validateStudentPayload, createStudent);
router.get('/', validateStudentListQuery, getStudents);
router.get('/:id', validateStudentIdParam, getStudentById);
router.put('/:id', validateStudentIdParam, validateStudentPayload, updateStudent);
router.delete('/:id', validateStudentIdParam, deleteStudent);

export default router;
