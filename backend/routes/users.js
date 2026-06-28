const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

router.get('/:id', authenticateToken, async (req, res) => {
    if (req.user.id !== req.params.id) return res.status(403).json({ error: 'Unauthorized' });
    try {
        const [users] = await pool.execute('SELECT username, email, phone_number, role, avatar FROM users WHERE id = ?', [req.params.id]);
        if (users.length === 0) return res.status(404).json({ error: 'User not found' });
        res.status(200).json(users[0]);
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/:id/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
    if (req.user.id !== req.params.id) return res.status(403).json({ error: 'Unauthorized' });
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        const avatarPath = `/uploads/${req.file.filename}`;
        await pool.execute('UPDATE users SET avatar = ? WHERE id = ?', [avatarPath, req.params.id]);
        res.status(200).json({ message: 'Avatar updated', avatar: avatarPath });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:id', authenticateToken, [
    body('username').trim().notEmpty().withMessage('Username cannot be empty'),
    body('email').isEmail().withMessage('Must be a valid email'),
    body('phone_number').trim().notEmpty().withMessage('Phone number cannot be empty')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    if (req.user.id !== req.params.id) return res.status(403).json({ error: 'Unauthorized' });
    try {
        const { username, email, phone_number } = req.body;
        const [result] = await pool.execute('UPDATE users SET username = ?, email = ?, phone_number = ? WHERE id = ?', [username, email, phone_number, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
        res.status(200).json({ message: 'Profile updated' });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;