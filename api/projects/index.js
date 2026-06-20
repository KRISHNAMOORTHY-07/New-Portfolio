/**
 * /api/projects
 *
 * GET  -> public, returns all projects (used by index.html)
 * POST -> admin only, creates a project
 *
 * (PUT/DELETE for a single project live in /api/projects/[id].js)
 */
const { getDb } = require('../../lib/db');
const { requireAdmin } = require('../../lib/auth');

function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function serialize(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description || '',
    category: doc.category || 'web',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    live_url: doc.liveUrl || '#',
    repo_url: doc.repoUrl || '#',
    featured: !!doc.featured,
    sort_order: doc.sortOrder || 0,
  };
}

module.exports = async function handler(req, res) {
  const db = await getDb();
  const col = db.collection('projects');

  if (req.method === 'GET') {
    const docs = await col.find({}).sort({ sortOrder: 1, _id: -1 }).toArray();
    res.status(200).json(docs.map(serialize));
    return;
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;

    const body = req.body || {};
    if (!body.title || !body.category) {
      res.status(422).json({ error: "Fields 'title' and 'category' are required." });
      return;
    }

    const doc = {
      title: body.title,
      description: body.description || '',
      category: body.category,
      tags: parseTags(body.tags),
      liveUrl: body.live_url || '#',
      repoUrl: body.repo_url || '#',
      featured: !!body.featured,
      sortOrder: Number(body.sort_order) || 0,
      createdAt: new Date(),
    };

    const result = await col.insertOne(doc);
    res.status(201).json({ success: true, id: result.insertedId.toString() });
    return;
  }

  res.status(405).json({ error: 'Method not allowed.' });
};
