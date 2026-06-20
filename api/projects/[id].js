/**
 * /api/projects/:id
 *
 * PUT    -> admin only, updates a project
 * DELETE -> admin only, deletes a project
 */
const { ObjectId } = require('mongodb');
const { getDb } = require('../../lib/db');
const { requireAdmin } = require('../../lib/auth');

function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

module.exports = async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  const { id } = req.query;
  if (!id || !ObjectId.isValid(id)) {
    res.status(422).json({ error: 'Missing or invalid id.' });
    return;
  }

  const db = await getDb();
  const col = db.collection('projects');
  const _id = new ObjectId(id);

  if (req.method === 'PUT') {
    const body = req.body || {};
    await col.updateOne(
      { _id },
      {
        $set: {
          title: body.title || '',
          description: body.description || '',
          category: body.category || 'web',
          tags: parseTags(body.tags),
          liveUrl: body.live_url || '#',
          repoUrl: body.repo_url || '#',
          featured: !!body.featured,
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
