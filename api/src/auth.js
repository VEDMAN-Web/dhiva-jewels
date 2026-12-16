import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { db, out } from './db.js';
import { HttpError } from './http.js';

const derive = promisify(scrypt);
const WEEK = 7 * 24 * 3600 * 1000;
const hashToken = (t) => createHash('sha256').update(t).digest('hex');

export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await derive(password, salt, 64)).toString('hex')}`;
}

export async function checkPassword(password, stored) {
  const [salt, key] = stored.split(':').map((s) => Buffer.from(s, 'hex'));
  return timingSafeEqual(key, await derive(password, salt, 64));
}

const DUMMY = `${'00'.repeat(16)}:${'00'.repeat(64)}`;
export const publicAdmin = (a) => { const { password, ...rest } = out(a); return rest; };

export async function login(email, password) {
  const admin = await db.collection('admins').findOne({ email: String(email).toLowerCase().trim() });
  const ok = await checkPassword(String(password), admin?.password ?? DUMMY);
  if (!ok || !admin?.active) throw new HttpError(401, 'Wrong email or password.');
  const token = randomBytes(32).toString('hex');
  await db.collection('sessions').insertOne({ _id: hashToken(token), adminId: admin._id, expiresAt: new Date(Date.now() + WEEK) });
  return { token, admin: publicAdmin(admin) };
}

export async function requireAdmin(req, res, next) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get('authorization') ?? '')?.[1];
  const session = token && (await db.collection('sessions').findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } }));
  const admin = session && (await db.collection('admins').findOne({ _id: session.adminId, active: true }));
  if (!admin) throw new HttpError(401, 'Please sign in again.');
  req.admin = admin;
  req.sessionId = session._id;
  next();
}

export function requireOwner(req, res, next) {
  if (req.admin.role !== 'owner') throw new HttpError(403, 'Only the owner can do this.');
  next();
}
