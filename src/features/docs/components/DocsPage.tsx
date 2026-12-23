/**
 * API docs for api.pphat.me at /docs, in the libraries-dev-style Docs pattern:
 * Site nav, a Docs sidebar beside the Docs main (Doc head, prose, Code blocks, a Step list,
 * Data tables and an Endpoints accordion), and the Footer.
 *
 * Planned in .agent/skills/develop-pphat-me-design (screens.md › Docs, copy.md › Docs).
 * Styles: src/features/site/site.css (shared) and ../docs.css.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { COLLECTION, type Access } from '@/features/home/components/collection.generated';
import { GITHUB_URL } from '@/features/home/content';
import { SiteFooter, SiteNav, SkipLink } from '@/features/site/components/SiteChrome';
import CodeBlock from './CodeBlock';

const API = 'https://api.pphat.me';
const SITE = 'https://develop.pphat.me/';

/** The page's sections, in order. Sidebar, footer and the active-section tracker read this list. */
export const SECTIONS = [
    { id: 'getting-started', title: 'Getting started' },
    { id: 'authentication', title: 'Authentication' },
    { id: 'lists', title: 'Lists and pagination' },
    { id: 'fair-use', title: 'Fair use' },
    { id: 'llms', title: 'llms.txt' },
    { id: 'endpoints', title: 'Endpoints' },
] as const;

const LINKS = [
    { label: 'api.pphat.me ↗', href: API },
    { label: 'llms.txt ↗', href: `${API}/llms.txt` },
    { label: 'pphat.me ↗', href: 'https://pphat.me' },
];

const ACCESS_LABEL: Record<Access, string> = { public: 'Public', optional: 'Optional', auth: 'Signed in', admin: 'Admin' };

/** Requests listed under the features (the accordion's rows). */
export const LISTED_REQUESTS = COLLECTION.reduce((n, f) => n + f.requests.length, 0);

/** Marks the section nearest the top of the viewport; null until hydration. */
function useActiveSection(ids: readonly string[]): string | null {
    const [active, setActive] = useState<string | null>(null);
    useEffect(() => {
        const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
        const seen = new Map<string, boolean>();
        const io = new IntersectionObserver((entries) => {
            for (const e of entries) seen.set(e.target.id, e.isIntersecting);
            const first = ids.find((id) => seen.get(id));
            if (first) setActive(first);
        }, { rootMargin: '-84px 0px -55% 0px' });
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [ids]);
    return active;
}

const Code = ({ children }: { children: ReactNode }) => <code className="inline-code">{children}</code>;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section className="docs-section" id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>
            {children}
        </section>
    );
}

