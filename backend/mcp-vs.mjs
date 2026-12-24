// VidyaScope MCP: one file for your existing Express + Mongoose backend.
//
// 1. Put this file in your backend folder, next to server.js / index.js / app.js.
// 2. In that folder run:  npm install @modelcontextprotocol/sdk zod
// 3. In your main file, right after  const app = express();  add this line:
//      app.use('/api/mcp', (req, res, next) => import('./mcp.mjs').then((m) => m.default(req, res, next)).catch(next));
// 4. In the backend .env add  MCP_SECRET=  followed by a random code of 32+ characters.
//    Create one with:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
// 5. Restart the backend. Check: https://YOUR-BACKEND/api/mcp/health
// 6. In Claude's connector settings add: https://YOUR-BACKEND/api/mcp/YOUR_MCP_SECRET
//    That link works like a password. Do not share it.
//
// College logins (optional), in .env, matching your User model:
//   LOGIN_ROLE=college            LOGIN_ID_FIELD=email       LOGIN_PASSWORD_FIELD=password
//   LOGIN_COLLEGE_FIELD=collegeId (user -> college)  or  COLLEGE_OWNER_FIELD=owner (college -> user)
// Passwords are saved only in private/college-logins.csv in this folder. Add "private/" to .gitignore.

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

const { ObjectId } = mongoose.Types;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LOG = 'mcp_import_batches';

function parseExtra(s) {
  try { return JSON.parse(s || '{}'); } catch { console.error('[mcp] LOGIN_EXTRA is not valid JSON, ignoring it'); return {}; }
}
const e = process.env;
const cfg = {
  collection: e.LOGIN_COLLECTION || 'users',
  idField: e.LOGIN_ID_FIELD || 'email',
  passwordField: e.LOGIN_PASSWORD_FIELD || 'password',
  roleField: e.LOGIN_ROLE_FIELD || 'role',
  role: e.LOGIN_ROLE || '',
  collegeField: e.LOGIN_COLLEGE_FIELD || '',
  ownerField: e.COLLEGE_OWNER_FIELD || '',
  nameField: e.LOGIN_NAME_FIELD || '',
  domain: e.LOGIN_EMAIL_DOMAIN ?? 'colleges.vidyascope.com',
  extra: parseExtra(e.LOGIN_EXTRA),
  enabled: Boolean(e.LOGIN_ROLE),
  file: path.resolve(HERE, e.CREDENTIALS_FILE || './private/college-logins.csv'),
};

const ALLOWED = (e.ALLOWED_COLLECTIONS || 'colleges,courses,exams,blogs')
  .split(',').map((s) => s.trim()).filter((n) => n && n !== cfg.collection);

function db() {
  if (mongoose.connection.readyState !== 1) throw new Error('The website is not connected to MongoDB right now');
  return mongoose.connection.db;
}
const col = (name) => {
  if (!ALLOWED.includes(name)) throw new Error(`Collection "${name}" is not allowed. Allowed: ${ALLOWED.join(', ')}`);
  return db().collection(name);
};
async function load(name) {
  try { const m = await import(name); return m.v2 ? m : m.default ?? m; }
  catch { throw new Error(`Package "${name}" is not installed in the backend. Run: npm install ${name}`); }
}
const loadBcrypt = () => load('bcryptjs').catch(() => load('bcrypt')).catch(() => { throw new Error('Run: npm install bcryptjs'); });
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const typeOf = (v) => v === null || v === undefined ? 'null' : Array.isArray(v) ? 'array'
  : v instanceof ObjectId ? 'objectId' : v instanceof Date ? 'date' : typeof v;

