const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const propertyRoutes = require('./routes/properties');
const savedRoutes = require('./routes/saved');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500'], 
    credentials: true
}));
app.use(express.json());
app.use(cookieParser()); 

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================================
// UPDATED ROUTE MOUNTS
// ==========================================
app.use('/api/auth', authRoutes); // Mounted to /api/auth
app.use('/api/users', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res, next) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
    const multer = require('multer');
    if (err instanceof multer.MulterError || err.message?.startsWith('Invalid file'))
        return res.status(400).json({ error: err.message });
    console.error('Unhandled Server Error:', err.stack);
    res.status(500).json({ error: 'Internal Server Error. Please try again later.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log(`🚀 Server is running on http://localhost:${PORT}`); });