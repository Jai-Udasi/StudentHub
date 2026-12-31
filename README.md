# StudentHub — Full-Stack Student Management System

## 1. Project Overview

**StudentHub** is a full-stack Student Management System built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB (Mongoose). It provides a modern, glassmorphic admin dashboard for managing student enrollments with server-generated atomic numeric student IDs, real-time MongoDB statistics, backend-driven search, course filtering, sorting, pagination, bulk deletion, and formula-safe CSV exports.

All data is persisted in MongoDB — no hardcoded student lists, fake database connections, or Docker containers are required.

---

## 2. Features

- **Real-Time Dashboard & Course Breakdown**: Dedicated **Dashboard** view displaying live MongoDB aggregation for Total Students, Total Distinct Courses (case-insensitively deduplicated), Average Student Age, Newly Added Students (last 7 days), and an interactive **Enrollment by Course** horizontal bar breakdown (clicking any course opens the **Students** directory pre-filtered to that course).
- **Full Student CRUD with Preview Confirmation**:
  - Single reusable `StudentForm` modal for both **Add Student** and **Edit Student**, featuring a dynamic **Course** dropdown (existing MongoDB courses + **+ Add New Course** with case-insensitive duplicate-course prevention) and a **Gender** selector (`Male`, `Female`, `Other`).
  - Mandatory **Preview Confirmation Dialog** before every `POST` or `PUT` request, with **Edit Details** returning to the same form with all values preserved.
  - Explicit **Delete Confirmation Modal** showing student full name and ID, with automatic previous-page recovery when deleting the last record on a page.
- **Student Quick-View Details Modal**: Clicking any student's name opens a clean read-only profile modal showing their `#studentId`, gender-coded circular avatar, course, age, **Enrolled Date** (`createdAt`), and **Last Updated** (`updatedAt`) timestamps from MongoDB.
- **Gender-Coded Avatars**: Gender is captured in the form and stored in MongoDB without cluttering the listing table — visually represented on circular avatars as **Light Blue** (`Male`), **Light Pink** (`Female`), and **Rainbow** (`Other`).
- **Atomic Backend Student ID Generation**: Sequential numeric IDs starting at `1001`, generated exclusively by the backend using a dedicated `Counter` collection with atomic `findOneAndUpdate` + `$inc`. Concurrent creations never collide, and deleted IDs are never reused.
- **Duplicate-Name Support**: Multiple students can share the exact same first and last name while remaining uniquely identified by `studentId`.
- **Search, Course Filtering & Sorting**:
  - Partial, case-insensitive First Name search and exact numeric Student ID search using custom middle-aligned glassmorphic dropdowns (`SelectDropdown`).
  - Dynamic Course Filter dropdown populated directly from MongoDB.
  - Backend sorting by `studentId`, `firstName`, `lastName`, or `age` in ascending or descending order.
  - Database-level pagination (`5`, `10`, `20`, `50` rows per page) that resets to Page 1 when filters or searches change.
- **Explicit Bulk Delete Mode**: Checkboxes stay completely hidden during normal browsing (including on hover). Clicking **Bulk Delete** in the toolbar smoothly slides student names to reveal clickable checkboxes alongside untouched circular avatars, shows a selection bar (`Select All`, `Cancel`, `Delete Selected`), confirms via modal, safely reports partially missing IDs (`deletedIds` / `notFoundIds`), and slides names back into alignment upon cancel or completion.
- **Course-Wise CSV Export**: Clicking **Export CSV** opens `ExportCsvDialog` allowing admins to export **All Courses** (`students-export-all.csv`) or any specific course (`students-export-<course>.csv`) via `GET /api/students/export` with CSV formula-injection neutralization.
- **UX & Accessibility**: Electric Violet (`#7565F5`), Soft Lavender (`#F5F3FF`), Midnight (`#17172B`), and Mint (`#B8F3D5`) Glassmorphism theme with Light/Dark toggle persisted in `localStorage`, toast notifications (`success`, `warning`, `error`), skeleton/button loading states, 4 distinct empty/error states, responsive desktop table + mobile student cards, and mobile drawer navigation.
- **API Test Suite**: Complete 13-folder Postman collection with 71 automated assertions and local environment file.

---

## 3. Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Axios, Lucide React |
| **Backend** | Node.js (ESM), Express 5, Mongoose 8, CORS, dotenv |
| **Database** | MongoDB Community Server (local Windows service, no Docker) |
| **API Testing** | Postman Collection v2.1.0 & Newman CLI |

---

## 4. Project Folder Structure

