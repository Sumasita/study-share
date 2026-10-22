require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const [email, password] = process.argv.slice(2);

if (!email || !password) {
  console.log("Usage: node createAdmin.js <email> '<password>'");
  process.exit(1);
}

const User = mongoose.model('User', new mongoose.Schema({
  username: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'student' },
  created_at: { type: Date, default: Date.now }
}));

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const hash = await bcrypt.hash(password, 10);
    await User.updateOne(
      { email },
      { $set: { password: hash, role: 'admin' }, $setOnInsert: { username: 'Admin' } },
      { upsert: true }
    );
    console.log(`Admin account is ready: ${email}`);
  } catch (err) {
    console.log('Error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();