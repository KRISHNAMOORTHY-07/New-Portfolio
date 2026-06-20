/**
 * /api/skills
 *
 * GET  -> public, returns all skills (used by index.html)
 * POST -> admin only, creates a skill
 *
 * (PUT/DELETE for a single skill live in /api/skills/[id].js)
 */
const { getDb } = require('../../lib/db');
const { requireAdmin } = require('../../lib/auth');

function serialize(doc) {
  return {
    id: doc._id.toString(),
    category: doc.category,
    name: doc.name,
    level: doc.level,
    sort_order: doc.sortOrder || 0,
  };
}

module.exports = async function handler(req, res) {
  const db = await getDb();
  const col = db.collection('skills');

  if (req.method === 'GET') {
    const docs = await col.find({}).sort({ sortOrder: 1, _id: 1 }).toArray();
    res.status(200).json(docs.map(serialize));
    return;
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;

    const body = req.body || {};
    if (!body.name || !body.category) {
      res.status(422).json({ error: "Fields 'name' and 'category' are required." });
      return;
    }

    const doc = {
      category: body.category,
      name: body.name,
      level: Math.max(0, Math.min(100, Number(body.level) || 50)),
      sortOrder: Number(body.sort_order) || 0,
      createdAt: new Date(),
    };

    const result = await col.insertOne(doc);
    res.status(201).json({ success: true, id: result.insertedId.toString() });
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