```text
StudentHub/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                   # Mongoose MongoDB connection
│   │   ├── controllers/
│   │   │   └── student.controller.js   # CRUD, stats aggregation, bulk delete, CSV export
│   │   ├── middleware/
│   │   │   ├── asyncHandler.js         # Async route error wrapper
│   │   │   ├── error.middleware.js     # Centralized 400/404/409/413/500 error handling
│   │   │   └── student.validation.js   # Input, ID, bulk & query parameter validation
│   │   ├── models/
│   │   │   ├── counter.model.js        # Atomic $inc counter for studentId generation
│   │   │   └── student.model.js        # Student schema & unique studentId index
│   │   ├── routes/
│   │   │   ├── health.routes.js        # GET /api/health
│   │   │   └── student.routes.js       # /stats, /export, /bulk registered before /:id
│   │   ├── app.js                      # Express app, CORS, JSON limit, DB guard, routes
│   │   └── server.js                   # Entry point (loads dotenv, connects DB, listens)
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BulkDeleteDialog.jsx    # Bulk delete confirmation modal
│   │   │   ├── CourseBreakdown.jsx     # Dashboard-only course enrollment progress bars
│   │   │   ├── CourseFilter.jsx        # Dynamic MongoDB course filter dropdown
│   │   │   ├── DeleteDialog.jsx        # Single student delete confirmation modal
│   │   │   ├── ExportCsvDialog.jsx     # Course-wise / All Courses CSV export dialog
│   │   │   ├── Header.jsx              # Top bar, theme toggle, admin avatar
│   │   │   ├── Pagination.jsx          # Page navigation, counts & page-size selector
│   │   │   ├── PreviewDialog.jsx       # Pre-save / pre-update preview confirmation
│   │   │   ├── SearchBar.jsx           # First Name / Student ID search with clear button
│   │   │   ├── SelectDropdown.jsx      # Reusable accessible glassmorphic dropdown
│   │   │   ├── Sidebar.jsx             # Midnight navigation sidebar & mobile drawer
│   │   │   ├── SortControl.jsx         # Sort field dropdown & Asc/Desc toggle
│   │   │   ├── StatsCards.jsx          # 4 live backend-derived statistics cards
│   │   │   ├── StudentAvatar.jsx       # Gender-coded circular initials avatar
│   │   │   ├── StudentDetailsModal.jsx # Read-only student quick-view profile modal
│   │   │   ├── StudentForm.jsx         # Reusable Add/Edit student modal form
│   │   │   ├── StudentTable.jsx        # Desktop table, mobile cards, slide-in bulk mode & 4 empty states
│   │   │   └── Toast.jsx               # Success, warning & error toast notifications
│   │   ├── services/
│   │   │   └── api.js                  # Axios client & API helpers
│   │   ├── App.jsx                     # Main application state & modal orchestration
│   │   ├── index.css                   # Tailwind CSS v4 & Glassmorphism utilities
│   │   └── main.jsx                    # React entry point
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/
│   ├── StudentHub_API_Collection.json
│   └── StudentHub_Local.postman_environment.json
├── .gitignore
├── package.json
└── README.md
```

---

## 5. Prerequisites

- **Windows 11** (or Windows 10 / macOS / Linux)
- **Node.js** v18+ (LTS recommended) and **npm**
- **MongoDB Community Server** installed locally (or a MongoDB Atlas cluster URI)
- **Postman Desktop** (optional, for running the GUI test collection)

---

## 6. Installation Instructions

From the project root directory (`e:\StudentHub`):

```powershell
npm run install:all
```

Or install each workspace independently:

```powershell
npm --prefix backend install
npm --prefix frontend install
```

---

## 7. Environment Variables

Copy each `.env.example` file to `.env` in its respective folder. **Never commit `.env` files or real credentials to source control** (all `.env` files are excluded via `.gitignore`).

### Backend (`backend/.env.example` → `backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/studenthub
CLIENT_ORIGIN=http://localhost:5173
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port where the Express API listens | `5000` |
| `MONGODB_URI` | MongoDB connection string (local or Atlas placeholder) | `mongodb://127.0.0.1:27017/studenthub` |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |

### Frontend (`frontend/.env.example` → `frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for Axios requests to Express | `http://localhost:5000/api` |

---

## 8. MongoDB Configuration

1. Install **MongoDB Community Server** on Windows 11 with **"Install MongoD as a Service"** enabled (no Docker needed).
2. Verify the Windows service is running:
   ```powershell
   Get-Service -Name MongoDB
   ```
3. Verify connectivity on `127.0.0.1:27017`:
   ```powershell
   mongosh --eval "db.runCommand({ ping: 1 })" --quiet
   ```
   Expected output: `{ ok: 1 }`
4. If using **MongoDB Atlas** instead of a local server, replace `MONGODB_URI` in `backend/.env` with your Atlas connection string (keep real credentials strictly inside local `.env`, never in `README.md` or Git).

---

## 9. Backend Startup Commands

From the project root (`e:\StudentHub`):

```powershell
# Development mode (auto-reloads with nodemon)
npm run dev:backend

# Production mode
npm run start:backend
```

