/**
 * /api/contact/:id
 * DELETE -> admin only, deletes a message
 */
const { ObjectId } = require('mongodb');
const { getDb } = require('../../lib/db');
const { requireAdmin } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  const { id } = req.query;
  if (!id || !ObjectId.isValid(id)) {
    res.status(422).json({ error: 'Missing or invalid id.' });
    return;
  }

  if (req.method === 'DELETE') {
    const db = await getDb();
    await db.collection('messages').deleteOne({ _id: new ObjectId(id) });
    res.status(200).json({ success: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
