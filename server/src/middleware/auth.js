import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';

export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication token required.' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.secret);
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }

  try {
    if (decoded.isAdmin) {
      const rows = await query(
        'SELECT id, name, email, role, token_version FROM admins WHERE id = ? LIMIT 1',
        [decoded.id]
      );
      const admin = rows[0];
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account no longer exists.' });
      }
      if ((Number(decoded.tv) || 0) !== (Number(admin.token_version) || 0)) {
        return res
          .status(401)
          .json({ success: false, message: 'Your session has expired. Please sign in again.' });
      }
      req.user = {
        ...decoded,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      };
    } else {
      req.user = decoded;
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ success: false, message: 'Admin privileges required.' });
  }
  return next();
}
