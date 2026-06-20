/**
 * /api/skills/:id
 *
 * PUT    -> admin only, updates a skill
 * DELETE -> admin only, deletes a skill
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

  const db = await getDb();
  const col = db.collection('skills');
  const _id = new ObjectId(id);

  if (req.method === 'PUT') {
    const body = req.body || {};
    await col.updateOne(
      { _id },
      {
        $set: {
          category: body.category || '',
          name: body.name || '',
          level: Math.max(0, Math.min(100, Number(body.level) || 0)),
          sortOrder: Number(body.sort_order) || 0,
        },
      }
    );
    res.status(200).json({ success: true });
    return;
  }

  if (req.method === 'DELETE') {
    await col.deleteOne({ _id });
    res.status(200).json({ success: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
