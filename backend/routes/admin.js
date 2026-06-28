const express = require('express');
const pool = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/metrics', authenticateToken, requireAdmin, async (req, res) => {
    try {
        // Run aggregations concurrently for speed
        const [
            [[pendingProps]], 
            [[totalProps]], 
            [[totalUsers]]
        ] = await Promise.all([
            pool.execute("SELECT COUNT(*) as count FROM properties WHERE status = 'pending'"),
            pool.execute("SELECT COUNT(*) as count FROM properties"),
            pool.execute("SELECT COUNT(*) as count FROM users")
        ]);

        res.status(200).json({
            pending_count: pendingProps.count,
            total_listings: totalProps.count,
            user_count: totalUsers.count
        });
    } catch (error) {
        console.error('Metrics Error:', error);
        res.status(500).json({ error: 'Internal server error fetching metrics' });
    }
});

module.exports = router;