const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected!'))
  .catch(err => console.log('MongoDB Error:', err));

// JWT secret now comes from the .env file (never hardcode secrets in code)
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is missing in your .env file. Add it and restart.');
  process.exit(1);
}

// ── SCHEMAS ──────────────────────────────────────────
const userSchema = new mongoose.Schema({
  username: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'student' },
  created_at: { type: Date, default: Date.now }
});

const resourceSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  semester: String,
  uploader: String,
  file_path: String,
  file_type: String,
  upload_date: { type: Date, default: Date.now },
  download_count: { type: Number, default: 0 },
  ratings: [{ username: String, score: Number, review: String, rated_at: Date }],
  status: { type: String, default: 'pending' },
  rejection_reason: String
});

const notificationSchema = new mongoose.Schema({
  username: String,
  message: String,
  type: String,
  date: { type: Date, default: Date.now },
  read: { type: Boolean, default: false }
});

const bookmarkSchema = new mongoose.Schema({
  username: String,
  resourceId: String
});

const User = mongoose.model('User', userSchema);
const Resource = mongoose.model('Resource', resourceSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

// ── HELPERS ──────────────────────────────────────────
const addNotification = async (username, message, type) => {
  await Notification.create({ username, message, type });
};

// Remove an uploaded file from disk (ignore errors if it is already gone)
const removeFile = (filename) => {
  if (!filename) return;
  const filePath = path.join(__dirname, 'uploads', path.basename(filename));
  fs.unlink(filePath, () => {});
};

// Delete a resource + its file + its bookmarks
const deleteResourceCompletely = async (id) => {
  const resource = await Resource.findByIdAndDelete(id);
  if (resource) {
    removeFile(resource.file_path);
    await Bookmark.deleteMany({ resourceId: String(resource._id) });
  }
};

// ── AUTH MIDDLEWARE ──────────────────────────────────
// Checks the token sent by the frontend in the "Authorization: Bearer <token>" header
const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Please login first!' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired. Please login again!' });
  }
};

// Allows only admins. Role is checked from the database (not only from the token)
const adminOnly = async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied! Admins only.' });
  }
  next();
};

// ── FILE UPLOAD ──────────────────────────────────────
const ALLOWED_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx',
  '.xls', '.xlsx', '.txt', '.jpg', '.jpeg', '.png'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, uuidv4() + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) cb(null, true);
    else cb(new Error('File type not allowed! Allowed: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, JPG, PNG'));
  }
});
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── ROUTES ───────────────────────────────────────────

app.get('/', (req, res) => {
  res.send('Study Share Backend is Running!');
});

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string'
      || !username.trim() || !email.trim() || !password) {
    return res.json({ success: false, message: 'All fields are required!' });
  }
  if (password.length < 6) {
    return res.json({ success: false, message: 'Password must be at least 6 characters!' });
  }
  const exists = await User.findOne({ email });
  if (exists) return res.json({ success: false, message: 'Email already registered!' });
  const hashedPassword = await bcrypt.hash(password, 10);
  // Role is ALWAYS student here. Admins are created only with createAdmin.js
  await User.create({ username: username.trim(), email, password: hashedPassword, role: 'student' });
  res.json({ success: true, message: 'Registered successfully!' });
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.json({ success: false, message: 'Invalid email or password!' });
  }
  const user = await User.findOne({ email });
  if (!user) return res.json({ success: false, message: 'Invalid email or password!' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.json({ success: false, message: 'Invalid email or password!' });
  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.json({ success: true, token, username: user.username, role: user.role });
});

// UPLOAD RESOURCE
app.post('/api/resources/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.json({ success: false, message: 'Please select a file to upload!' });
  }
  const { title, description, category, semester, uploader } = req.body;
  if (!title || !title.trim()) {
    removeFile(req.file.filename);
    return res.json({ success: false, message: 'Title is required!' });
  }
  const newResource = await Resource.create({
    title, description, category, semester, uploader,
    file_path: req.file.filename,
    file_type: path.extname(req.file.originalname).toLowerCase(),
    status: 'pending'
  });
  await addNotification(uploader, `Your resource "${title}" was uploaded successfully!`, 'upload');
  res.json({ success: true, message: 'Resource uploaded!', id: newResource._id });
});

// GET ALL RESOURCES
app.get('/api/resources', async (req, res) => {
  const resources = await Resource.find();
  res.json({ success: true, resources });
});

// DOWNLOAD RESOURCE
app.get('/api/resources/download/:id', async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.json({ success: false, message: 'Resource not found!' });
  const filePath = path.join(__dirname, 'uploads', path.basename(resource.file_path));
  if (!fs.existsSync(filePath)) {
    return res.json({ success: false, message: 'File is missing on the server!' });
  }
  resource.download_count += 1;
  await resource.save();
  res.download(filePath);
});

