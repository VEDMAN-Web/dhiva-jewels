export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const notFound = (what = 'Page') => new HttpError(404, `${what} not found.`);

export function parse(schema, data) {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const fields = {};
  for (const i of r.error.issues) fields[i.path.join('.')] ??= i.message;
  throw new HttpError(400, 'Please check the highlighted boxes.', fields);
}

export function errorHandler(err, req, res, _next) {
  if (err.code === 11000) {
    const key = Object.keys(err.keyPattern ?? { value: 1 })[0];
    const label = { slug: 'web address', sku: 'product code', from: 'old address', path: 'web address' }[key] ?? key;
    return res.status(409).json({ error: `This ${label} is already used.`, fields: { [key]: 'Already used' } });
  }
  if (err.name === 'MulterError') return res.status(400).json({ error: 'The photo is too big. The limit is 15 MB.' });
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : err.message, fields: err.fields });
}
