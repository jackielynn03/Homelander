const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

router.post('/', authenticateToken, [
    body('property_id').trim().notEmpty().withMessage('Property ID is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        await pool.execute('INSERT IGNORE INTO saved_posts (user_id, property_id) VALUES (?, ?)', [req.user.id, req.body.property_id]);
        res.status(200).json({ message: 'Saved' });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

// ... GET and DELETE routes remain unchanged
router.delete('/', authenticateToken, async (req, res) => {
    try {
        await pool.execute('DELETE FROM saved_posts WHERE user_id = ? AND property_id = ?', [req.user.id, req.body.property_id]);
        res.status(200).json({ message: 'Unsaved' });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/ids/:userId', authenticateToken, async (req, res) => {
    if (req.user.id !== req.params.userId) return res.status(403).json({ error: 'Unauthorized' });
    try {
        const [rows] = await pool.execute('SELECT property_id FROM saved_posts WHERE user_id = ?', [req.params.userId]);
        res.status(200).json(rows.map(r => r.property_id));
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/:userId', authenticateToken, async (req, res) => {
    if (req.user.id !== req.params.userId) return res.status(403).json({ error: 'Unauthorized' });
    try {
        const [properties] = await pool.execute("SELECT p.*, u.phone_number FROM saved_posts sp JOIN properties p ON sp.property_id = p.id JOIN users u ON p.owner_id = u.id WHERE sp.user_id = ? ORDER BY sp.created_at DESC", [req.params.userId]);
        res.status(200).json(properties);
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;