// RATE RESOURCE
app.post('/api/resources/rate/:id', async (req, res) => {
  const { username, score, review } = req.body;
  const value = parseInt(score, 10);
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return res.json({ success: false, message: 'Rating must be between 1 and 5!' });
  }
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.json({ success: false, message: 'Resource not found!' });
  const alreadyRated = resource.ratings.find(r => r.username === username);
  if (alreadyRated) return res.json({ success: false, message: 'Already rated!' });
  resource.ratings.push({ username, score: value, review, rated_at: new Date() });
  await resource.save();
  res.json({ success: true, message: 'Rating submitted!' });
});

// EDIT RESOURCE
app.put('/api/resources/edit/:id', async (req, res) => {
  const { title, description, category } = req.body;
  await Resource.findByIdAndUpdate(req.params.id, { title, description, category });
  res.json({ success: true, message: 'Resource updated!' });
});

// DELETE OWN RESOURCE
app.delete('/api/resources/:id', async (req, res) => {
  await deleteResourceCompletely(req.params.id);
  res.json({ success: true, message: 'Resource deleted!' });
});

// GET ALL USERS (Admin only)
app.get('/api/admin/users', authMiddleware, adminOnly, async (req, res) => {
  const users = await User.find({}, '-password');
  res.json({ success: true, users });
});

// DELETE USER (Admin only)
app.delete('/api/admin/users/:id', authMiddleware, adminOnly, async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.json({ success: false, message: 'User not found!' });
  if (target.role === 'admin') {
    return res.json({ success: false, message: 'Admin accounts cannot be deleted!' });
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted!' });
});

// DELETE RESOURCE (Admin only)
app.delete('/api/admin/resources/:id', authMiddleware, adminOnly, async (req, res) => {
  await deleteResourceCompletely(req.params.id);
  res.json({ success: true, message: 'Resource deleted!' });
});

// APPROVE RESOURCE (Admin only)
app.put('/api/admin/resources/approve/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );
    if (!resource) return res.json({ success: false, message: 'Resource not found!' });
    await addNotification(resource.uploader, `Your resource "${resource.title}" has been approved!`, 'approval');
    res.json({ success: true, message: 'Resource approved!' });
  } catch (err) {
    res.json({ success: false, message: 'Error: ' + err.message });
  }
});

// REJECT RESOURCE (Admin only)
app.put('/api/admin/resources/reject/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { reason } = req.body;
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejection_reason: reason },
      { new: true }
    );
    if (!resource) return res.json({ success: false, message: 'Resource not found!' });
    await addNotification(resource.uploader, `Your resource "${resource.title}" was rejected. Reason: ${reason}`, 'rejection');
    res.json({ success: true, message: 'Resource rejected!' });
  } catch (err) {
    res.json({ success: false, message: 'Error: ' + err.message });
  }
});

// GET NOTIFICATIONS
app.get('/api/notifications/:username', async (req, res) => {
  const notifications = await Notification.find({ username: req.params.username }).sort({ date: -1 });
  res.json({ success: true, notifications });
});

// MARK ALL READ
app.put('/api/notifications/read/:username', async (req, res) => {
  await Notification.updateMany({ username: req.params.username }, { read: true });
  res.json({ success: true });
});

// ADD BOOKMARK
app.post('/api/bookmarks/:username/:resourceId', async (req, res) => {
  const { username, resourceId } = req.params;
  const exists = await Bookmark.findOne({ username, resourceId });
  if (exists) return res.json({ success: false, message: 'Already bookmarked!' });
  await Bookmark.create({ username, resourceId });
  res.json({ success: true, message: 'Bookmarked!' });
});

// GET BOOKMARKS
app.get('/api/bookmarks/:username', async (req, res) => {
  const bookmarks = await Bookmark.find({ username: req.params.username });
  const resourceIds = bookmarks.map(b => b.resourceId);
  const resources = await Resource.find({ _id: { $in: resourceIds } });
  res.json({ success: true, bookmarks, resources });
});

// REMOVE BOOKMARK
app.delete('/api/bookmarks/:username/:resourceId', async (req, res) => {
  const { username, resourceId } = req.params;
  await Bookmark.findOneAndDelete({ username, resourceId });
  res.json({ success: true, message: 'Bookmark removed!' });
});

// ── ERROR HANDLER (must stay after all routes) ───────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  const isUploadError =
    err instanceof multer.MulterError || (err.message || '').startsWith('File type not allowed');
  if (isUploadError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large! Maximum size is 20 MB.' : err.message;
    return res.json({ success: false, message });
  }
  res.status(500).json({ success: false, message: 'Something went wrong on the server!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});