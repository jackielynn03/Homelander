const jwt = require('jsonwebtoken');
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your_super_secret_access_key';

const authenticateToken = (req, res, next) => {
    const token = req.cookies.accessToken; 
    if (!token) return res.status(401).json({ error: 'Access Denied. No token provided.' });

    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
        // Return 401 so the frontend interceptor knows to trigger the refresh endpoint
        if (err) return res.status(401).json({ error: 'Invalid or Expired Token' });
        
        // 🔒 Enforce ID as string
        user.id = String(user.id);
        req.user = user; 
        next();
    });
};

const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin privileges required.' });
    next();
};

module.exports = { authenticateToken, requireAdmin };