// Data being written may not contain Mongo operators or dotted keys.
function assertPlain(v) {
  if (Array.isArray(v)) return v.forEach(assertPlain);
  if (v && typeof v === 'object' && !(v instanceof Date) && !(v instanceof ObjectId)) {
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__') throw new Error(`Key not allowed: ${k}`);
      assertPlain(x);
    }
  }
}
const FILTER_OPS = new Set(['$eq', '$ne', '$in', '$nin', '$gt', '$gte', '$lt', '$lte', '$exists', '$regex', '$options', '$and', '$or']);
function assertFilter(v) {
  if (Array.isArray(v)) return v.forEach(assertFilter);
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    if (k.startsWith('$') && !FILTER_OPS.has(k)) throw new Error(`Filter operator not allowed: ${k}`);
    assertFilter(x);
  }
}
function trim(v) {
  if (typeof v === 'string') return v.length > 300 ? v.slice(0, 300) + '…' : v;
  if (Array.isArray(v)) return v.slice(0, 5).map(trim);
  if (typeOf(v) === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trim(x)]));
  return v;
}
// Field names and types seen in the existing documents.
async function fieldTypes(name) {
  const docs = await col(name).find().sort({ _id: -1 }).limit(200).toArray();
  const out = {};
  for (const d of docs) for (const [k, v] of Object.entries(d)) (out[k] ??= new Set()).add(typeOf(v));
  return out;
}
function convert(data, dates = [], ids = []) {
  const d = { ...data };
  for (const f of dates) if (d[f] != null) {
    d[f] = new Date(d[f]);
    if (isNaN(d[f])) throw new Error(`Invalid date in ${f}`);
  }
  for (const f of ids) if (d[f] != null) d[f] = Array.isArray(d[f]) ? d[f].map((x) => new ObjectId(x)) : new ObjectId(d[f]);
  return d;
}
function problems(data, types, allowNew) {
  const out = [];
  for (const [k, v] of Object.entries(data)) {
    if (k === '_id') out.push('_id cannot be set');
    else if (!types[k]) { if (!allowNew) out.push(`unknown field "${k}"`); }
    else {
      const known = [...types[k]].filter((t) => t !== 'null');
      if (v !== null && known.length && !known.includes(typeOf(v))) out.push(`"${k}" is ${typeOf(v)}, existing data uses ${known.join('/')}`);
    }
  }
  return out;
}
const byId = (s) => (/^[a-f\d]{24}$/i.test(s) ? { _id: new ObjectId(s) } : { slug: s });

const obj = z.record(z.string(), z.any());
const names = z.array(z.string()).default([]);

