import { mkdir, rm, access, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { config } from './config.js';
import { db } from './db.js';
import { HttpError } from './http.js';

const WIDTHS = [160, 320, 640, 960, 1440];
const fileFor = (id, w) => join(config.mediaDir, `${id}-${w}.webp`);
const tidy = (name) => name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'photo';

export async function saveImage(buffer, { name, alt, id }) {
  await mkdir(config.mediaDir, { recursive: true });
  let meta;
  try {
    meta = await sharp(buffer).rotate().metadata();
  } catch {
    throw new HttpError(400, 'This file is not a photo we can read. Please use JPG, PNG or WebP.');
  }
  const turned = (meta.orientation ?? 1) >= 5;
  const width = turned ? meta.height : meta.width;
  const height = turned ? meta.width : meta.height;
  if (width * height > 60_000_000) throw new HttpError(400, 'This photo is too large. Please use one under 60 megapixels.');
  const mediaId = id ?? `${tidy(name)}-${randomBytes(3).toString('hex')}`;
  const widths = WIDTHS.filter((w) => w < width);
  widths.push(Math.min(width, WIDTHS.at(-1)));
  const sizes = [...new Set(widths)];
  let bytes = 0;
  for (const w of sizes) bytes += (await sharp(buffer).rotate().resize(w).webp({ quality: 84, effort: 5 }).toFile(fileFor(mediaId, w))).size;
  return { _id: mediaId, alt, name, width, height, bytes, widths: sizes, createdAt: new Date(), updatedAt: new Date() };
}

// The saved photo closest to the wanted width, never smaller when a bigger one exists. Undefined when there is no such photo.
export async function photoFile(id, w = WIDTHS.at(-1)) {
  const file = fileFor(id, w);
  try {
    await access(file);
    return file;
  } catch {
    const sizes = (await readdir(config.mediaDir)).filter((f) => f.startsWith(`${id}-`)).map((f) => /^(.+)-(\d+)\.webp$/.exec(f)).filter((x) => x?.[1] === id).map((x) => Number(x[2])).sort((a, b) => a - b);
    return sizes.length ? fileFor(id, sizes.find((s) => s >= w) ?? sizes.at(-1)) : undefined;
  }
}

export async function serveImage(req, res) {
  const m = /^([a-z0-9-]+)-(\d+)\.webp$/.exec(req.params.file);
  const file = m && (await photoFile(m[1], Number(m[2])));
  if (!file) return res.status(404).end();
  res.set('Cache-Control', 'public, max-age=31536000, immutable').set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.type('webp').sendFile(resolve(file));
}

export async function usedIn(id) {
  const found = [];
  for (const [name, label] of [['products', 'Product'], ['collections', 'Collection'], ['posts', 'Article'], ['pages', 'Page'], ['settings', 'Settings']]) {
    for await (const d of db.collection(name).find({}))
      if (JSON.stringify(d).includes(`"id":"${id}"`)) found.push(`${label}: ${d.name ?? d.title ?? 'Store settings'}`);
  }
  return found;
}

export async function deleteImage(media) {
  await Promise.all(media.widths.map((w) => rm(fileFor(media._id, w), { force: true })));
}
