#!/usr/bin/env node
/**
 * Builds src/features/docs/components/collection.generated.ts from the API collection in
 * api.pphat.me/doc/collections/api-pphat-me, so the landing page lists real requests.
 *
 *   pnpm docs:home [path/to/api.pphat.me]   (default: ../api.pphat.me)
 *
 * - Requests, descriptions, query params and bodies come from the *.request.yaml files.
 * - Access level (public / optional / auth / admin) comes from the route code
 *   (authGuard, requireAdmin, optionalAuth), not from the collection, because the
 *   collection's Authorization headers are not a reliable signal.
 * - Example responses are taken ONLY from EXAMPLE_ALLOW (public endpoints), and every
 *   body is redacted (real emails, password/token/secret/hash fields) as a second guard:
 *   some auth examples in the collection hold real account data.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// The collection and route sources live in the api.pphat.me checkout; pass its path as the
// first argument or API_REPO, else it is looked for next to this project.
const API_REPO = process.argv[2] ?? process.env.API_REPO ?? join(ROOT, '../api.pphat.me');
const COLLECTION = join(API_REPO, 'doc/collections/api-pphat-me');
const MODULES = join(API_REPO, 'apps/modules');
if (!existsSync(COLLECTION)) throw new Error(`api.pphat.me collection not found at ${COLLECTION}: pass the repo path`);
const OUT = join(ROOT, 'src/features/docs/components/collection.generated.ts');
const BASE_URL = 'https://api.pphat.me';

/** Features shown on the page, in order. `featured` is shown as the worked example. */
const FEATURES = [
    { folder: 'Articles', title: 'Articles', blurb: 'Published writing with tags, reactions, comments and view stats.', featured: 'Core/Get Article by Slug or ID' },
    { folder: 'Projects', title: 'Projects', blurb: 'Portfolio projects with long-form details, tags and ordering.', featured: 'Core/Get Project by Slug' },
    { folder: 'Experiences', title: 'Experiences', blurb: 'Work history, grouped by company into a resume timeline.', featured: 'Get Resume Timeline' },
    { folder: 'Services', title: 'Services', blurb: 'Services offered, with a section header and ordering.', featured: 'List Public Services' },
    { folder: 'FAQs', title: 'FAQs', blurb: 'Questions and answers, looked up by id or slug.', featured: 'List Public FAQs' },
    { folder: 'Gallery', title: 'Gallery', blurb: 'Images with public and featured flags.', featured: 'List Public Gallery' },
    { folder: 'Contact', title: 'Contact', blurb: 'The contact form, rate-limited and validated.', featured: 'Submit Contact Form' },
    { folder: 'Auth', title: 'Auth', blurb: 'Email, GitHub and Google sign-in, tokens and SSO API keys.', featured: 'GitHub/Login with GitHub' },
    { folder: 'LLMs txt', title: 'llms.txt', blurb: 'Plain-text twins of public pages for language models.', featured: 'Site Index llms.txt' },
];

/** Requests whose example response may be published (all public, no account data). */
const EXAMPLE_ALLOW = new Set([
    'Articles/Core/Get Article by Slug or ID',
    'Experiences/Get Resume Timeline',
    'Contact/Submit Contact Form',
]);

const MAX_EXAMPLE_LINES = 24;

/**
 * Routes that check the token inside the controller instead of with a guard,
 * so the route code alone reads as public.
 */
const ACCESS_OVERRIDES = { 'GET /v1/api/auth/me': 'auth' };

/** Demo requests in the collection that are not endpoints of their own. */
const SKIP = (name) => /\(example\)/i.test(name);

/* ------------------------------------------------------ tiny YAML reader -- */
// Enough YAML for the collection files: maps, lists of maps, block scalars,
// quoted and plain scalars. Not a general-purpose parser.