The API starts at `http://localhost:5000` and verifies the MongoDB connection on boot.

---

## 10. Frontend Startup Commands

Open a **second PowerShell terminal** in `e:\StudentHub`:

```powershell
# Development server (Vite HMR)
npm run dev:frontend

# Production build
npm run build:frontend
```

Open **http://localhost:5173** in your browser.

---

## 11. API Endpoint Documentation

Static routes (`/stats`, `/export`, `/bulk`) are registered **before** `/:id` in `backend/src/routes/student.routes.js` so Express never treats `stats`, `export`, or `bulk` as a dynamic student ID.

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Express & MongoDB connection health check | `200`, `503` |
| `GET` | `/api/students/stats` | Aggregated totals, distinct courses, average age, 7-day new count | `200`, `503` |
| `GET` | `/api/students/export` | Export all or filtered students as CSV | `200`, `400`, `503` |
| `DELETE` | `/api/students/bulk` | Bulk delete multiple students by `studentIds` array | `200`, `400`, `404`, `503` |
| `POST` | `/api/students` | Create a new student (server generates `studentId`) | `201`, `400`, `409`, `413` |
| `GET` | `/api/students` | Paginated list with search, course filter, and sorting | `200`, `400`, `503` |
| `GET` | `/api/students/:id` | Retrieve a single student by numeric `studentId` | `200`, `400`, `404` |
| `PUT` | `/api/students/:id` | Update an existing student (`studentId` immutable) | `200`, `400`, `404` |
| `DELETE` | `/api/students/:id` | Permanently delete a single student by `studentId` | `200`, `400`, `404` |

---

## 12. Example Request and Response

### Create Student — `POST /api/students`