function buildServer() {
  const server = new McpServer({ name: 'vidyascope', version: '1.0.0' });
  const tool = (name, description, shape, fn) => server.tool(name, description, shape, async (args) => {
    try {
      return { content: [{ type: 'text', text: JSON.stringify(await fn(args), null, 2) }] };
    } catch (e) {
      return { isError: true, content: [{ type: 'text', text: e.message }] };
    }
  });

  tool('describe_schema', 'Call first. Shows allowed collections with counts, field types and one trimmed sample. Other collections are listed by name only.', {}, async () => {
    const all = (await db().listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name);
    const collections = [];
    for (const name of ALLOWED.filter((n) => all.includes(n))) {
      const types = await fieldTypes(name);
      collections.push({
        name, count: await col(name).countDocuments(),
        fields: Object.fromEntries(Object.entries(types).map(([k, v]) => [k, [...v].join('/')])),
        sample: trim(await col(name).findOne({}, { sort: { _id: -1 } })),
      });
    }
    return { collections, logins: await describeLogins(db()), notAccessible: all.filter((n) => !ALLOWED.includes(n)) };
  });

  tool('list_documents', 'List documents with optional filter, fields, sort and paging.', {
    collection: z.string(), filter: obj.default({}), fields: names,
    sort: z.record(z.string(), z.union([z.literal(1), z.literal(-1)])).default({ _id: -1 }),
    limit: z.number().int().min(1).max(200).default(50), skip: z.number().int().min(0).default(0),
  }, async ({ collection, filter, fields, sort, limit, skip }) => {
    assertFilter(filter);
    const c = col(collection);
    const projection = Object.fromEntries(fields.map((f) => [f, 1]));
    return { total: await c.countDocuments(filter), documents: await c.find(filter, { projection }).sort(sort).skip(skip).limit(limit).toArray() };
  });

  tool('get_document', 'Get one full document by _id or slug.', { collection: z.string(), id_or_slug: z.string() },
    async ({ collection, id_or_slug }) => {
      const d = await col(collection).findOne(byId(id_or_slug));
      if (!d) throw new Error('Not found');
      return d;
    });

  tool('bulk_create', 'Add up to 50 new documents (colleges, courses, exams or blogs; for blogs use name_field "title"). When college logins are configured, each new college also gets one; passwords are saved only in a private file on the server. Never overwrites: items whose slug or name already exists are skipped. insert_defaults is applied to every item and must hold the field(s) that keep it unpublished. dry_run is true by default.', {
    collection: z.string(),
    items: z.array(z.object({ data: obj, sources: z.array(z.string().url()).min(1).describe('Pages the facts came from') })).min(1).max(50),
    insert_defaults: obj.describe('e.g. {"status":"draft"}; use the real field from describe_schema'),
    name_field: z.string().default('name'),
    date_fields: names, object_id_fields: names,
    allow_new_fields: z.boolean().default(false),
    dry_run: z.boolean().default(true),
  }, async (a) => {
    const c = col(a.collection);
    if (!Object.keys(a.insert_defaults).length) throw new Error('insert_defaults must contain the draft/unpublished field');
    const types = await fieldTypes(a.collection);
    const withLogins = a.collection === 'colleges' && cfg.enabled;
    if (withLogins) await preflight(db());
    const ready = [], skipped = [], invalid = [], seen = new Set();
    for (const { data, sources } of a.items) {
      const label = data[a.name_field];
      try {
        if (typeof label !== 'string' || !label.trim()) throw new Error(`missing ${a.name_field}`);
        const merged = { ...data, ...a.insert_defaults };
        assertPlain(merged);
        const doc = convert(merged, a.date_fields, a.object_id_fields);
        const p = problems(doc, types, a.allow_new_fields);
        if (p.length) throw new Error(p.join('; '));
        const keys = [label.trim().toLowerCase(), ...(doc.slug ? ['slug:' + doc.slug] : [])];
        const or = [{ [a.name_field]: { $regex: `^\\s*${escapeRe(label.trim())}\\s*$`, $options: 'i' } }];
        if (doc.slug) or.push({ slug: doc.slug });
        if (keys.some((k) => seen.has(k)) || await c.findOne({ $or: or }, { projection: { _id: 1 } })) { skipped.push(label); continue; }
        keys.forEach((k) => seen.add(k));
        ready.push({ doc, sources, label });
      } catch (e) { invalid.push({ item: label ?? null, error: e.message }); }
    }
    if (a.dry_run) return { dry_run: true, logins_will_be_created: withLogins, would_create: ready.map((r) => r.label), skipped_existing: skipped, invalid };
    if (!ready.length) return { created: 0, skipped_existing: skipped, invalid };
    const now = new Date();
    const docs = ready.map((r) => ({ _id: new ObjectId(), createdAt: now, updatedAt: now, ...r.doc }));
    const batch_id = crypto.randomUUID();
    // Logged before inserting, so a half-finished batch can still be undone.
    await db().collection(LOG).insertOne({
      _id: batch_id, collection: a.collection, createdAt: now,
      items: docs.map((d, i) => ({ id: d._id, name: ready[i].label, sources: ready[i].sources })),
    });
    let created = docs.length; const failed = [];
    try { await c.insertMany(docs, { ordered: false }); }
    catch (e) {
      created = e.result?.insertedCount ?? 0;
      for (const w of [].concat(e.writeErrors ?? [])) failed.push({ item: ready[w.index]?.label, error: w.errmsg });
      if (!failed.length) failed.push({ error: e.message });
    }
    let login_results;
    if (withLogins) {
      const saved = await c.find({ _id: { $in: docs.map((d) => d._id) } }).toArray();
      login_results = await createLogins(db(), saved, a.name_field);
      await db().collection(LOG).updateOne({ _id: batch_id }, { $set: { logins: login_results.created } });
    }
    return { batch_id, created, skipped_existing: skipped, invalid, failed, logins: login_results };
  });

  tool('create_college_logins', 'Create logins for colleges already on the site (by _id or slug). Returns login IDs only; passwords are saved in a private file on the server.', {
    colleges: z.array(z.string()).min(1).max(50),
  }, async ({ colleges }) => {
    const found = [], not_found = [];
    for (const s of new Set(colleges)) { const d = await col('colleges').findOne(byId(s)); d ? found.push(d) : not_found.push(s); }
    return { ...await createLogins(db(), found), not_found };
  });

  tool('update_document', 'Change only the given fields of one document (by _id or slug). Returns the old values.', {
    collection: z.string(), id_or_slug: z.string(), set: obj,
    date_fields: names, object_id_fields: names, allow_new_fields: z.boolean().default(false),
  }, async (a) => {
    assertPlain(a.set);
    const set = convert(a.set, a.date_fields, a.object_id_fields);
    const p = problems(set, await fieldTypes(a.collection), a.allow_new_fields);
    if (p.length) throw new Error(p.join('; '));
    const old = await col(a.collection).findOne(byId(a.id_or_slug));
    if (old) await col(a.collection).updateOne({ _id: old._id }, { $set: { ...set, updatedAt: new Date() } });
    if (!old) throw new Error('Not found');
    return { updated: old._id, previous: Object.fromEntries(Object.keys(set).map((k) => [k, old[k] ?? null])) };
  });

  tool('list_batches', 'List import batches with their items and sources.', { limit: z.number().int().min(1).max(50).default(10) },
    async ({ limit }) => db().collection(LOG).find().sort({ createdAt: -1 }).limit(limit).toArray());

  tool('update_batch', 'Set the same fields on every document of one import batch, e.g. to publish it after review.', {
    batch_id: z.string(), set: obj,
  }, async ({ batch_id, set }) => {
    const b = await db().collection(LOG).findOne({ _id: batch_id });
    if (!b) throw new Error('Batch not found');
    assertPlain(set);
    const p = problems(set, await fieldTypes(b.collection), false);
    if (p.length) throw new Error(p.join('; '));
    const r = await col(b.collection).updateMany({ _id: { $in: b.items.map((i) => i.id) } }, { $set: { ...set, updatedAt: new Date() } });
    return { matched: r.matchedCount, modified: r.modifiedCount };
  });

  tool('undo_batch', 'Permanently delete documents created by one import batch, with the logins made for them. Documents edited since the import are kept.', {
    batch_id: z.string(), confirm: z.literal(true),
  }, async ({ batch_id }) => {
    const b = await db().collection(LOG).findOne({ _id: batch_id });
    if (!b) throw new Error('Batch not found');
    const _id = { $in: b.items.map((i) => i.id) };
    const r = await col(b.collection).deleteMany({ _id, updatedAt: b.createdAt });
    const left = new Set((await col(b.collection).find({ _id }).toArray()).map((d) => String(d._id)));
    const userIds = (b.logins ?? []).filter((l) => !left.has(String(l.collegeId))).map((l) => l.userId);
    const u = userIds.length ? await db().collection(cfg.collection).deleteMany({ _id: { $in: userIds } }) : { deletedCount: 0 };
    return { deleted: r.deletedCount, logins_deleted: u.deletedCount, kept_because_edited: await col(b.collection).countDocuments({ _id }) };
  });

  tool('upload_image', 'Upload an openly licensed or permitted image to Cloudinary from an https URL. Returns secure_url.', {
    url: z.string().url().startsWith('https://'), folder: z.string().default('vidyascope/colleges').describe('Use vidyascope/blogs for blog images'),
    license: z.string().min(2).describe('e.g. CC BY-SA 4.0, or permission from the college'), credit: z.string().min(2),
  }, async ({ url, folder, license, credit }) => {
    const { v2: cloudinary } = await load('cloudinary');
    // Uses the site's own Cloudinary setup when it already has one.
    const env = process.env;
    const auth = {
      cloud_name: env.CLOUDINARY_CLOUD_NAME || env.CLOUDINARY_NAME || env.CLOUD_NAME || cloudinary.config().cloud_name,
      api_key: env.CLOUDINARY_API_KEY || env.CLOUD_API_KEY || cloudinary.config().api_key,
      api_secret: env.CLOUDINARY_API_SECRET || env.CLOUD_API_SECRET || cloudinary.config().api_secret,
    };
    if (!auth.cloud_name || !auth.api_key || !auth.api_secret) throw new Error('Cloudinary is not configured on the server');
    try {
      const r = await cloudinary.uploader.upload(url, { ...auth, folder, resource_type: 'image', context: { license, credit, source: url } });
      return { secure_url: r.secure_url, public_id: r.public_id, width: r.width, height: r.height, license, credit };
    } catch (e) { throw new Error(e.message || e.error?.message || 'Cloudinary upload failed'); }
  });

  return server;
}

