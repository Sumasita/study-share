// Shared lists used by the Upload and Edit pages
export const DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Information Technology',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Business Administration',
  'Mathematics',
  'Physics',
  'Chemistry',
  'English'
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Semester ${n}`);

// Must match the list allowed by the server (backend/server.js)
export const ALLOWED_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx',
  '.xls', '.xlsx', '.txt', '.jpg', '.jpeg', '.png'
];

export const MAX_FILE_MB = 20;