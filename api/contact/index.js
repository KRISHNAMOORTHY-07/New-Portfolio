/**
 * /api/contact
 *
 * POST -> public, stores a contact form submission
 * GET  -> admin only, lists submitted messages (newest first)
 *
 * (DELETE for a single message lives in /api/contact/[id].js)
 */
const { getDb } = require('../../lib/db');
const { requireAdmin } = require('../../lib/auth');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function serialize(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    subject: doc.subject || '',
    message: doc.message,
    is_read: !!doc.isRead,
    created_at: doc.createdAt,
  };
}

module.exports = async function handler(req, res) {
  const db = await getDb();
  const col = db.collection('messages');

  if (req.method === 'POST') {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
      res.status(422).json({ error: 'Please provide a valid name, email and message.' });
      return;
    }

    await col.insertOne({ name, email, subject, message, isRead: false, createdAt: new Date() });
    res.status(201).json({ success: true, message: 'Thanks — your message has been received.' });
    return;
  }

  if (req.method === 'GET') {
    if (!requireAdmin(req, res)) return;
    const docs = await col.find({}).sort({ createdAt: -1 }).toArray();
    res.status(200).json(docs.map(serialize));
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
