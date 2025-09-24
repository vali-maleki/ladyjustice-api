const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('./db');

const router = express.Router();

const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

router.post('/register', async (req, res) => {
  try {
    const {
      name, surname, email, phoneNumber, password, confirmPassword, acceptTerms
    } = req.body;

    if (!name || !surname) return res.status(400).json({ error: 'Name and surname are required.' });
    if (!isEmail(email)) return res.status(400).json({ error: 'Valid email is required.' });
    if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    if (password !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match.' });
    if (!acceptTerms) return res.status(400).json({ error: 'You must accept the Terms & Privacy Policy.' });

    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email.toLowerCase()]);
    if (existing.rows.length) return res.status(409).json({ error: 'Email already registered.' });

    const hash = await bcrypt.hash(password, 12);

    const insert = `
      INSERT INTO users (name, surname, email, phone_number, password_hash, terms_accepted_at)
      VALUES ($1,$2,$3,$4,$5,NOW())
      RETURNING id, name, surname, email, phone_number, created_at
    `;
    const params = [name, surname, email.toLowerCase(), phoneNumber || null, hash];
    const result = await pool.query(insert, params);

    return res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { rows } = await pool.query(
      'SELECT id, name, surname, email, password_hash FROM users WHERE email=$1',
      [email.toLowerCase()]
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials.' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials.' });

    return res.json({
      message: 'Logged in',
      user: { id: user.id, name: user.name, surname: user.surname, email: user.email }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
