/**
 * The parts every page shares, in the libraries-dev-style components: Skip link,
 * Brand, Site nav, Footer and Back to top. Styles in ../site.css.
 */

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { BorderBeam } from 'border-beam';
import { GITHUB_URL } from '@/features/home/content';

export interface NavItem {
    label: string;
    href: string;
    /** Marks the page you're on (aria-current="page"). */
    current?: boolean;
}

export interface FooterColumn {
    title: string;
    links: { label: string; href: string; rel?: string }[];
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
    const listRef = useRef<HTMLUListElement>(null);
    const glowRef = useRef<HTMLLIElement>(null);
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

    // Slide the highlight under the active link; the first time it fades in where it is.
    useEffect(() => {
        const list = listRef.current;
        const glow = glowRef.current;
        if (!list || !glow) return;
        const place = () => {
            const link = list.querySelector<HTMLElement>('.nav-pill[aria-current]');
            if (!link) {
                glow.classList.remove('is-on');
                return;
            }
            const appearing = !glow.classList.contains('is-on');
            if (appearing) glow.style.transition = 'none';
            glow.style.width = `${link.offsetWidth}px`;
            glow.style.translate = `${link.offsetLeft}px 0`;
            if (appearing) {
                void glow.offsetWidth;
                glow.style.transition = '';
                glow.classList.add('is-on');
            }
        };
        place();
        const ro = new ResizeObserver(place);
        ro.observe(list);
        return () => ro.disconnect();
    }, [activeHref, items]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const onPointer = (e: PointerEvent) => {
            if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false);
        };
        const onResize = () => {
            if (window.innerWidth > 900) setOpen(false);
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
                    <ul className="nav-pills" ref={listRef}>
                        <li ref={glowRef} className="nav-glow" role="presentation" aria-hidden="true" />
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
                <BorderBeam className="beam-github" size="sm" colorVariant="ocean" theme="dark" borderRadius={18} duration={3}>
                    <a className="nav-github" href={GITHUB_URL} aria-label="GitHub" title="GitHub · @pphatdev">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                        </svg>
                    </a>
                </BorderBeam>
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
                            {c.links.map((l) => <a key={l.label} href={l.href} rel={l.rel}>{l.label}</a>)}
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
