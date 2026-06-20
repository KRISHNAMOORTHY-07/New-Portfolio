/**
 * /api/auth/me
 * GET -> returns the logged-in admin's username, or 401 if not logged in.
 * Used by admin/dashboard.html on load to decide whether to show the
 * dashboard or redirect to the login page.
 */
const { getSession } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.status(200).json({ username: session.username });
};
