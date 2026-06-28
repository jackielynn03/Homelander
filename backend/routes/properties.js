const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

router.get('/approved', async (req, res) => { /* unchanged */ 
    try {
        const [properties] = await pool.execute("SELECT p.*, u.phone_number FROM properties p JOIN users u ON p.owner_id = u.id WHERE p.status = 'approved' ORDER BY p.created_at DESC");
        res.status(200).json(properties);
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/pending', authenticateToken, requireAdmin, async (req, res) => { /* unchanged */ 
    try {
        const [properties] = await pool.execute("SELECT * FROM properties WHERE status = 'pending' ORDER BY created_at ASC");
        res.status(200).json(properties);
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/user/:userId', authenticateToken, async (req, res) => { /* unchanged */ 
    if (req.user.id !== req.params.userId) return res.status(403).json({ error: 'Unauthorized' });
    try {
        const [properties] = await pool.execute('SELECT * FROM properties WHERE owner_id = ? ORDER BY created_at DESC', [req.params.userId]);
        res.status(200).json(properties);
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', authenticateToken, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'additional_images', maxCount: 10 }]), [
    body('listing_type').isIn(['sale', 'rent']).withMessage('Listing type must be sale or rent'),
    body('property_type').isIn(['house', 'apartment', 'commercial', 'land']).withMessage('Invalid property type'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price').isNumeric().withMessage('Price must be a valid number'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('city').trim().notEmpty().withMessage('City is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        const owner_id = req.user.id; 
        const { listing_type, property_type, title, description, price, address, city, district_county, ward_commune, street, bedrooms, bathrooms, square_meters } = req.body;
        const main_image = req.files && req.files['image'] ? `/uploads/${req.files['image'][0].filename}` : null;
        let additional_images_arr = req.files && req.files['additional_images'] ? req.files['additional_images'].map(f => `/uploads/${f.filename}`) : [];
        
        await pool.execute(
            `INSERT INTO properties (owner_id, listing_type, property_type, title, main_image, additional_images, description, price, address, city, district_county, ward_commune, street, bedrooms, bathrooms, square_meters, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [owner_id, listing_type, property_type, title, main_image, JSON.stringify(additional_images_arr), description, price, address, city, district_county, ward_commune, street || null, bedrooms || null, bathrooms || null, square_meters || null]
        );
        res.status(201).json({ message: 'Property created' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:id', authenticateToken, [
    body('property_type').isIn(['house', 'apartment', 'commercial', 'land']).withMessage('Invalid property type'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price').isNumeric().withMessage('Price must be a valid number'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('city').trim().notEmpty().withMessage('City is required')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        const { property_type, title, description, price, address, city, district_county, ward_commune, street, bedrooms, bathrooms, square_meters } = req.body;
        const [result] = await pool.execute(
            `UPDATE properties SET property_type = ?, title = ?, description = ?, price = ?, address = ?, city = ?, district_county = ?, ward_commune = ?, street = ?, bedrooms = ?, bathrooms = ?, square_meters = ? WHERE id = ? AND owner_id = ?`,
            [property_type, title, description, price, address, city, district_county, ward_commune, street || null, bedrooms || null, bathrooms || null, square_meters || null, req.params.id, req.user.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found or unauthorized' });
        res.status(200).json({ message: 'Property updated' });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/:id/status', authenticateToken, requireAdmin, [
    body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
        const { status } = req.body;
        await pool.execute('UPDATE properties SET status = ? WHERE id = ?', [status, req.params.id]);
        res.status(200).json({ message: `Status updated` });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:id', authenticateToken, async (req, res) => { /* unchanged */ 
    try {
        const [result] = await pool.execute('DELETE FROM properties WHERE id = ? AND owner_id = ?', [req.params.id, req.user.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found or unauthorized' });
        res.status(200).json({ message: 'Property deleted' });
    } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

module.exports = router;