/**
 * The parts every page shares, in the libraries-dev-style components: Skip link,
 * Brand, Site nav, Footer and Back to top. Styles in ../site.css.
 */

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
        <span className="brand-badge" aria-hidden="true"><span className="brand-mark" /></span>
        <span className="brand-name">pphat</span>
    </a>
);

/** The site header: brand, centred glass section menu (drawer on mobile), and the CTA button. */
export function SiteNav({ brandHref, brandLabel, items = [] }: { brandHref: string; brandLabel?: string; items?: NavItem[] }) {
    const menuId = useId();
    const navRef = useRef<HTMLElement>(null);
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [tucked, setTucked] = useState(false);
    const [activeHref, setActiveHref] = useState<string | null>(null);

    useEffect(() => {
        const sectionHrefs = items
            .map((n) => n.href)
            .filter((h) => h.startsWith('#') && h.length > 1);
        let frame = 0;
        const update = () => {
            frame = 0;
            const y = window.scrollY;
            const vh = window.innerHeight;
            setScrolled(y > 20);

            const stage = document.querySelector<HTMLElement>('.agent-build-stage.is-pinned');
            if (stage) {
                const r = stage.getBoundingClientRect();
                setTucked(r.top <= 76 && r.bottom >= 96);
            } else {
                setTucked(false);
            }

            if (sectionHrefs.length === 0) return;
            if (y > 100 && vh + y >= document.documentElement.scrollHeight - 32) {
                setActiveHref(sectionHrefs[sectionHrefs.length - 1]);
                return;
            }
            const line = vh * 0.36;
            let current: string | null = null;
            for (const href of sectionHrefs) {
                const el = document.getElementById(href.slice(1));
                if (el && el.getBoundingClientRect().top <= line) current = href;
            }
            setActiveHref(current);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [items]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const onPointer = (e: PointerEvent) => {
            if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false);
        };
        const onResize = () => {
            if (window.innerWidth > 960) setOpen(false);
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer);
        window.addEventListener('resize', onResize);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointer);
            window.removeEventListener('resize', onResize);
        };
    }, [open]);

    const cls = [
        'site-nav',
        scrolled && 'is-scrolled',
        tucked && !open && 'is-tucked',
        open && 'is-open',
    ].filter(Boolean).join(' ');

    return (
        <header ref={navRef} className={cls}>
            <Brand href={brandHref} label={brandLabel} />
            {items.length > 0 && (
                <nav className="site-nav-menu" id={menuId} aria-label="Primary">
                    <ul className="nav-pills">
                        {items.map((n) => {
                            const active = Boolean(n.current || activeHref === n.href);
                            return (
                                <li key={n.label}>
                                    <a
                                        className={`nav-pill${active ? ' is-active' : ''}`}
                                        href={n.href}
                                        aria-current={n.current ? 'page' : active ? 'location' : undefined}
                                        onClick={() => {
                                            setActiveHref(n.href);
                                            setOpen(false);
                                        }}
                                    >
                                        {n.label}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
            <div className="site-nav-actions">
                <a className="btn btn--nav-cta" href={CONTACT_URL}>
                    Learn More
                    <span className="btn-nav-arrow" aria-hidden="true">
                        <svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.5 8h9M8.5 4l4 4-4 4" /></svg>
                    </span>
                </a>
                {items.length > 0 && (
                    <button
                        type="button"
                        className="nav-toggle"
                        aria-expanded={open}
                        aria-controls={menuId}
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        onClick={() => setOpen((v) => !v)}
                    >
                        <span className="nav-toggle-bars" aria-hidden="true" />
                    </button>
                )}
            </div>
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
