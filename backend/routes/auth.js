const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your_super_secret_access_key';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your_super_secret_refresh_key';
const cookieOptions = { httpOnly: true, secure: false, sameSite: 'Lax' };

// Path is now /api/auth/register
router.post('/register', [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('phone_number').trim().notEmpty().withMessage('Phone number is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        const { username, email, password, phone_number } = req.body;
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        await pool.execute('INSERT INTO users (username, email, password_hash, phone_number) VALUES (?, ?, ?, ?)', [username, email, password_hash, phone_number]);
        res.status(201).json({ message: 'Registered successfully!' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists.' });
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Path is now /api/auth/login
router.post('/login', [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        const { username, password } = req.body;
        const [users] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) return res.status(401).json({ error: 'Invalid username' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ error: 'Incorrect password' });

        const accessToken = jwt.sign({ id: String(user.id), role: user.role }, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ id: String(user.id) }, REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

        res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
        res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

        res.status(200).json({ message: 'Login successful', user: { id: user.id, username: user.username, role: user.role } });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

// Path is now /api/auth/logout
router.post('/logout', (req, res) => {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.status(200).json({ message: 'Logged out' });
});

// Path is now /api/auth/refresh
router.post('/refresh', (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: 'No refresh token provided' });

    jwt.verify(refreshToken, REFRESH_TOKEN_SECRET, async (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid refresh token' });
        
        try {
            const [users] = await pool.execute('SELECT role FROM users WHERE id = ?', [user.id]);
            const role = users.length > 0 ? users[0].role : 'user';

            const accessToken = jwt.sign({ id: String(user.id), role }, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
            res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
            res.status(200).json({ message: 'Token refreshed successfully' });
        } catch (dbErr) { res.status(500).json({ error: 'Database error during refresh' }); }
    });
});

module.exports = router;