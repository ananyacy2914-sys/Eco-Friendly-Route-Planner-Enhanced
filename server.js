require('dotenv').config(); // This loads .env file automatically
console.log('Loaded MONGODB_URL:', process.env.MONGODB_URL);

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();

// SAFE MongoDB connection using .env file ONLY!
console.log("Attempting connection to:", process.env.MONGODB_URL);
mongoose.connect(process.env.MONGODB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.error("MongoDB Connect Error:", err));



// User Schema and Model
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model('User', UserSchema);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());
app.use(session({ secret: 'supersecret', resave: false, saveUninitialized: true }));

// ================= IMPORTANT CHANGE: ROUTES BEFORE STATIC ===================

// Always show login/register FIRST when anyone visits '/'
app.get('/', (req, res) => {
  // Always send login or registration page. Change to 'register.html' if you prefer.
  res.sendFile(path.join(__dirname, 'login1.html'));
});

// Only send home page (index.html) if logged in
app.get('/index.html', (req, res) => {
  if (req.session.user) {
    res.sendFile(path.join(__dirname, 'index.html'));
  } else {
    res.redirect('/');
  }
});

// Example: protect other feature pages
app.get('/dashboard.html', (req, res) => {
  if (req.session.user) {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
  } else {
    res.redirect('/');
  }
});

// ==================== API ENDPOINTS =========================================

// Registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).send('All fields required');
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).send('User already exists');
    const hash = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hash });
    res.status(200).send('Registered successfully');
  } catch (error) {
    res.status(500).send('Error registering user');
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).send('Invalid credentials');
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).send('Invalid credentials');
    req.session.user = user;
    res.status(200).json({ name: user.name, email: user.email });
  } catch (error) {
    res.status(500).send('Login error');
  }
});

// Dashboard API check (optional)
app.get('/api/dashboard', (req, res) => {
  if (req.session.user) {
    res.json({ name: req.session.user.name });
  } else {
    res.status(401).send('Not logged in');
  }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// ===================== SERVE STATIC FILES (MUST BE LAST!) ===================
app.use(express.static(__dirname)); // This MUST come after your custom routes!

// ============================================================================

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
