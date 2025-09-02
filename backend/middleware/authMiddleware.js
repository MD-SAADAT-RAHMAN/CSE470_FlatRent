// backend/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Log in to ADD Favourite Appartments.' });
  try {
    const jwtSecret = process.env.JWT_SECRET || 'fallback-jwt-secret-for-development-only';
    const decoded = jwt.verify(token, jwtSecret);
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch {
    res.status(400).json({ message: 'Invalid token. You need to log in' });
  }
};

const optionalAuthMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'fallback-jwt-secret-for-development-only';
      const decoded = jwt.verify(token, jwtSecret);
      req.user = { userId: decoded.userId, role: decoded.role };
    } catch {
      // Invalid token, but don't fail the request
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
};

const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

module.exports = { authMiddleware, optionalAuthMiddleware, allowRoles };