// ---- College logins ----
// Field names, types and role names only; never user values.
async function describeLogins(db) {
  const docs = await db.collection(cfg.collection).find().sort({ _id: -1 }).limit(200).toArray();
  const fields = {}, roles = new Set(), linked = {};
  for (const d of docs) {
    for (const [k, v] of Object.entries(d)) (fields[k] ??= new Set()).add(typeOf(v));
    if (d[cfg.roleField]) roles.add(String(d[cfg.roleField]));
  }
  for (const [k, v] of Object.entries(fields)) linked[k] = [...v].join('/');
  const hash = docs.map((d) => d[cfg.passwordField]).find((v) => typeof v === 'string') ?? '';
  return { enabled: cfg.enabled, collection: cfg.collection, fields: linked, roles: [...roles], passwordHash: /^\$2[aby]\$\d\d\$/.test(hash) ? 'bcrypt' : hash ? 'not bcrypt' : 'unknown' };
}

// Checks the configuration against real users before anything is created.
async function preflight(db) {
  if (!cfg.enabled) throw new Error('College logins are off. Set LOGIN_ROLE in the backend .env');
  if (/admin|super|owner|root/i.test(cfg.role) && process.env.LOGIN_ROLE_CONFIRMED !== cfg.role) throw new Error(`LOGIN_ROLE "${cfg.role}" looks like an admin role. If it is limited to one college, also set LOGIN_ROLE_CONFIRMED=${cfg.role}`);
  if (!cfg.collegeField && !cfg.ownerField) throw new Error('Set LOGIN_COLLEGE_FIELD or COLLEGE_OWNER_FIELD so each login is linked to its college');
  await loadBcrypt();
  const users = await db.collection(cfg.collection).find({ [cfg.passwordField]: { $exists: true } }).limit(200).toArray();
  if (!users.length) throw new Error(`No existing user with "${cfg.passwordField}" in "${cfg.collection}" to compare with. Check the LOGIN_ settings`);
  const has = (f) => users.some((u) => f in u);
  const missing = [cfg.idField, cfg.roleField, cfg.collegeField, cfg.nameField, ...Object.keys(cfg.extra)].filter((f) => f && !has(f));
  if (missing.length) throw new Error(`Login fields not found on existing users: ${missing.join(', ')}. Check the LOGIN_ settings`);
  if (!users.some((u) => u[cfg.roleField] === cfg.role)) throw new Error(`No existing user has role "${cfg.role}". Create one college user on the website first`);
  const m = users.map((u) => /^\$2[aby]\$(\d\d)\$/.exec(u[cfg.passwordField])).find(Boolean);
  if (!m) throw new Error('Existing passwords are not bcrypt, so new logins would not work');
  const link = cfg.collegeField ? users.map((u) => u[cfg.collegeField]).find((v) => v != null) : null;
  return { rounds: Math.max(10, Number(m[1])), linkAsString: typeof link === 'string' };
}

