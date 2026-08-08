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

const JWT_SECRET = 'studyshare_secret_key';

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

// ── FILE UPLOAD ──────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, uuidv4() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── ROUTES ───────────────────────────────────────────

app.get('/', (req, res) => {
  res.send('Study Share Backend is Running!');
});

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.json({ success: false, message: 'Email already registered!' });
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ username, email, password: hashedPassword, role: role || 'student' });
  res.json({ success: true, message: 'Registered successfully!' });
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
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
  const { title, description, category, semester, uploader } = req.body;
  const newResource = await Resource.create({
    title, description, category, semester, uploader,
    file_path: req.file.filename,
    file_type: path.extname(req.file.originalname),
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
  resource.download_count += 1;
  await resource.save();
  const filePath = path.join(__dirname, 'uploads', resource.file_path);
  res.download(filePath);
});

// RATE RESOURCE
app.post('/api/resources/rate/:id', async (req, res) => {
  const { username, score, review } = req.body;
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.json({ success: false, message: 'Resource not found!' });
  const alreadyRated = resource.ratings.find(r => r.username === username);
  if (alreadyRated) return res.json({ success: false, message: 'Already rated!' });
  resource.ratings.push({ username, score: parseInt(score), review, rated_at: new Date() });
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
  await Resource.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Resource deleted!' });
});

// GET ALL USERS (Admin)
app.get('/api/admin/users', async (req, res) => {
  const users = await User.find({}, '-password');
  res.json({ success: true, users });
});

// DELETE USER (Admin)
app.delete('/api/admin/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted!' });
});

// DELETE RESOURCE (Admin)
app.delete('/api/admin/resources/:id', async (req, res) => {
  await Resource.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Resource deleted!' });
});

// APPROVE RESOURCE
app.put('/api/admin/resources/approve/:id', async (req, res) => {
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

// REJECT RESOURCE
app.put('/api/admin/resources/reject/:id', async (req, res) => {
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

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});