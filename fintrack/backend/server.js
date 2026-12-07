require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- Database models (the shape of our data) ----------
const User = mongoose.model('User', new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  budget: { type: Number, default: 0 },
}));

const Transaction = mongoose.model('Transaction', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  amount: Number,
  type: { type: String, enum: ['income', 'expense'] },
  category: String,
  date: { type: Date, default: Date.now },
}));

// ---------- Login helpers ----------
const makeToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Runs before protected routes: checks the user is logged in
const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
};

// ---------- Auth routes ----------
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: 'Fill every field. Password needs 6+ characters.' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ error: 'That email is already registered' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.json({ token: makeToken(user), name: user.name });
});

app.post('/api/auth/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(400).json({ error: 'Wrong email or password' });
  res.json({ token: makeToken(user), name: user.name });
});

// ---------- Transaction routes ----------
const pick = (b) => ({ title: b.title, amount: Number(b.amount), type: b.type, category: b.category, date: b.date });
const valid = (t) => t.title && t.amount > 0 && ['income', 'expense'].includes(t.type);

app.get('/api/transactions', auth, async (req, res) => {
  const query = { user: req.userId };
  if (req.query.month) { // e.g. "2026-12"
    const start = new Date(req.query.month + '-01');
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    query.date = { $gte: start, $lt: end };
  }
  res.json(await Transaction.find(query).sort({ date: -1 }));
});

app.post('/api/transactions', auth, async (req, res) => {
  const t = pick(req.body);
  if (!valid(t)) return res.status(400).json({ error: 'Enter a title and an amount above 0' });
  res.json(await Transaction.create({ ...t, user: req.userId }));
});

app.put('/api/transactions/:id', auth, async (req, res) => {
  const t = pick(req.body);
  if (!valid(t)) return res.status(400).json({ error: 'Enter a title and an amount above 0' });
  res.json(await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, t, { new: true }));
});

app.delete('/api/transactions/:id', auth, async (req, res) => {
  await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  res.json({ ok: true });
});

// ---------- Budget routes ----------
app.get('/api/budget', auth, async (req, res) => {
  res.json({ budget: (await User.findById(req.userId)).budget });
});
app.put('/api/budget', auth, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.userId, { budget: Number(req.body.budget) || 0 }, { new: true });
  res.json({ budget: user.budget });
});

// Catches any unexpected error so the server doesn't crash
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server error' }); });

const PORT = process.env.PORT || 5000;
app.get('/', (req, res) => res.send('FinTrack API is running'));
app.listen(PORT, '0.0.0.0', () => console.log('Server listening on port ' + PORT));

console.log('MONGO_URI is set:', Boolean(process.env.MONGO_URI));
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch((e) => console.error('Could not connect to MongoDB:', e.message));