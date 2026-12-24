/**
 * The services page at `/`: what LEAT Sophat (PPhat) builds for clients, the work behind
 * it, the tech stack, agents and pricing.
 *
 * Designed with the libraries-dev-style skill (Landing pattern) and the libraries-dev
 * effects, planned in .agent/skills/develop-pphat-me-design (screens.md › Home).
 * Content lives in ../content.ts; styles in src/features/site/site.css (scoped to .pp-site).
 */

import {
    AGENTS, CONTACT_URL, EMAIL, FAQS, GITHUB_URL, LINKEDIN_URL, PACKAGES, PROJECTS, PROJECTS_URL,
    PROJECT_COUNT, SERVICES, STACK, TEAM, X_URL, type Package, type TeamMember,
} from '../content';
import type { CSSProperties } from 'react';
import { API } from '../seo';
import { SiteFooter, SiteNav, SkipLink } from '@/features/site/components/SiteChrome';
import AgentBuild from './AgentBuild';
import { AgentAvatar, BeamCta, MetalBadgeLabel, MetalCta, MetalHeadline } from './effects';

export interface HomePageProps {
    /** api.pphat.me's live version, shown in the footer; "latest" when it can't be read. */
    version: string;
    /** Cloudflare data center that served the request (e.g. "SIN"), when known. */
    colo?: string;
}

/** The hero title's first line, one entry per word for its entrance. */
const HERO_WORDS = ['Web', 'apps,', 'APIs', 'and', 'AI', 'agents,'];

/** One bot body per agent card; idle, because none of them reports a live status. */
const AGENT_BOTS = ['clover', 'flower', 'mech'] as const;

