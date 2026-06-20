/**
 * /api/auth/login
 * POST -> public. Verifies credentials, issues a signed session cookie.
 */
const bcrypt = require('bcryptjs');
const { getDb } = require('../../lib/db');
const { signSession, setSessionCookie } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = req.body || {};
  const username = String(body.username || '').trim();
  const password = String(body.password || '');

  if (!username || !password) {
    res.status(422).json({ error: 'Username and password are required.' });
    return;
  }

  const db = await getDb();
  const admin = await db.collection('admin_users').findOne({ username });

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    res.status(401).json({ error: 'Incorrect username or password.' });
    return;
  }

  const token = signSession({ id: admin._id.toString(), username: admin.username });
  setSessionCookie(res, token);
  res.status(200).json({ success: true, username: admin.username });
};
