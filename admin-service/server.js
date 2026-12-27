'use strict';
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const OWNER = process.env.GH_OWNER || 'mulhamelfaki121-cmd';
const REPO = process.env.GH_REPO || 'nexus-website';
const BRANCH = process.env.GH_BRANCH || 'main';
const TOKEN = process.env.GITHUB_TOKEN || '';
const PASSWORD = process.env.ADMIN_PASSWORD || '';
const API = 'https://api.github.com';
const PRODUCTS = ['business-retail', 'erp', 'hotel', 'companies', 'organization'];
const MAX_BODY = 100 * 1024 * 1024;

const SESSION_KEY = PASSWORD ? crypto.scryptSync(PASSWORD, 'nexus-admin-session', 32) : crypto.randomBytes(32);
const PASS_HASH = PASSWORD ? crypto.scryptSync(PASSWORD, 'nexus-admin-login', 32) : null;
const SESSION_MS = 12 * 60 * 60 * 1000;

const fails = new Map();
function rateBlocked(ip) {
  const rec = fails.get(ip);
  if (!rec) return false;
  if (rec.until && rec.until > Date.now()) return true;
  if (rec.until && rec.until <= Date.now()) fails.delete(ip);
  return false;
}
function noteFail(ip) {
  const rec = fails.get(ip) || { count: 0, until: 0 };
  rec.count += 1;
  if (rec.count >= 5) { rec.until = Date.now() + 15 * 60 * 1000; rec.count = 0; }
  fails.set(ip, rec);
}
function clearFails(ip) { fails.delete(ip); }

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const mac = crypto.createHmac('sha256', SESSION_KEY).update(body).digest('base64url');
  return body + '.' + mac;
}
function verify(cookie) {
  if (!cookie || cookie.indexOf('.') < 0) return null;
  const [body, mac] = cookie.split('.');
  const want = crypto.createHmac('sha256', SESSION_KEY).update(body).digest('base64url');
  if (mac.length !== want.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(want))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (e) { return null; }
}
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function ghHeaders() {
  return { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + TOKEN, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'nexus-admin' };
}
async function gh(pathname, opts) {
  const res = await fetch(API + pathname, Object.assign({ headers: ghHeaders() }, opts || {}));
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) {}
  return { status: res.status, ok: res.ok, data: data, text: text };
}
async function listFiles() {
  const r = await gh('/repos/' + OWNER + '/' + REPO + '/contents/downloads?ref=' + encodeURIComponent(BRANCH));
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(ghError(r));
  return Array.isArray(r.data) ? r.data.filter((x) => x.type === 'file') : [];
}
function ghError(r) {
  if (r.status === 401) return 'github_token_rejected';
  if (r.status === 403) return /rate limit/i.test(r.text) ? 'github_rate_limited' : 'github_token_forbidden';
  const m = r.data && r.data.message ? r.data.message : ('github_' + r.status);
  return m;
}
async function readManifest() {
  const r = await gh('/repos/' + OWNER + '/' + REPO + '/contents/downloads/manifest.json?ref=' + encodeURIComponent(BRANCH));
  if (!r.ok) return null;
  try { return JSON.parse(Buffer.from(r.data.content || '', 'base64').toString('utf8')); } catch (e) { return null; }
}
async function existingSha(name) {
  const r = await gh('/repos/' + OWNER + '/' + REPO + '/contents/downloads/' + encodeURIComponent(name) + '?ref=' + encodeURIComponent(BRANCH));
  return r.ok && r.data && r.data.sha ? r.data.sha : null;
}
async function putFile(name, base64, message, sha) {
  const body = { message: message, content: base64, branch: BRANCH };
  if (sha) body.sha = sha;
  const r = await gh('/repos/' + OWNER + '/' + REPO + '/contents/downloads/' + encodeURIComponent(name), {
    method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()), body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error(ghError(r));
  return r.data;
}
async function writeManifest(rows, assign) {
  const prev = await readManifest();
  const map = {};
  ((prev && prev.files) || []).forEach((f) => { if (f && f.name) map[f.name] = f.product || ''; });
  if (assign && assign.name) map[assign.name] = PRODUCTS.indexOf(assign.product) >= 0 ? assign.product : '';
  const files = rows.filter((f) => /\.(exe|msi|zip)$/i.test(f.name)).map((f) => {
    const prevEntry = prev && (prev.files || []).find((x) => x && x.name === f.name) || {};
    const entry = { name: f.name, size: f.size, product: map[f.name] || '' };
    const sha = (assign && assign.name === f.name && assign.sha256) ? assign.sha256 : (prevEntry.sha256 || '');
    if (sha) entry.sha256 = sha;
    return entry;
  });
  const doc = { updated: new Date().toISOString(), files: files };
  await putFile('manifest.json', Buffer.from(JSON.stringify(doc, null, 1) + '\n').toString('base64'), 'Update the download list', await existingSha('manifest.json'));
  return doc;
}
function send(res, code, body, headers) {
  const h = Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, SECURITY, headers || {});
  res.writeHead(code, h);
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
function clientIp(req) {
  const f = req.headers['x-forwarded-for'];
  return (f ? String(f).split(',')[0].trim() : (req.socket.remoteAddress || '')).slice(0, 60);
}
const PAGE = fs.readFileSync(path.join(__dirname, 'panel.html'), 'utf8');
const PANEL_CSS = fs.readFileSync(path.join(__dirname, 'panel.css'), 'utf8');
const PANEL_JS = fs.readFileSync(path.join(__dirname, 'panel.js'), 'utf8');
const EMBLEM = fs.readFileSync(path.join(__dirname, 'emblem.webp'));
const SITE = 'https://nexus-technology.onrender.com';
const SECURITY = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' " + SITE + "; img-src 'self' " + SITE + " data:; font-src 'self' " + SITE + " data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
const SETUP = fs.readFileSync(path.join(__dirname, 'setup.html'), 'utf8');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'https://x');
  const p = url.pathname;
  try {
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) { send(res, 200, PAGE, { 'Content-Type': 'text/html; charset=utf-8' }); return; }
    if (req.method === 'GET' && (p === '/emblem.webp' || p === '/favicon.ico')) { send(res, 200, EMBLEM, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' }); return; }
    if (req.method === 'GET' && p === '/panel.css') { send(res, 200, PANEL_CSS, { 'Content-Type': 'text/css; charset=utf-8' }); return; }
    if (req.method === 'GET' && p === '/panel.js') { send(res, 200, PANEL_JS, { 'Content-Type': 'application/javascript; charset=utf-8' }); return; }
    if (req.method === 'GET' && p === '/setup') { send(res, 200, SETUP, { 'Content-Type': 'text/html; charset=utf-8' }); return; }
    if (req.method === 'GET' && p === '/health') { send(res, 200, { ok: true, token: TOKEN ? 'set' : 'missing', password: PASSWORD ? 'set' : 'missing' }); return; }

    if (req.method === 'POST' && p === '/api/login') {
      const ip = clientIp(req);
      if (rateBlocked(ip)) { send(res, 429, { error: 'locked' }); return; }
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      if (!PASS_HASH) { send(res, 503, { error: 'no_password' }); return; }
      const given = crypto.scryptSync(String(body.password || ''), 'nexus-admin-login', 32);
      if (!crypto.timingSafeEqual(given, PASS_HASH)) { noteFail(ip); send(res, 401, { error: 'bad_password' }); return; }
      clearFails(ip);
      const csrf = crypto.randomBytes(18).toString('base64url');
      const cookie = sign({ exp: Date.now() + SESSION_MS, csrf: csrf });
      send(res, 200, { ok: true, csrf: csrf }, { 'Set-Cookie': 'nx_admin=' + cookie + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + Math.floor(SESSION_MS / 1000) });
      return;
    }

    const sess = verify(cookies(req).nx_admin);
    const needAuth = p.startsWith('/api/') && p !== '/api/login';
    if (needAuth && !sess) { send(res, 401, { error: 'not_signed_in' }); return; }
    if (needAuth && req.method !== 'GET') {
      const h = req.headers['x-csrf'];
      if (!h || h !== sess.csrf) { send(res, 403, { error: 'csrf' }); return; }
    }

    if (req.method === 'GET' && p === '/api/state') {
      if (!TOKEN) { send(res, 503, { error: 'no_token' }); return; }
      const rows = await listFiles();
      const man = await readManifest();
      const map = {};
      ((man && man.files) || []).forEach((f) => { if (f && f.name) map[f.name] = f.product || ''; });
      send(res, 200, {
        csrf: sess.csrf, repo: OWNER + '/' + REPO, branch: BRANCH, products: PRODUCTS,
        files: rows.map((f) => ({ name: f.name, size: f.size, sha: (f.sha || '').slice(0, 8), product: map[f.name] || '' })),
        manifestUpdated: man ? man.updated : null
      });
      return;
    }

    if (req.method === 'POST' && p === '/api/upload') {
      if (!TOKEN) { send(res, 503, { error: 'no_token' }); return; }
      const name = decodeURIComponent(req.headers['x-filename'] || '');
      const product = String(url.searchParams.get('product') || '');
      if (!name || /[\/\\]/.test(name)) { send(res, 400, { error: 'bad_name' }); return; }
      const buf = await readBody(req);
      const digest = crypto.createHash('sha256').update(buf).digest('hex');
      if (!buf.length) { send(res, 400, { error: 'empty' }); return; }
      const sha = await existingSha(name);
      await putFile(name, buf.toString('base64'), 'Upload ' + name, sha);
      const rows = await listFiles();
      const doc = await writeManifest(rows, { name: name, product: product, sha256: digest });
      send(res, 200, { ok: true, name: name, bytes: buf.length, sha256: digest, manifest: doc });
      return;
    }

    if (req.method === 'POST' && p === '/api/product') {
      if (!TOKEN) { send(res, 503, { error: 'no_token' }); return; }
      const body = JSON.parse((await readBody(req)).toString('utf8') || '{}');
      if (!body.name) { send(res, 400, { error: 'bad_name' }); return; }
      const rows = await listFiles();
      const doc = await writeManifest(rows, { name: body.name, product: body.product });
      send(res, 200, { ok: true, manifest: doc });
      return;
    }

    if (req.method === 'DELETE' && p === '/api/file') {
      if (!TOKEN) { send(res, 503, { error: 'no_token' }); return; }
      const name = String(url.searchParams.get('name') || '');
      if (!name) { send(res, 400, { error: 'bad_name' }); return; }
      const sha = await existingSha(name);
      if (!sha) { send(res, 404, { error: 'not_found' }); return; }
      const r = await gh('/repos/' + OWNER + '/' + REPO + '/contents/downloads/' + encodeURIComponent(name), {
        method: 'DELETE', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHeaders()),
        body: JSON.stringify({ message: 'Delete ' + name, sha: sha, branch: BRANCH })
      });
      if (!r.ok) { send(res, 502, { error: ghError(r) }); return; }
      try { const rows = (await listFiles()).filter((f) => f.name !== name); await writeManifest(rows); } catch (e) {}
      send(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && p === '/api/logout') {
      send(res, 200, { ok: true }, { 'Set-Cookie': 'nx_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
      return;
    }

    send(res, 404, { error: 'not_found' });
  } catch (e) {
    const msg = String(e && e.message || e);
    send(res, msg === 'too_large' ? 413 : 500, { error: msg === 'too_large' ? 'too_large' : 'server_error', detail: msg.slice(0, 200) });
  }
});
server.listen(PORT, () => console.log('nexus admin on ' + PORT + ' token=' + (TOKEN ? 'set' : 'missing')));
