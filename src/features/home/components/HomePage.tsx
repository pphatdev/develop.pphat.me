/**
 * The services page at `/`: what LEAT Sophat (PPhat) builds for clients, the work behind
 * it, the tech stack, agents and pricing.
 *
 * Designed with the libraries-dev-style skill (Landing pattern) and the libraries-dev
 * effects, planned in .agent/skills/develop-pphat-me-design (screens.md › Home).
 * Content lives in ../content.ts; styles in src/features/site/site.css (scoped to .pp-site).
 */

import {
    AGENTS, CONTACT_URL, FAQS, GITHUB_URL, LINKEDIN_URL, PACKAGES, PROJECTS, PROJECTS_URL,
    PROJECT_COUNT, SERVICES, STACK, TEAM, TELEGRAM_URL, X_URL, type Package,
} from '../content';
import type { CSSProperties } from 'react';
import AnimatedBeamFanIn from '@/components/shadcn-space/animated-beam/animated-beam-04';
import { BackToTop, SiteFooter, SiteNav, SkipLink } from '@/features/site/components/SiteChrome';
import AgentBuild from './AgentBuild';
import ContactSection, { CONTACT_SERVICE_EVENT } from './ContactSection';
import GitHubSection from './GitHubSection';
import StackSection, { ToolLogo } from './StackSection';
import TeamSection from './TeamSection';
import { AgentAvatar, BeamCard, MetalBadgeLabel, MetalHeadline } from './effects';
import FluidCursor from './FluidCursor';
import type { GitHubActivityData } from '../github';

/** The hero title's first line, one entry per word for its entrance. */
const HERO_WORDS = ['Web', 'apps,', 'APIs', 'and', 'AI', 'agents,'];
/** The fluid's dye behind the hero, in turn: blue, sky, teal, violet. */
const FLUID_COLORS = ['#2563eb', '#55cfff', '#14b8a6', '#b79cff'];
/** Every tool in the stack, once, for the hero's marquee. */
const STACK_TOOLS = STACK.flatMap((g) => g.tools);
/** Primary header navigation links, in top-to-bottom section order. */
const NAV_ITEMS = [
    { label: 'Services', href: '#services' },
    { label: 'Stack', href: '#stack' },
    { label: 'Work', href: '#work' },
    { label: 'GitHub', href: '#github' },
    { label: 'Agents', href: '#agents' },
    { label: 'Team', href: '#team' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
];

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
                    ? <a key={m.name} href={m.url} rel={m.url === 'https://pphat.me' ? 'me' : undefined} aria-label={m.name} title={m.name}>{img}</a>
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
                    {STACK_TOOLS.map((t) => <li key={t}><ToolLogo tool={t} size={16} />{t}</li>)}
                </ul>
            ))}
        </div>
    </div>
);

/** One bot body per agent card; idle, because none of them reports a live status. */
const AGENT_BOTS = ['clover', 'flower', 'mech'] as const;

