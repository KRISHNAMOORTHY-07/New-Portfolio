/**
 * Shared MongoDB connection helper.
 *
 * Vercel serverless functions can be invoked many times concurrently and
 * may reuse the same execution context between calls, so we cache the
 * connection promise on the global object to avoid opening a new
 * connection on every request (the official recommended pattern for
 * MongoDB + serverless).
 */
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'portfolio';

let clientPromise = global._mongoClientPromise;

function getClientPromise() {
  if (!uri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Set it in your Vercel project settings (or .env.local for local dev).'
    );
  }
  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
    global._mongoClientPromise = clientPromise;
  }
  return clientPromise;
}

async function getDb() {
  const client = await getClientPromise();
  return client.db(dbName);
}

module.exports = { getDb };
