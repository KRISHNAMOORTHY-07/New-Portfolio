/**
 * /api/auth/logout
 * POST -> clears the session cookie.
 */
const { clearSessionCookie } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  clearSessionCookie(res);
  res.status(200).json({ success: true });
};
