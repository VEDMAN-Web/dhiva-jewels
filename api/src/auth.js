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

// A link that works once and for 7 days, to choose a password without anyone else ever knowing it.
export async function inviteOwner(email) {
  const code = randomBytes(24).toString('hex');
  const now = new Date();
  await db.collection('admins').updateOne({ email: email.toLowerCase().trim() }, {
    $set: { invite: { code: hashToken(code), expiresAt: new Date(now.getTime() + WEEK) }, role: 'owner', active: true, updatedAt: now },
    $setOnInsert: { name: 'Owner', password: await hashPassword(randomBytes(32).toString('hex')), createdAt: now },
  }, { upsert: true });
  return code;
}

export async function acceptInvite(code, password) {
  const admin = await db.collection('admins').findOneAndUpdate(
    { 'invite.code': hashToken(code), 'invite.expiresAt': { $gt: new Date() }, active: true },
    { $set: { password: await hashPassword(password), updatedAt: new Date() }, $unset: { invite: '' } },
  );
  if (!admin) throw new HttpError(400, 'This link was already used or is too old. Ask for a new one.');
  await db.collection('sessions').deleteMany({ adminId: admin._id });
  return login(admin.email, password);
}

const DUMMY = `${'00'.repeat(16)}:${'00'.repeat(64)}`;
export const publicAdmin = (a) => { const { password, invite, ...rest } = out(a); return rest; };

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