**Request Body:**
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "age": 20,
  "course": "B.Tech Computer Science",
  "gender": "Male"
}
```

**Response (`201 Created`):**
```json
{
  "status": "success",
  "message": "Student created successfully",
  "data": {
    "studentId": 1001,
    "firstName": "Aarav",
    "lastName": "Sharma",
    "age": 20,
    "course": "B.Tech Computer Science",
    "gender": "Male",
    "createdAt": "2026-12-30T19:08:30.000Z",
    "updatedAt": "2026-12-30T19:08:30.000Z"
  }
}
```

### Paginated List — `GET /api/students?course=B.Tech%20Computer%20Science&sortBy=age&sortOrder=desc&page=1&limit=10`

**Response (`200 OK`):**
```json
{
  "status": "success",
  "data": [
    {
      "studentId": 1001,
      "firstName": "Aarav",
      "lastName": "Sharma",
      "age": 20,
      "course": "B.Tech Computer Science",
      "gender": "Male",
      "createdAt": "2026-12-30T19:08:30.000Z",
      "updatedAt": "2026-12-30T19:08:30.000Z"
    }
  ],
  "pagination": {
    "totalRecords": 1,
    "totalPages": 1,
    "currentPage": 1,
    "pageSize": 10
  }
}
```

### Bulk Delete — `DELETE /api/students/bulk`

**Request Body:**
```json
{
  "studentIds": [1001, 1002, 9999]
}
```

**Response (`200 OK`):**
```json
{
  "status": "success",
  "message": "2 student(s) deleted (1 ID(s) not found)",
  "data": {
    "deletedCount": 2,
    "requestedIds": [1001, 1002, 9999],
    "deletedIds": [1001, 1002],
    "notFoundIds": [9999]
  }
}
```

---

## 13. Postman Import and Testing Instructions

1. Ensure MongoDB and the backend (`npm run dev:backend`) are running.
2. Open **Postman** → click **Import** and select both files from `postman/`:
   - `postman/StudentHub_API_Collection.json` (**StudentHub API Testing** — 13 folders, 46 requests, 71 assertions)
   - `postman/StudentHub_Local.postman_environment.json` (**StudentHub Local**)
3. Select the **StudentHub Local** environment in the top-right dropdown.
4. Click **`...`** next to **StudentHub API Testing** → **Run collection** → **Run StudentHub API Testing**.
   - Folder 2 automatically saves `studentId` into Postman variables for subsequent `GET`, `PUT`, and `DELETE` folders and runs 5 simultaneous creation requests to verify concurrent ID uniqueness.
5. **Optional CLI Execution (Newman)**:
   ```powershell
   npx newman run postman/StudentHub_API_Collection.json -e postman/StudentHub_Local.postman_environment.json
   ```

---

## 14. Database Schema

### `students` Collection (`backend/src/models/student.model.js`)

| Field | Type | Constraints |
| --- | --- | --- |
| `studentId` | `Number` | Required, **unique index**, server-generated only |
| `firstName` | `String` | Required, trimmed, max 100 chars (indexed) |
| `lastName` | `String` | Required, trimmed, max 100 chars |
| `age` | `Number` | Required, positive integer (`1`–`150`) |
| `course` | `String` | Required, trimmed (whitespace-normalized), max 120 chars (indexed) |
| `gender` | `String` | Enum: `'Male'`, `'Female'`, `'Other'` (default `'Other'`) |
| `createdAt` | `Date` | Automatically managed by Mongoose `timestamps` |
| `updatedAt` | `Date` | Automatically managed by Mongoose `timestamps` |

### `counters` Collection (`backend/src/models/counter.model.js`)

| Field | Type | Description |
| --- | --- | --- |
| `_id` | `String` | Counter key (`"studentId"`) |
| `seq` | `Number` | Current highest allocated sequence (seeded at `1000` so first student is `1001`) |

---

## 15. Student ID Generation Explanation

- Client-supplied `studentId` values are rejected with `400 Bad Request` by validation middleware.
- When creating a student, `getNextStudentId()` ensures `{ _id: "studentId", seq: 1000 }` exists via an idempotent `$setOnInsert` upsert and then executes an atomic `Counter.findOneAndUpdate({ _id: "studentId" }, { $inc: { seq: 1 } }, { new: true, upsert: true })`.
- MongoDB's document-level write lock serializes `$inc` atomically, guaranteeing zero duplicate IDs even under simultaneous concurrent creation requests.
- A unique database index (`{ studentId: 1 }, { unique: true }`) provides an additional database-level safeguard.
- Deleting students never decrements `counters.seq`, so deleted student IDs are never reused.

---

## 16. Search, Sorting and Pagination Explanation

All query operations execute on MongoDB (never by fetching all documents into memory):

- **Search**:
  - `searchType=firstName&search=Aarav`: Case-insensitive partial regex match (special regex characters escaped safely).
  - `searchType=id&search=1005`: Exact numeric match on `studentId` (non-numeric IDs return `400`).
- **Course Filtering**:
  - `course=B.Tech Computer Science`: Case-insensitive exact course match; combines seamlessly with search, sorting, and pagination.
- **Sorting**:
  - Validated `sortBy` (`studentId`, `firstName`, `lastName`, `age`) and `sortOrder` (`asc`, `desc`) with English case-insensitive collation (`{ locale: 'en', strength: 2 }`) and `studentId` tie-breaker.
- **Pagination**:
  - `page` (default `1`) and `limit` (default `10`, max `100`) applied via `.skip((page - 1) * limit).limit(limit)` alongside `Student.countDocuments(filter)`.
  - Changing search, course filter, sort field/order, or page size on the frontend automatically resets `page` to `1`.

---

## 17. CSV Export Instructions

- **From the Dashboard**: Click the **Export CSV** button in the Student Directory toolbar to open the **Export Students CSV** dialog. Choose **All Courses** (`students-export-all.csv`) or any individual course (`students-export-<course>.csv`) and click **Download CSV**.
- **Direct API Call**:
  ```powershell
  # Export all students
  Invoke-WebRequest -UseBasicParsing "http://localhost:5000/api/students/export" -OutFile students-export-all.csv

  # Export a single course
  Invoke-WebRequest -UseBasicParsing "http://localhost:5000/api/students/export?course=B.Tech%20Computer%20Science" -OutFile students-export-b-tech-computer-science.csv
  ```
- **Included Columns**: `studentId,firstName,lastName,age,course,createdAt,updatedAt`.
- **Security**: Values beginning with `=`, `+`, `-`, `@`, tab, or carriage return are automatically prefixed with `'` to protect against spreadsheet CSV formula injection, and cells containing commas, quotes, or newlines follow RFC 4180 quoting.
- **Empty Export Handling**: If zero records match the current filter, the dashboard shows a warning toast instead of downloading an empty file.

---

## 18. Troubleshooting

| Symptom | Cause & Fix |
| --- | --- |
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB service is stopped or not installed. Start it with `Start-Service MongoDB` (in an elevated PowerShell) or verify `MONGODB_URI` in `backend/.env`. |
| Frontend shows `Unable to load students` / `Network Error` | Backend is not running on port `5000` or `VITE_API_BASE_URL` in `frontend/.env` does not match `PORT` in `backend/.env`. Start `npm run dev:backend` and refresh. |
| CORS error in browser console | Verify `CLIENT_ORIGIN` in `backend/.env` matches the exact Vite URL (`http://localhost:5173`). |
| Port `5000` or `5173` already in use | Stop any existing Node process using that port or update `PORT` / `VITE_API_BASE_URL` consistently in both `.env` files. |
| `400 Bad Request` on `POST /api/students` | Ensure `firstName`, `lastName`, and `course` are non-empty strings, `age` is an integer between `1` and `150`, `gender` (if provided) is `Male`, `Female`, or `Other`, and `studentId` is omitted from the request body. |
