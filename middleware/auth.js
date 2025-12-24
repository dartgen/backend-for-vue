import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Token looks like "Bearer eyJhb..."
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) {
    return res.status(401).json({ error: 'Access denied: No token' });
  }

  // ⚠️ Ensure this matches the key you used in Felhasznalo.js
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user; // Attach the user info to the request
    next();
  });
}