const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
const csv = (s) => `"${String(s).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

async function save(row) {
  await fs.mkdir(path.dirname(cfg.file), { recursive: true, mode: 0o700 });
  const isNew = !(await fs.stat(cfg.file).catch(() => null));
  await fs.appendFile(cfg.file, (isNew ? 'college,login_id,password,created_at\n' : '') + row.map(csv).join(',') + '\n', { mode: 0o600 });
}

async function createLogins(db, colleges, nameField = 'name') {
  const { rounds, linkAsString } = await preflight(db);
  const bcrypt = await loadBcrypt();
  const users = db.collection(cfg.collection);
  const created = [], skipped = [], failed = [];
  for (const c of colleges) {
    const college = c[nameField];
    try {
      const link = linkAsString ? c._id.toHexString() : c._id;
      if (cfg.collegeField && await users.findOne({ [cfg.collegeField]: link, [cfg.roleField]: cfg.role })) { skipped.push({ college, reason: 'already has a login' }); continue; }
      if (cfg.ownerField && c[cfg.ownerField]) { skipped.push({ college, reason: 'already has an owner' }); continue; }
      const loginId = slugify(c.slug || college) + (cfg.domain ? '@' + cfg.domain : '');
      if (await users.findOne({ [cfg.idField]: loginId })) { skipped.push({ college, reason: `login ID ${loginId} is taken` }); continue; }
      const password = crypto.randomBytes(12).toString('base64url');
      const now = new Date();
      const user = {
        _id: new ObjectId(), ...cfg.extra, [cfg.idField]: loginId, [cfg.passwordField]: await bcrypt.hash(password, rounds),
        [cfg.roleField]: cfg.role, ...(cfg.collegeField && { [cfg.collegeField]: link }), ...(cfg.nameField && { [cfg.nameField]: college }),
        createdAt: now, updatedAt: now,
      };
      await save([college, loginId, password, now.toISOString()]); // saved first so a password is never lost
      await users.insertOne(user);
      // updatedAt is left alone so undo_batch does not treat this as an edit.
      if (cfg.ownerField) await db.collection('colleges').updateOne({ _id: c._id }, { $set: { [cfg.ownerField]: user._id } });
      created.push({ college, login_id: loginId, collegeId: c._id, userId: user._id });
    } catch (err) { failed.push({ college, error: err.message }); }
  }
  return { created, skipped, failed };
}

const hash = (s) => crypto.createHash('sha256').update(s).digest();
const router = express.Router();
router.get('/health', (_req, res) => res.json({ ok: true, secret_set: (e.MCP_SECRET || '').length >= 32, database: mongoose.connection.readyState === 1 }));
router.use('/:secret', (req, res, next) => {
  const secret = e.MCP_SECRET || '';
  if (secret.length < 32) return res.status(503).json({ error: 'MCP_SECRET is missing or shorter than 32 characters' });
  return crypto.timingSafeEqual(hash(req.params.secret), hash(secret)) ? next() : res.status(404).end();
});
router.post('/:secret', express.json({ limit: '5mb' }), async (req, res) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => { transport.close(); server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error('[mcp]', err.message);
    if (!res.headersSent) res.status(500).end();
  }
});
router.all('/:secret', (_req, res) => res.status(405).end());

export default router;