const Chips = ({ items }: { items: string[] }) => (
    <ul className="chips">{items.map((t) => <li key={t} className="chip"><ToolLogo tool={t} size={13} />{t}</li>)}</ul>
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

/** How a quote works, shown in Pricing while there are no packages. */
const QUOTE_STEPS = [
    { title: 'Tell me about it', text: 'What you’re building, who it’s for and when you need it. A few lines is enough.' },
    { title: 'Get questions and a price', text: 'I reply with the questions that shape the work, then a price for it.' },
    { title: 'Agree and start', text: 'When the price and the dates work for you, the build begins.' },
];

function Pricing() {
    const groups = SERVICES
        .map((service) => ({ service, packages: PACKAGES.filter((p) => p.service === service.id) }))
        .filter((g) => g.packages.length > 0);
    return (
        <section className="section" id="pricing" data-scroll="curve" aria-labelledby="pricing-title">
            <SectionHead
                id="pricing"
                title="Pricing"
                sub={groups.length === 0 ? 'No fixed packages: every project is priced on its own. Here’s how a quote works.' : 'Clear packages with the features listed. Need something else? Ask for a quote.'}
            />
            {groups.length === 0 ? (
                <>
                    <ol className="grid grid--3 quote-steps">
                        {QUOTE_STEPS.map((st, i) => (
                            <li className="step-card" key={st.title}>
                                <span className="step-num" aria-hidden="true">{i + 1}</span>
                                <h3>{st.title}</h3>
                                <p>{st.text}</p>
                            </li>
                        ))}
                    </ol>
                    <div className="quote-panel">
                        <div className="quote-panel-copy">
                            <h3>Every project gets its own quote</h3>
                            <p>Tell me what you’re building and when you need it. I’ll reply with questions and a price.</p>
                            <a className="btn btn--secondary" href="#contact">Ask for a quote</a>
                        </div>
                        <ul className="quote-services" aria-label="Ask about a service">
                            {SERVICES.map((sv) => (
                                <li key={sv.id}>
                                    <a href="#contact" onClick={() => window.dispatchEvent(new CustomEvent(CONTACT_SERVICE_EVENT, { detail: sv.id }))}>
                                        <span>
                                            <b>{sv.title}</b>
                                            <small>{sv.blurb}</small>
                                        </span>
                                        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </>
            ) : groups.map((g) => (
                <div className="price-group" key={g.service.id}>
                    <h3>{g.service.title}</h3>
                    <div className="grid grid--3">{g.packages.map((p) => <PackageCard key={p.name} p={p} />)}</div>
                </div>
            ))}
        </section>
    );
}

export default function HomePage({ github }: { github?: GitHubActivityData | null } = {}) {

    return (
        <div className="pp-site">
            <SkipLink target="main" />
            <div className="app" id="top">
                <SiteNav brandHref="#top" brandLabel="PPhat, back to top" items={NAV_ITEMS} />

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
                            {SERVICES.map((s) => {
                                const card = (
                                    <article className={s.featured ? 'card service-card--featured' : 'card'} key={s.id}>
                                        <h3>{s.title}</h3>
                                        <p>{s.blurb}</p>
                                        <Checks items={s.features} />
                                        <Chips items={s.stack} />
                                    </article>
                                );
                                return s.featured ? <BeamCard key={s.id}>{card}</BeamCard> : card;
                            })}
                        </div>
                    </section>

                    <StackSection />

                    <section className="section" id="workflow" data-scroll="curve" aria-labelledby="workflow-title">
                        <SectionHead id="workflow" title="Agents flow" sub="Agents read from the tools your team already uses, think it through with Claude, Gemini, GPT or another model, and sync the result into your app." />
                        <figure className="workflow-frame">
                            <AnimatedBeamFanIn />
                            <figcaption className="sr-only">GitHub, Gmail, GitLab, WordPress and EmDash feed an AI model such as Claude, Gemini or GPT, which syncs the result into your app.</figcaption>
                        </figure>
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

                    <GitHubSection initialData={github} />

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

                    <TeamSection />

                    <Pricing />

                    <section className="section faq-section" id="faq" data-scroll="down" aria-labelledby="faq-title">
                        <SectionHead id="faq" title="Questions" />
                        <div className="faq">
                            {FAQS.map((f) => (
                                <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>
                            ))}
                        </div>
                    </section>

                    <ContactSection />
                </main>

                <SiteFooter
                    tagline="Web apps, APIs and AI agents, from Phnom Penh."
                    columns={[
                        { title: 'Services', links: SERVICES.map((sv) => ({ label: sv.title, href: '#services' })) },
                        { title: 'Explore', links: [{ label: 'Work', href: '#work' }, { label: 'GitHub', href: '#github' }, { label: 'Tech stack', href: '#stack' }, { label: 'Agents', href: '#agents' }, { label: 'Team', href: '#team' }, { label: 'Pricing', href: '#pricing' }] },
                        { title: 'Elsewhere', links: [{ label: 'pphat.me ↗', href: 'https://pphat.me', rel: 'me' }, { label: 'GitHub ↗', href: GITHUB_URL, rel: 'me' }, { label: 'LinkedIn ↗', href: LINKEDIN_URL, rel: 'me' }, { label: 'Telegram ↗', href: TELEGRAM_URL, rel: 'me' }, { label: 'X ↗', href: X_URL, rel: 'me' }] },
                    ]}
                    bottom={<span>© 2026 LEAT Sophat (PPhat)</span>}
                />
                <BackToTop target="top" />
            </div>
        </div>
    );
}
