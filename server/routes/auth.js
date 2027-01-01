// routes/auth.js  -  Member 2
// POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { requireAuth, signToken } = require("../middleware/auth");
const { HttpError } = require("../utils/http-error");
const { EMAIL_PATTERN, text } = require("../utils/validate");

const router = express.Router();

// Prepared once, used many times. The ? are filled in safely by SQLite (no SQL injection).
const findUserByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
const insertUser = db.prepare(
  "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)"
);

// What the app may see about a user: never the password hash
const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email });

// POST /api/auth/register  { name, email, password }  ->  201 { token, user }
router.post("/register", async (req, res) => {
  const body = req.body ?? {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  // Same rules and messages as the Register screen and the local backend
  const problems = [];
  if (!name) problems.push("name should not be empty");
  if (!EMAIL_PATTERN.test(email)) problems.push("email must be an email");
  if (password.length < 6) problems.push("password must be longer than or equal to 6 characters");
  if (problems.length) throw new HttpError(400, problems);

  if (findUserByEmail.get(email)) throw new HttpError(409, "Email already registered");

  // bcrypt: a slow one-way hash with a random salt. 10 = how slow (2^10 rounds).
  const passwordHash = await bcrypt.hash(password, 10);
  const info = insertUser.run(name, email, passwordHash, new Date().toISOString());

  const user = { id: Number(info.lastInsertRowid), name, email };
  res.status(201).json({ token: signToken(user.id), user });
});

// POST /api/auth/login  { email, password }  ->  200 { token, user }
router.post("/login", async (req, res) => {
  const body = req.body ?? {};
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  const row = findUserByEmail.get(email);
  // One message for both cases, so nobody can find out which e-mails are registered
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    throw new HttpError(401, "Invalid email or password");
  }
  res.json({ token: signToken(row.id), user: publicUser(row) });
});

// GET /api/auth/me  ->  200 { id, name, email }   (the app calls this on start-up)
router.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
