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
    PROJECT_COUNT, SERVICES, STACK, TEAM, TELEGRAM_URL, X_URL, type Package, type TeamMember,
} from '../content';
import type { CSSProperties } from 'react';
import AnimatedBeamFanIn from '@/components/shadcn-space/animated-beam/animated-beam-04';
import { BackToTop, SiteFooter, SiteNav, SkipLink } from '@/features/site/components/SiteChrome';
import AgentBuild from './AgentBuild';
import { AgentAvatar, BeamCta, MetalBadgeLabel, MetalHeadline } from './effects';
import FluidCursor from './FluidCursor';

/** The hero title's first line, one entry per word for its entrance. */
const HERO_WORDS = ['Web', 'apps,', 'APIs', 'and', 'AI', 'agents,'];
/** The fluid's dye behind the hero, in turn: blue, sky, teal, violet. */
const FLUID_COLORS = ['#2563eb', '#55cfff', '#14b8a6', '#b79cff'];
/** Every tool in the stack, once, for the hero's marquee. */
const STACK_TOOLS = STACK.flatMap((g) => g.tools);

/** The hero's primary CTA: a pill whose arrow chip slides across and turns on hover. */
const SlideCta = ({ href, children }: { href: string; children: string }) => (
    <a className="btn btn--slide" href={href}>
        <span className="btn-slide-label">{children}</span>
        <span className="btn-slide-arrow" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="16" height="16"><path d="M5 11 11 5M6 5h5v5" /></svg>
        </span>
    </a>
);

/** The team's faces beside the CTA: each face links to that person's site, the text to the Team section. */
const TeamProof = () => (
    <div className="hero-proof">
        <span className="hero-avatars">
            {TEAM.filter((m) => m.photo).map((m) => {
                const img = <img src={m.photo} alt={m.url ? '' : m.name} width={40} height={40} decoding="async" />;
                return m.url
                    ? <a key={m.name} href={m.url} aria-label={m.name} title={m.name}>{img}</a>
                    : <span key={m.name} title={m.name}>{img}</span>;
            })}
        </span>
        <a className="hero-proof-text" href="#team">
            <b>A team of {TEAM.length}</b>
            <span>{PROJECT_COUNT} projects shipped</span>
        </a>
    </div>
);

/** The stack, scrolling under the hero: two copies of the list, the second only for the loop. */
const StackMarquee = () => (
    <div className="hero-marquee">
        <p className="hero-marquee-label">Built with the tools we use every day</p>
        <div className="marquee">
            {[0, 1].map((copy) => (
                <ul className="marquee-track" key={copy} aria-label={copy ? undefined : 'Tech stack'} aria-hidden={copy ? true : undefined}>
                    {STACK_TOOLS.map((t) => <li key={t}>{t}</li>)}
                </ul>
            ))}
        </div>
    </div>
);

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

/** A URL as people read it: "pphat.me", "github.com/socheasoun". */
const shortUrl = (url: string) => {
    const u = new URL(url);
    return (u.host.replace(/^www\./, '') + u.pathname).replace(/\/$/, '');
};

function TeamCard({ m }: { m: TeamMember }) {
    const body = <>
        {m.photo
            ? <img className="team-photo" src={m.photo} alt="" width={64} height={64} loading="lazy" decoding="async" />
            : <span className="team-photo team-photo--initial" aria-hidden="true">{m.name.charAt(0).toUpperCase()}</span>}
        <div className="team-text">
            <h3>{m.name}</h3>
            <p>{m.role}</p>
        </div>
        {m.url && <>
            <span className="team-url">{shortUrl(m.url)}</span>
            <svg className="team-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
        </>}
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

export default function HomePage() {

    return (
        <div className="pp-site">
            <SkipLink target="main" />
            <div className="app" id="top">
                <SiteNav brandHref="#top" brandLabel="PPhat, back to top" />

                <main id="main">
                    <section className="hero" aria-labelledby="hero-title">
                        <div className="hero-fluid" aria-hidden="true"><FluidCursor colors={FLUID_COLORS} /></div>
                        <span className="hero-badge"><b>5+ years</b><span className="hero-badge-dim">· Phnom Penh, Cambodia</span></span>
                        <h1 id="hero-title" aria-label="Web apps, APIs and AI agents, built end to end.">
                            {/* Word by word for the entrance (see .hero-word in site.css); the h1's label reads it whole. */}
                            {HERO_WORDS.map((w, i) => <span key={w} className="hero-word" style={{ '--i': i } as CSSProperties} aria-hidden="true">{w}{' '}</span>)}
                            <br /><MetalHeadline>built end to end.</MetalHeadline>
                        </h1>
                        <p className="subtitle">I’m Sophat (PPhat), a senior front-end developer. I take your product from idea to production, with the API and agents behind it.</p>
                        <div className="buttons hero-actions">
                            <SlideCta href={CONTACT_URL}>Start a project</SlideCta>
                            <TeamProof />
                        </div>
                        <StackMarquee />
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

                    <section className="section" id="workflow" data-scroll="curve" aria-labelledby="workflow-title">
                        <SectionHead id="workflow" title="Agents flow" sub="Agents read from the tools your team already uses, think it through with Claude, Gemini, GPT or another model, and sync the result into your app." />
                        <figure className="workflow-frame">
                            <AnimatedBeamFanIn />
                            <figcaption className="sr-only">GitHub, Gmail, GitLab, WordPress and EmDash feed an AI model such as Claude, Gemini or GPT, which syncs the result into your app.</figcaption>
                        </figure>
                    </section>

                    <section className="section" id="team" data-scroll="hook" aria-labelledby="team-title">
                        <SectionHead id="team" title="Meet my team" />
                        <ul className="grid team-grid">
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
                            <a className="btn btn--secondary btn--contact" href={`mailto:${EMAIL}`}>
                                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2.5 4h11v8h-11zM2.5 4.5 8 9l5.5-4.5" /></svg>
                                {EMAIL}
                            </a>
                            <a className="btn btn--secondary btn--contact" href={TELEGRAM_URL}>
                                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M14 2.5 1.8 7.3l4.1 1.5 1.6 4.7 2.3-2.6 3 2.3L14 2.5ZM5.9 8.8 12 4.6" /></svg>
                                Telegram ↗
                            </a>
                        </div>
                    </section>
                </main>

                <SiteFooter
                    tagline="Web apps, APIs and AI agents, from Phnom Penh."
                    columns={[
                        { title: 'Services', links: SERVICES.map((sv) => ({ label: sv.title, href: '#services' })) },
                        { title: 'Explore', links: [{ label: 'Work', href: '#work' }, { label: 'Tech stack', href: '#stack' }, { label: 'Agents', href: '#agents' }, { label: 'Team', href: '#team' }, { label: 'Pricing', href: '#pricing' }] },
                        { title: 'Elsewhere', links: [{ label: 'pphat.me ↗', href: 'https://pphat.me' }, { label: 'GitHub ↗', href: GITHUB_URL }, { label: 'LinkedIn ↗', href: LINKEDIN_URL }, { label: 'Telegram ↗', href: TELEGRAM_URL }, { label: 'X ↗', href: X_URL }] },
                    ]}
                    bottom={<span>© 2026 LEAT Sophat (PPhat)</span>}
                />
                <BackToTop target="top" />
            </div>
        </div>
    );
}