function Endpoints() {
    if (COLLECTION.length === 0) {
        return <p>No endpoints listed yet. Run <Code>pnpm docs:home</Code> to generate them.</p>;
    }
    return (
        <>
            <p>{LISTED_REQUESTS} requests across {COLLECTION.length} features.</p>
            <div className="faq endpoints">
                {COLLECTION.map((f) => (
                    <details key={f.id} id={`feature-${f.id}`}>
                        <summary>
                            <span>{f.title}</span>
                            <span className="summary-meta">{f.requests.length} {f.requests.length === 1 ? 'request' : 'requests'}</span>
                        </summary>
                        <div className="endpoint-panel">
                            <p>{f.blurb}</p>
                            {f.requests.length === 0 ? <p>No requests in this feature yet.</p> : (
                                <div className="table-wrap">
                                    <table className="table table--data">
                                        <thead><tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">Name</th><th scope="col">Access</th></tr></thead>
                                        <tbody>
                                            {f.requests.map((r) => (
                                                <tr key={r.key}>
                                                    <td><span className={`method method--${r.method.toLowerCase()}`}>{r.method}</span></td>
                                                    <td><Code>{r.path}</Code></td>
                                                    <td className="cell-strong">{r.name}</td>
                                                    <td><span className={`access access--${r.access}`}>{ACCESS_LABEL[r.access]}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </details>
                ))}
            </div>
            <p className="docs-note">
                <b>Public</b> needs no token. <b>Optional</b> works without a token and returns more with one.
                <b> Signed in</b> needs a Bearer token. <b>Admin</b> needs an admin’s token.
            </p>
        </>
    );
}

export default function DocsPage() {
    const active = useActiveSection(SECTIONS.map((s) => s.id));

    return (
        <div className="pp-site">
            <SkipLink target="content" />
            <div className="app" id="top">
                <SiteNav brandHref={SITE} items={[{ label: 'Services', href: SITE }, { label: 'API docs', href: `${SITE}docs`, current: true }]} />

                <div className="docs">
                    <nav className="docs-sidebar" aria-label="Documentation">
                        <div className="docs-group">
                            <p className="docs-group-label">On this page</p>
                            <ul className="docs-list">
                                {SECTIONS.map((s) => (
                                    <li key={s.id}>
                                        <a className={`docs-link${active === s.id ? ' is-active' : ''}`} href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>{s.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="docs-group docs-group--links">
                            <p className="docs-group-label">Links</p>
                            <ul className="docs-list">
                                {LINKS.map((l) => <li key={l.href}><a className="docs-link" href={l.href}>{l.label}</a></li>)}
                            </ul>
                        </div>
                    </nav>

                    <main className="docs-main" id="content">
                        <header className="doc-head">
                            <p className="docs-group-label doc-kicker">Documentation</p>
                            <h1>api.pphat.me</h1>
                            <p className="doc-lead">The REST API behind pphat.me: articles, projects, profile content and AI, served from Cloudflare’s edge.</p>
                        </header>

                        <div className="docs-prose">
                            <Section id="getting-started" title="Getting started">
                                <p>Every endpoint lives under <Code>/v1/api</Code> and speaks JSON. Public content needs no credentials, so the first request can be a plain curl.</p>
                                <CodeBlock code={`curl ${API}/v1/api/services/public`} />
                            </Section>

                            <Section id="authentication" title="Authentication">
                                <p>Content writes are admin-only.</p>
                                <ol className="doc-steps">
                                    <li className="doc-step">
                                        <span className="step-num" aria-hidden="true">1</span>
                                        <div className="doc-step-body">
                                            <h3>Sign in</h3>
                                            <p>Use GitHub, Google or email.</p>
                                        </div>
                                    </li>
                                    <li className="doc-step">
                                        <span className="step-num" aria-hidden="true">2</span>
                                        <div className="doc-step-body">
                                            <h3>Send the token</h3>
                                            <p>Pass the JWT as a Bearer token.</p>
                                            <CodeBlock code={`curl ${API}/v1/api/auth/me \\\n  -H "Authorization: Bearer $TOKEN"`} />
                                        </div>
                                    </li>
                                </ol>
                            </Section>

                            <Section id="lists" title="Lists and pagination">
                                <p>List endpoints accept <Code>page</Code>, <Code>limit</Code>, <Code>search</Code> and <Code>sort</Code> as query parameters.</p>
                                <div className="table-wrap">
                                    <table className="table table--data">
                                        <thead><tr><th scope="col">Parameter</th><th scope="col">Example</th></tr></thead>
                                        <tbody>
                                            {([['page', '1'], ['limit', '10'], ['search', null], ['sort', 'desc']] as const).map(([k, v]) => (
                                                <tr key={k}><td><Code>{k}</Code></td><td>{v ? <Code>{v}</Code> : <span className="cell-faint">(none)</span>}</td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <CodeBlock code={`curl "${API}/v1/api/articles?page=1&limit=10&sort=desc"`} />
                            </Section>

                            <Section id="fair-use" title="Fair use">
                                <p>Requests under <Code>/v1/api</Code> are rate-limited per client, and public reads are cached at the edge.</p>
                            </Section>

                            <Section id="llms" title="llms.txt">
                                <p>Every public page on pphat.me has a plain-text twin for language models, built from the same published content.</p>
                                <CodeBlock code={`curl ${API}/llms.txt`} />
                            </Section>

                            <Section id="endpoints" title="Endpoints">
                                <Endpoints />
                            </Section>
                        </div>
                    </main>
                </div>

                <SiteFooter
                    tagline="The REST API behind pphat.me."
                    columns={[
                        { title: 'Docs', links: SECTIONS.map((s) => ({ label: s.title, href: `#${s.id}` })) },
                        { title: 'Links', links: [{ label: 'pphat.me ↗', href: 'https://pphat.me' }, { label: 'api.pphat.me ↗', href: API }, { label: 'llms.txt ↗', href: `${API}/llms.txt` }, { label: 'GitHub ↗', href: GITHUB_URL }] },
                    ]}
                    bottom={<span>MIT licensed · Built by Sophat LEAT (PPhat)</span>}
                />
            </div>
        </div>
    );
}
