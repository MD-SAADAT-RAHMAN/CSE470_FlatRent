// backend/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');

// authMiddleware to check if the user is authenticated
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');  // Extract token from headers

  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);  // Verify the token with the secret key
    req.user = { userId: decoded.userId, role: decoded.role };  // Attach user info to request
    next();
  } catch (error) {
    return res.status(400).json({ message: 'Invalid token. You need to log in' });
  }
};

// allowRoles middleware to check if user has the correct role
const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

// Export both functions
module.exports = { authMiddleware, allowRoles };