function parseYaml(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    let i = 0;
    const indentOf = (l) => l.match(/^ */)[0].length;
    const blank = (l) => /^\s*(#.*)?$/.test(l);

    const scalar = (raw) => {
        const v = raw.trim();
        if (v === '') return '';
        if (/^".*"$/.test(v)) return JSON.parse(v);
        if (/^'.*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
        if (v === 'true' || v === 'false') return v === 'true';
        if (v === 'null' || v === '~') return null;
        if (v === '[]') return [];
        if (v === '{}') return {};
        if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
        return v;
    };

    const block = (parent) => {
        const out = [];
        let base = null;
        while (i < lines.length) {
            const l = lines[i];
            if (l.trim() === '') { out.push(''); i++; continue; }
            const n = indentOf(l);
            if (n <= parent) break;
            if (base === null) base = n;
            out.push(l.slice(base));
            i++;
        }
        while (out.length && out[out.length - 1] === '') out.pop();
        return out.join('\n');
    };

    const map = (ind) => {
        const obj = {};
        while (i < lines.length) {
            if (blank(lines[i])) { i++; continue; }
            const n = indentOf(lines[i]);
            if (n < ind) break;
            const m = lines[i].slice(n).match(/^("[^"]*"|[^:]+):(?:\s+(.*))?$/);
            if (!m || n > ind) { i++; continue; }
            const key = m[1].startsWith('"') ? JSON.parse(m[1]) : m[1].trim();
            const rest = m[2] ?? '';
            i++;
            if (/^[|>][-+]?$/.test(rest.trim())) obj[key] = block(n);
            else if (rest.trim() === '') obj[key] = node(n);
            else obj[key] = scalar(rest);
        }
        return obj;
    };

    const node = (parent) => {
        while (i < lines.length && blank(lines[i])) i++;
        if (i >= lines.length) return null;
        const n = indentOf(lines[i]);
        if (n <= parent) return null;
        if (!lines[i].slice(n).startsWith('- ')) return map(n);
        const list = [];
        while (i < lines.length) {
            if (blank(lines[i])) { i++; continue; }
            const k = indentOf(lines[i]);
            if (k !== n || !lines[i].slice(k).startsWith('- ')) break;
            const rest = lines[i].slice(k + 2);
            if (/^("[^"]*"|[^:\s][^:]*):(\s|$)/.test(rest)) {
                lines[i] = ' '.repeat(k + 2) + rest;
                list.push(map(k + 2));
            } else {
                list.push(scalar(rest));
                i++;
            }
        }
        return list;
    };

    return map(0);
}

const readYaml = (file) => parseYaml(readFileSync(file, 'utf8'));

/* --------------------------------------------------------- route access -- */

function walk(dir, test) {
    return readdirSync(dir).flatMap((name) => {
        const p = join(dir, name);
        return statSync(p).isDirectory() ? walk(p, test) : test(name) ? [p] : [];
    });
}

function readRoutes() {
    const routes = [];
    for (const file of walk(MODULES, (n) => /\.routes?\.ts$/.test(n))) {
        const src = readFileSync(file, 'utf8');
        const re = /\.(get|post|put|patch|delete)\(\s*'([^']+)'/g;
        let m;
        while ((m = re.exec(src))) {
            let tail = src.slice(re.lastIndex, re.lastIndex + 400);
            const stops = ['=>', 'Controller.', ');'].map((s) => tail.indexOf(s)).filter((x) => x >= 0);
            if (stops.length) tail = tail.slice(0, Math.min(...stops));
            const access = /\brequireAdmin\b/.test(tail) ? 'admin'
                : /\b(authGuard|sseAuthGuard)\b/.test(tail) ? 'auth'
                : /\boptionalAuth\b/.test(tail) ? 'optional'
                : 'public';
            routes.push({ method: m[1].toUpperCase(), segs: m[2].split('/').filter(Boolean), access });
        }
    }
    return routes;
}

function accessFor(routes, method, path) {
    const segs = path.split('/').filter(Boolean);
    let best = null;
    let bestScore = -1;
    for (const r of routes) {
        if (r.method !== method || r.segs.length !== segs.length) continue;
        let score = 0;
        let ok = true;
        for (let k = 0; k < segs.length; k++) {
            const a = r.segs[k];
            const b = segs[k];
            if (a === b) score += 3;
            else if (a.startsWith(':') && b.startsWith(':')) score += 2;
            else if (a.startsWith(':') || b.startsWith(':')) score += 1;
            else { ok = false; break; }
        }
        if (ok && score > bestScore) { best = r; bestScore = score; }
    }
    return best?.access ?? null;
}

/* ---------------------------------------------------------------- helpers -- */

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/** Mask anything that could be account data before it is published. */
function redact(text) {
    return text
        .replace(EMAIL, (e) => (/@example\.(com|org)$/i.test(e) ? e : 'user@example.com'))
        .replace(/("[^"]*(password|secret|token|hash|provider_id)[^"]*"\s*:\s*)"[^"]*"/gi, '$1"<redacted>"')
        // ids that point at a real account (owner, user, author) become a placeholder
        .replace(/("[^"]*(owner|user|author)[^"]*"\s*:\s*)"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"/gi, '$1"00000000-0000-4000-8000-000000000000"');
}

function firstSentence(desc) {
    if (!desc) return '';
    const line = String(desc).split('\n').find((l) => l.trim()) ?? '';
    const clean = line.replace(/`/g, '').replace(/\*\*/g, '').trim();
    const cut = clean.match(/^(.+?[.!?])(\s|$)/)?.[1] ?? clean;
    return cut.length > 120 ? cut.slice(0, 117).trimEnd() + '…' : cut;
}

function headersOf(h) {
    if (!h) return [];
    if (Array.isArray(h)) return h.map((x) => ({ key: x.key, value: String(x.value ?? '') }));
    return Object.entries(h).map(([key, value]) => ({ key, value: String(value) }));
}

function orderOf(dir) {
    const def = join(dir, '.resources/definition.yaml');
    return existsSync(def) ? Number(readYaml(def).order ?? 0) : 0;
}

/** Requests in a feature folder, depth-first, in collection order. */
function requestsIn(dir) {
    const entries = readdirSync(dir).filter((n) => !n.startsWith('.'));
    const items = entries.map((name) => {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) return { order: orderOf(p), list: requestsIn(p) };
        if (!name.endsWith('.request.yaml')) return null;
        return { order: Number(readYaml(p).order ?? 0), list: [p] };
    }).filter(Boolean);
    items.sort((a, b) => a.order - b.order);
    return items.flatMap((x) => x.list);
}

function exampleFor(file) {
    const req = readYaml(file);
    if (!req.examples) return null;
    const dir = join(dirname(file), req.examples.replace(/^\.\//, ''));
    if (!existsSync(dir)) return null;
    const ex = readdirSync(dir).filter((n) => n.endsWith('.example.yaml')).sort()[0];
    if (!ex) return null;
    const y = readYaml(join(dir, ex));
    const body = y.response?.body?.content;
    if (!body) return null;
    let text = redact(String(body));
    try { text = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON: keep as written */ }
    let lines = text.split('\n');
    const truncated = lines.length > MAX_EXAMPLE_LINES;
    if (truncated) lines = [...lines.slice(0, MAX_EXAMPLE_LINES), '  …'];
    return { status: Number(y.response.statusCode), statusText: String(y.response.statusText ?? ''), body: lines.join('\n'), truncated };
}

/* ------------------------------------------------------------------ build -- */

const vars = readYaml(join(COLLECTION, '.resources/definition.yaml')).variables ?? {};
const fill = (s) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (k === 'baseUrl' ? BASE_URL : k === 'token' ? '$TOKEN' : vars[k] || `<${k}>`));
const routes = readRoutes();
let total = 0;
const unmatched = [];

const features = FEATURES.map((f) => {
    const dir = join(COLLECTION, f.folder);
    const files = requestsIn(dir).filter((file) => !SKIP(basename(file)));
    total += files.length;

    const requests = files.map((file) => {
        const y = readYaml(file);
        const rel = relative(dir, file).replace(/\.request\.yaml$/, '');
        const rawPath = String(y.url).replace('{{baseUrl}}', '').split('?')[0];
        const path = rawPath.replace(/\{\{(\w+)\}\}/g, ':$1');
        const method = String(y.method).toUpperCase();
        const access = ACCESS_OVERRIDES[`${method} ${path}`] ?? accessFor(routes, method, path);
        if (!access) unmatched.push(`${method} ${path}`);
        return { key: rel, name: basename(rel), method, path, summary: firstSentence(y.description), access: access ?? 'auth' };
    });

    const featuredFile = join(dir, `${f.featured}.request.yaml`);
    if (!existsSync(featuredFile)) throw new Error(`featured request not found: ${f.folder}/${f.featured}`);
    const fy = readYaml(featuredFile);
    const headers = headersOf(fy.headers).filter((h) => h.key.toLowerCase() !== 'authorization');
    const fReq = requests.find((r) => r.key === f.featured);
    const featured = {
        name: basename(f.featured),
        method: fReq.method,
        url: fill(String(fy.url)),
        access: fReq.access,
        summary: firstSentence(fy.description),
        headers: headers.map((h) => ({ key: h.key, value: fill(h.value) })),
        query: (Array.isArray(fy.queryParams) ? fy.queryParams : []).map((q) => ({ key: q.key, value: String(q.value ?? ''), note: firstSentence(q.description) })),
        body: fy.body?.content ? redact(String(fy.body.content)) : null,
        example: EXAMPLE_ALLOW.has(`${f.folder}/${f.featured}`) ? exampleFor(featuredFile) : null,
    };

    return { id: f.folder.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title: f.title, blurb: f.blurb, requests, featured };
});

const allRequests = walk(COLLECTION, (n) => n.endsWith('.request.yaml')).length;

const banner = `/**
 * GENERATED by scripts/gen-home-collection.mjs from doc/collections/api-pphat-me.
 * Do not edit by hand: run \`npm run docs:home\` after changing the collection or routes.
 */
`;
const types = `
export type Access = 'public' | 'optional' | 'auth' | 'admin';

export interface CollectionRequest {
    key: string;
    name: string;
    method: string;
    path: string;
    summary: string;
    access: Access;
}

export interface FeaturedRequest {
    name: string;
    method: string;
    url: string;
    access: Access;
    summary: string;
    headers: { key: string; value: string }[];
    query: { key: string; value: string; note: string }[];
    body: string | null;
    example: { status: number; statusText: string; body: string; truncated: boolean } | null;
}

export interface CollectionFeature {
    id: string;
    title: string;
    blurb: string;
    requests: CollectionRequest[];
    featured: FeaturedRequest;
}
`;

const out = `${banner}${types}
/** Requests in the whole collection, all features included. */
export const COLLECTION_TOTAL = ${allRequests};

export const COLLECTION: CollectionFeature[] = ${JSON.stringify(features, null, 4)};
`;

writeFileSync(OUT, out);
console.log(`wrote ${relative(ROOT, OUT)}: ${features.length} features, ${total} requests (${allRequests} in collection)`);
if (unmatched.length) console.warn(`no route found for (marked auth): ${unmatched.join(', ')}`);
