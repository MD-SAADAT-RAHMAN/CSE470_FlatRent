// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

//  middleware checks every request for a valid token.
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', ''); // Extract token from Authorization header ?. means if Authorization is there

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }
  
  // Verify the token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;  // Attach user info to request
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token. You need to log in' });
  }
};

module.exports = authMiddleware; // Export the middleware for use in routes
// This middleware can be used in routes to protect them and ensure only authenticated users can access them