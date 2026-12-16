import express from 'express';
import { config } from './config.js';
import { db } from './db.js';
import { errorHandler } from './http.js';
import { serveImage } from './media.js';
import { serveShare } from './share.js';
import { router as publicRoutes } from './public.js';
import { router as adminRoutes } from './admin.js';

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': req.path.startsWith('/media/') ? 'all' : 'noindex' });
  const origin = req.get('origin');
  if (origin && config.storeOrigins.includes(origin)) res.set({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'GET,POST' });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '1mb' }));
app.get('/health', async (req, res) => { await db.command({ ping: 1 }); res.json({ ok: true }); });
app.get('/media/share/:file', serveShare);
app.get('/media/:file', serveImage);
app.use('/admin', adminRoutes);
app.use(publicRoutes);
app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use(errorHandler);
