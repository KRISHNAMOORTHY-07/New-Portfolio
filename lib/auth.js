/**
 * Admin session helpers.
 *
 * Vercel serverless functions are stateless (no PHP $_SESSION), so the
 * admin session is a signed JWT stored in an httpOnly cookie instead.
 */
const jwt = require('jsonwebtoken');
const cookie = require('cookie');

const COOKIE_NAME = 'admin_session';
const SESSION_TTL = '7d';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      'Missing JWT_SECRET environment variable. Set it in your Vercel project settings (or .env.local for local dev).'
    );
  }
  return secret;
}

function signSession(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: SESSION_TTL });
}

function setSessionCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    cookie.serialize(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    })
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    cookie.serialize(COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
  );
}

function getSession(req) {
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, getSecret());
  } catch (_) {
    return null;
  }
}

/**
 * Call at the top of any handler that performs a write (POST/PUT/DELETE).
 * Returns the session if authenticated, otherwise sends a 401 JSON
 * response and returns null — callers should `return` immediately when
 * they get null back.
 */
function requireAdmin(req, res) {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ error: 'Not authenticated. Please log in to the admin panel.' });
    return null;
  }
  return session;
}

module.exports = { signSession, setSessionCookie, clearSessionCookie, getSession, requireAdmin };
