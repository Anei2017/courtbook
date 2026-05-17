import jwt from 'jsonwebtoken';
import { query } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export default async function handler(req, res) {
  // GET /api/bookings - List user's bookings
  if (req.method === 'GET') {
    return authenticate(req, res, async () => {
      try {
        const result = await query(
          `SELECT b.*, c.name as court_name, c.surface, c.image
           FROM bookings b
           JOIN courts c ON b.court_id = c.id
           WHERE b.user_id = $1
           ORDER BY b.date, b.time`,
          [req.user.userId]
        );
        return res.status(200).json(result.rows);
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    });
  }

  // POST /api/bookings - Create a booking
  if (req.method === 'POST') {
    return authenticate(req, res, async () => {
      try {
        const { courtId, date, time, duration } = req.body;

        const existing = await query(
          'SELECT id FROM bookings WHERE court_id = $1 AND date = $2 AND time = $3 AND status = $4',
          [courtId, date, time, 'confirmed']
        );
        if (existing.rows.length) {
          return res.status(400).json({ error: 'Time slot already booked' });
        }

        const result = await query(
          `INSERT INTO bookings (user_id, court_id, date, time, duration)
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [req.user.userId, courtId, date, time, duration]
        );
        return res.status(201).json(result.rows[0]);
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    });
  }

  // DELETE /api/bookings/:id - Cancel a booking
  if (req.method === 'DELETE') {
    return authenticate(req, res, async () => {
      try {
        const bookingId = req.url.split('/').pop();
        const result = await query(
          'DELETE FROM bookings WHERE id = $1 AND user_id = $2 RETURNING id',
          [bookingId, req.user.userId]
        );
        if (!result.rows.length) {
          return res.status(404).json({ error: 'Booking not found' });
        }
        return res.status(200).json({ message: 'Booking cancelled' });
      } catch (err) {
        return res.status(500).json({ error: err.message });
      }
    });
  }

  res.status(404).json({ error: 'Not found' });
}