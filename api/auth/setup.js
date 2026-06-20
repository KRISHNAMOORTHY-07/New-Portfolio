/**
 * /api/auth/setup
 *
 * GET  -> public, returns { exists: boolean } so the setup page knows
 *         whether to show the form or a "already done" message.
 * POST -> public, but only succeeds ONCE — creates the first admin
 *         account. Refuses if an account already exists.
 */
const bcrypt = require('bcryptjs');
const { getDb } = require('../../lib/db');

module.exports = async function handler(req, res) {
  const db = await getDb();
  const admins = db.collection('admin_users');

  if (req.method === 'GET') {
    const count = await admins.countDocuments();
    res.status(200).json({ exists: count > 0 });
    return;
  }

  if (req.method === 'POST') {
    const count = await admins.countDocuments();
    if (count > 0) {
      res.status(409).json({ error: 'An admin account already exists for this site.' });
      return;
    }

    const body = req.body || {};
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const confirm = String(body.confirm || '');

    if (username.length < 3) {
      res.status(422).json({ error: 'Username must be at least 3 characters.' });
      return;
    }
    if (password.length < 8) {
      res.status(422).json({ error: 'Password must be at least 8 characters.' });
      return;
    }
    if (password !== confirm) {
      res.status(422).json({ error: 'Passwords do not match.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await admins.insertOne({ username, passwordHash, createdAt: new Date() });
    res.status(201).json({ success: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
