/**
 * The parts every page shares, in the libraries-dev-style components: Skip link,
 * Brand, Site nav, Footer and Back to top. Styles in ../site.css.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { CONTACT_URL } from '@/features/home/content';

export interface NavItem {
    label: string;
    href: string;
    /** Marks the page you're on (aria-current="page"). */
    current?: boolean;
}

export interface FooterColumn {
    title: string;
    links: { label: string; href: string }[];
}

export const SkipLink = ({ target }: { target: string }) => (
    <a className="skip-link" href={`#${target}`}>Skip to content</a>
);

export const Brand = ({ href, label }: { href: string; label?: string }) => (
    <a className="brand" href={href} aria-label={label}>
        <span className="brand-mark" aria-hidden="true" />pphat
    </a>
);

/** The site header: brand, optional section links, and the contact button. */
export function SiteNav({ brandHref, brandLabel, items = [] }: { brandHref: string; brandLabel?: string; items?: NavItem[] }) {
    return (
        <header className="site-nav">
            <div className="site-nav-left">
                <Brand href={brandHref} label={brandLabel} />
                {items.length > 0 && (
                    <ul className="nav-pills" aria-label="Sections">
                        {items.map((n) => (
                            <li key={n.label}>
                                <a className="nav-pill" href={n.href} aria-current={n.current ? 'page' : undefined}>{n.label}</a>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <a className="btn btn--nav-cta" href={CONTACT_URL}>
                Start a project
                <span className="btn-nav-arrow" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.5 8h9M8.5 4l4 4-4 4" /></svg>
                </span>
            </a>
        </header>
    );
}

export function SiteFooter({ tagline, columns, bottom }: { tagline: string; columns: FooterColumn[]; bottom: ReactNode }) {
    return (
        <footer className="footer">
            <div className="footer-top">
                <div className="footer-brand">
                    <Brand href="https://pphat.me" />
                    <p className="footer-tagline">{tagline}</p>
                </div>
                <nav className="footer-cols" aria-label="Footer">
                    {columns.map((c) => (
                        <div className="footer-col" key={c.title}>
                            <p className="footer-col-title">{c.title}</p>
                            {c.links.map((l) => <a key={l.label} href={l.href}>{l.label}</a>)}
                        </div>
                    ))}
                </nav>
            </div>
            <div className="footer-bottom">{bottom}</div>
        </footer>
    );
}

/** How far down the page (px) the Back-to-top button appears. */
const BACK_TO_TOP_AFTER = 600;

/**
 * A floating "Back to top" button, bottom right, shown once the page has scrolled past
 * BACK_TO_TOP_AFTER. A plain link to the page's top anchor, so the page's own smooth
 * scrolling (off under prefers-reduced-motion) carries it; hidden, it leaves the tab order.
 */
export function BackToTop({ target }: { target: string }) {
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const check = () => setShown(window.scrollY > BACK_TO_TOP_AFTER);
        check();
        window.addEventListener('scroll', check, { passive: true });
        return () => window.removeEventListener('scroll', check);
    }, []);
    return (
        <a className={`back-to-top${shown ? ' is-shown' : ''}`} href={`#${target}`} aria-label="Back to top">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 13V3.5M4 7.5l4-4 4 4" /></svg>
        </a>
    );
}

/** Font and stylesheet links every page puts in its head. */
export const SITE_FONT_LINKS = [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Inter:wght@400;500&family=Roboto+Mono:wght@400;500&display=swap' },
];
