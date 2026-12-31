import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export async function getHealthStatus() {
  const response = await api.get('/health');
  return response.data;
}

export async function getStudentStats() {
  const response = await api.get('/students/stats');
  return response.data;
}

export async function getStudents({
  page = 1,
  limit = 10,
  searchType = 'firstName',
  search = '',
  course = '',
  sortBy = 'studentId',
  sortOrder = 'asc',
} = {}) {
  const params = {
    page,
    limit,
    sortBy,
    sortOrder,
  };

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.searchType = searchType;
    params.search = trimmedSearch;
  }

  if (course) {
    params.course = course;
  }

  const response = await api.get('/students', { params });
  return response.data;
}

export async function createStudent({
  firstName,
  lastName,
  age,
  course,
  gender,
}) {
  const response = await api.post('/students', {
    firstName,
    lastName,
    age,
    course,
    gender,
  });
  return response.data;
}

export async function updateStudent(
  studentId,
  { firstName, lastName, age, course, gender }
) {
  const response = await api.put(`/students/${studentId}`, {
    firstName,
    lastName,
    age,
    course,
    gender,
  });
  return response.data;
}

export async function deleteStudent(studentId) {
  const response = await api.delete(`/students/${studentId}`);
  return response.data;
}

export async function bulkDeleteStudents(studentIds) {
  const response = await api.delete('/students/bulk', {
    data: { studentIds },
  });
  return response.data;
}

export async function exportStudentsCsv({
  searchType = 'firstName',
  search = '',
  course = '',
  sortBy = 'studentId',
  sortOrder = 'asc',
} = {}) {
  const params = {
    sortBy,
    sortOrder,
  };

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.searchType = searchType;
    params.search = trimmedSearch;
  }

  if (course) {
    params.course = course;
  }

  const response = await api.get('/students/export', {
    params,
    responseType: 'text',
  });
  return response.data;
}

export { API_BASE_URL };
export default api;
