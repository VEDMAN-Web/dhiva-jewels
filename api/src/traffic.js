import { createHmac } from 'node:crypto';
import { config } from './config.js';
import { db } from './db.js';

// Counts visitors without cookies and without keeping anyone's address: the phone or computer is turned into a code that changes every day.
const IST = 5.5 * 3600 * 1000;
export const dayOf = (d) => new Date(d.getTime() + IST).toISOString().slice(0, 10);
const robots = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|headless|curl|wget|python|monitor/i;
const places = [['Google', /(^|\.)google\./], ['Instagram', /instagram\.com$/], ['Facebook', /facebook\.com$|^fb\./], ['WhatsApp', /whatsapp\.com$|^wa\.me$/], ['YouTube', /youtube\.com$|^youtu\.be$/], ['Pinterest', /pinterest\./], ['Bing', /bing\.com$/], ['ChatGPT', /chatgpt\.com$|openai\.com$/]];

function source(from) {
  if (!from) return 'Typed the address or a saved link';
  const tag = /^tag:(.+)$/.exec(from)?.[1];
  if (tag) return places.find(([n]) => tag.toLowerCase().includes(n.toLowerCase()) || (n === 'Instagram' && /^ig$/i.test(tag)) || (n === 'Facebook' && /^fb$/i.test(tag)))?.[0] ?? tag.slice(0, 40);
  try {
    const host = new URL(from).hostname.replace(/^www\./, '');
    return places.find(([, r]) => r.test(host))?.[0] ?? host;
  } catch { return 'Other'; }
}

export async function countVisit({ path, from }, ip, agent = '') {
  if (!agent || robots.test(agent)) return;
  const now = new Date();
  const day = dayOf(now);
  const who = createHmac('sha256', config.revalidateSecret + day).update(`${ip}|${agent}`).digest('hex').slice(0, 24);
  const before = await db.collection('visitors').findOneAndUpdate({ _id: who }, { $set: { at: now }, $addToSet: { pages: path }, $setOnInsert: { day, expiresAt: new Date(now.getTime() + 2 * 86400000) } }, { upsert: true, returnDocument: 'before' });
  const isNew = !before;
  const add = (kind, key, people) => ({ updateOne: { filter: { _id: `${day}|${kind}|${key}` }, update: { $inc: { views: 1, people: people ? 1 : 0 }, $setOnInsert: { day, kind, key } }, upsert: true } });
  const rows = [add('total', '', isNew), add('page', path, !before?.pages?.includes(path))];
  if (isNew) rows.push(add('source', source(from), true), add('device', /ipad|tablet/i.test(agent) ? 'Tablet' : /mobi|android|iphone/i.test(agent) ? 'Phone' : 'Computer', true));
  await db.collection('traffic').bulkWrite(rows, { ordered: false });
}

export const onlineNow = () => db.collection('visitors').countDocuments({ at: { $gt: new Date(Date.now() - 5 * 60000) } });

export async function trafficReport(days) {
  const now = new Date();
  const list = Array.from({ length: days }, (_, i) => dayOf(new Date(now.getTime() - (days - 1 - i) * 86400000)));
  const first = new Date(new Date(`${list[0]}T00:00:00Z`).getTime() - IST);
  const [rows, orders, online] = await Promise.all([
    db.collection('traffic').find({ day: { $gte: list[0] } }).toArray(),
    db.collection('orders').find({ createdAt: { $gte: first }, status: { $nin: ['cancelled', 'returned'] } }, { projection: { createdAt: 1 } }).toArray(),
    onlineNow(),
  ]);
  const total = new Map(rows.filter((r) => r.kind === 'total').map((r) => [r.day, r]));
  const sum = (kind) => {
    const m = new Map();
    for (const r of rows) if (r.kind === kind) { const t = m.get(r.key) ?? { name: r.key, people: 0, views: 0 }; t.people += r.people; t.views += r.views; m.set(r.key, t); }
    return [...m.values()].sort((a, b) => b.people - a.people || b.views - a.views);
  };
  const perDay = list.map((date) => ({ date, people: total.get(date)?.people ?? 0, views: total.get(date)?.views ?? 0, orders: orders.filter((o) => dayOf(o.createdAt) === date).length }));
  return { online, days: perDay, people: perDay.reduce((n, d) => n + d.people, 0), views: perDay.reduce((n, d) => n + d.views, 0), orders: orders.length, pages: sum('page').slice(0, 30), sources: sum('source').slice(0, 15), devices: sum('device') };
}