const Chips = ({ items }: { items: string[] }) => (
    <ul className="chips">{items.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
);

const Checks = ({ items }: { items: string[] }) => (
    <ul className="checks">{items.map((t) => <li key={t}>{t}</li>)}</ul>
);

function SectionHead({ id, title, sub }: { id: string; title: string; sub?: string }) {
    return (
        <div className="section-head">
            <h2 className="section-title" id={`${id}-title`}>{title}</h2>
            {sub && <p className="section-sub">{sub}</p>}
        </div>
    );
}

function TeamCard({ m }: { m: TeamMember }) {
    const body = <>
        {m.photo
            ? <img className="team-photo" src={m.photo} alt="" width={64} height={64} loading="lazy" decoding="async" />
            : <span className="team-photo team-photo--initial" aria-hidden="true">{m.name.charAt(0).toUpperCase()}</span>}
        <h3>{m.name}{m.url && ' ↗'}</h3>
        <p>{m.role}</p>
    </>;
    return (
        <li className="team-item">
            {m.url ? <a className="card team-card" href={m.url}>{body}</a> : <div className="card team-card">{body}</div>}
        </li>
    );
}

function PackageCard({ p }: { p: Package }) {
    return (
        <article className={`card price-card${p.featured ? ' price-card--featured' : ''}`}>
            {p.featured && <MetalBadgeLabel>Most popular</MetalBadgeLabel>}
            <h4>{p.name}</h4>
            <p className="price">{p.price}{p.unit && <small>{p.unit}</small>}</p>
            <p>{p.summary}</p>
            <Checks items={p.features} />
            <a className={`btn ${p.featured ? 'btn--primary' : 'btn--secondary'}`} href={CONTACT_URL}>Choose {p.name}</a>
        </article>
    );
}

function Pricing() {
    const groups = SERVICES
        .map((service) => ({ service, packages: PACKAGES.filter((p) => p.service === service.id) }))
        .filter((g) => g.packages.length > 0);
    return (
        <section className="section" id="pricing" data-scroll="curve" aria-labelledby="pricing-title">
            <SectionHead id="pricing" title="Pricing" sub="Clear packages with the features listed. Need something else? Ask for a quote." />
            {groups.length === 0 ? (
                <div className="card quote-card">
                    <h3>Every project gets its own quote</h3>
                    <p>Tell me what you’re building and when you need it. I’ll reply with questions and a price.</p>
                    <a className="btn btn--secondary" href={CONTACT_URL}>Ask for a quote</a>
                </div>
            ) : groups.map((g) => (
                <div className="price-group" key={g.service.id}>
                    <h3>{g.service.title}</h3>
                    <div className="grid grid--3">{g.packages.map((p) => <PackageCard key={p.name} p={p} />)}</div>
                </div>
            ))}
        </section>
    );
}

export default function HomePage({ version, colo }: HomePageProps) {
    const rev = version === 'latest' ? 'latest' : `v${version}`;
    const edge = colo ?? 'auto';

    return (
        <div className="pp-site">
            <SkipLink target="main" />
            <div className="app" id="top">
                <SiteNav brandHref="#top" brandLabel="PPhat, back to top" />

                <main id="main">
                    <section className="hero" aria-labelledby="hero-title">
                        <span className="hero-badge"><b>5+ years</b><span className="hero-badge-dim">· Phnom Penh, Cambodia</span></span>
                        <h1 id="hero-title" aria-label="Web apps, APIs and AI agents, built end to end.">
                            {/* Word by word for the entrance (see .hero-word in site.css); the h1's label reads it whole. */}
                            {HERO_WORDS.map((w, i) => <span key={w} className="hero-word" style={{ '--i': i } as CSSProperties} aria-hidden="true">{w}{' '}</span>)}
                            <br /><MetalHeadline>built end to end.</MetalHeadline>
                        </h1>
                        <p className="subtitle">I’m Sophat (PPhat), a senior front-end developer. I take your product from idea to production, with the API and agents behind it.</p>
                        <div className="buttons">
                            <MetalCta href={CONTACT_URL}>Start a project</MetalCta>
                            <a className="btn btn--secondary" href="#pricing">See pricing</a>
                        </div>
                        <Chips items={['React', 'Next.js', 'TypeScript', 'Laravel', 'Node.js', 'Cloudflare']} />
                        <AgentBuild />
                    </section>

                    <section className="section" id="services" data-scroll="down" aria-labelledby="services-title">
                        <SectionHead id="services" title="What I can do for you" sub="Three ways to work together. Pick one, or combine them into one project." />
                        <div className="grid grid--3">
                            {SERVICES.map((s) => (
                                <article className="card" key={s.id}>
                                    <h3>{s.title}</h3>
                                    <p>{s.blurb}</p>
                                    <Checks items={s.features} />
                                    <Chips items={s.stack} />
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="section" id="work" data-scroll="diagonal" aria-labelledby="work-title">
                        <SectionHead id="work" title="Recent work" sub="Client sites and the products I run myself." />
                        <div className="grid grid--3">
                            {PROJECTS.map((p) => (
                                <a className="card" href={p.url} key={p.url}>
                                    <span className={`card-label${p.client ? ' card-label--client' : ''}`}>{p.client ? 'Client project' : 'Own product'}</span>
                                    <h3>{p.name} ↗</h3>
                                    <p>{p.blurb}</p>
                                    <Chips items={p.tags} />
                                </a>
                            ))}
                        </div>
                        <p className="section-more"><a className="link" href={PROJECTS_URL}>See all {PROJECT_COUNT} projects ↗</a></p>
                    </section>

                    <section className="section" id="stack" data-scroll="curve" aria-labelledby="stack-title">
                        <SectionHead id="stack" title="Tech stack" sub="Tools I use every week, from first commit to deploy." />
                        <div className="table-wrap">
                            <table className="table">
                                <tbody>
                                    {STACK.map((g) => (
                                        <tr key={g.area}><th scope="row">{g.area}</th><td><Chips items={g.tools} /></td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="section" id="agents" data-scroll="left" aria-labelledby="agents-title">
                        <SectionHead id="agents" title="Agents, built and used" sub="I build agents for clients, publish the skills I use, and work with them every day." />
                        <ol className="grid grid--3">
                            {AGENTS.map((a, i) => (
                                <li className="step-card" key={a.title}>
                                    <AgentAvatar type={AGENT_BOTS[i % AGENT_BOTS.length]} working={false} />
                                    <h3>{a.title}</h3>
                                    <p>{a.text}</p>
                                    {a.link && <a className="link" href={a.link.url}>{a.link.label}</a>}
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section className="section" id="team" data-scroll="hook" aria-labelledby="team-title">
                        <SectionHead id="team" title="Meet my team" />
                        <ul className="grid grid--3">
                            {TEAM.map((m) => <TeamCard key={m.name} m={m} />)}
                        </ul>
                    </section>

                    <Pricing />

                    <section className="section" id="faq" data-scroll="down" aria-labelledby="faq-title">
                        <SectionHead id="faq" title="Questions" />
                        <div className="faq">
                            {FAQS.map((f) => (
                                <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>
                            ))}
                        </div>
                    </section>

                    <section className="section contact" id="contact" data-scroll="down" aria-labelledby="contact-title">
                        <SectionHead id="contact" title="Have a project in mind?" sub="Send a short message or an email about what you need. I reply to every one." />
                        <div className="buttons">
                            <BeamCta href={CONTACT_URL}>Start a project</BeamCta>
                            <a className="btn btn--secondary btn--email" href={`mailto:${EMAIL}`}>
                                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2.5 4h11v8h-11zM2.5 4.5 8 9l5.5-4.5" /></svg>
                                {EMAIL}
                            </a>
                        </div>
                    </section>
                </main>

                <SiteFooter
                    tagline="Web apps, APIs and AI agents, from Phnom Penh."
                    columns={[
                        { title: 'Services', links: SERVICES.map((sv) => ({ label: sv.title, href: '#services' })) },
                        { title: 'Explore', links: [{ label: 'Work', href: '#work' }, { label: 'Tech stack', href: '#stack' }, { label: 'Agents', href: '#agents' }, { label: 'Team', href: '#team' }, { label: 'Pricing', href: '#pricing' }] },
                        { title: 'Elsewhere', links: [{ label: 'pphat.me ↗', href: 'https://pphat.me' }, { label: 'GitHub ↗', href: GITHUB_URL }, { label: 'LinkedIn ↗', href: LINKEDIN_URL }, { label: 'X ↗', href: X_URL }] },
                    ]}
                    bottom={<>
                        <span>© 2026 LEAT Sophat (PPhat)</span>
                        <span>Served by <a className="link" href={API}>api.pphat.me</a> <em>{rev} · colo {edge}</em></span>
                    </>}
                />
            </div>
        </div>
    );
}
