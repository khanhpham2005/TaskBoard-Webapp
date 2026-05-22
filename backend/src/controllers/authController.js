const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../database/db");
const env = require("../config/env");

function createToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    env.jwtSecret,
    { expiresIn: "7d" }
  );
}

async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);

    if (existing.length) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, passwordHash]
    );

    const user = { id: result.insertId, name, email };
    return res.status(201).json({ user, token: createToken(user) });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed" });
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email };
    return res.json({ user: safeUser, token: createToken(safeUser) });
  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
}

module.exports = { register, login };
