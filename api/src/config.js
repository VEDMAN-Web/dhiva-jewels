const need = (key, fallback) => {
  const v = process.env[key] ?? fallback;
  if (v === undefined) throw new Error(`Missing environment value: ${key}`);
  return v;
};
const prod = process.env.NODE_ENV === 'production';

export const config = {
  prod,
  port: Number(need('PORT', 4000)),
  host: need('HOST', prod ? '127.0.0.1' : '0.0.0.0'),
  mongoUrl: need('MONGO_URL', prod ? undefined : 'mongodb://127.0.0.1:27117'),
  dbName: need('DB_NAME', 'dhiva'),
  mediaDir: need('MEDIA_DIR', prod ? undefined : './media'),
  storeOrigins: need('STORE_ORIGINS', prod ? undefined : 'http://localhost:3000').split(',').map((s) => s.trim()),
  storeUrl: need('STORE_URL', prod ? undefined : 'http://localhost:3000'),
  revalidateSecret: need('REVALIDATE_SECRET', prod ? undefined : 'dev-secret'),
};
