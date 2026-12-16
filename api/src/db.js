import { MongoClient } from 'mongodb';
import { config } from './config.js';

let client;
export let db;

export async function connect() {
  client = new MongoClient(config.mongoUrl);
  await client.connect();
  db = client.db(config.dbName);
  const unique = { unique: true };
  await Promise.all([
    db.collection('products').createIndex({ slug: 1 }, unique),
    db.collection('products').createIndex({ sku: 1 }, unique),
    db.collection('products').createIndex({ status: 1, order: 1 }),
    db.collection('collections').createIndex({ slug: 1 }, unique),
    db.collection('posts').createIndex({ slug: 1 }, unique),
    db.collection('pages').createIndex({ key: 1 }, unique),
    db.collection('pages').createIndex({ path: 1 }, unique),
    db.collection('redirects').createIndex({ from: 1 }, unique),
    db.collection('orders').createIndex({ number: 1 }, unique),
    db.collection('orders').createIndex({ createdAt: -1 }),
    db.collection('subscribers').createIndex({ phone: 1 }, unique),
    db.collection('admins').createIndex({ email: 1 }, unique),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('visitors').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('visitors').createIndex({ at: 1 }),
    db.collection('traffic').createIndex({ day: 1 }),
  ]);
}

export const disconnect = () => client?.close();

export const out = (doc) => {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: String(_id), ...rest };
};
