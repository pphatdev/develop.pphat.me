/**
 * libraries-dev effects used on the services page, placed by that skill's decision rules:
 *
 * - MetalCta: Liquid metal, Button type, on the hero's "Start a project" (a CTA that sells).
 * - BeamCta: Border beam, Pulse outside, on the contact CTA (a button to highlight). The glow
 *   stays outside the pill, so the white fill and its label keep full contrast.
 * - AgentAvatar: Bot avatars on the Agents cards (anything avatar-related for an agent).
 * - MetalHeadline: Liquid metal, Text type, on the hero title's second line (a key headline).
 * - MetalBadgeLabel: Liquid metal, Badge type, on a featured price package.
 *
 * The hero's self-building canvas (agent cursors, Thinking orbs + Border beam) lives in AgentBuild.tsx.
 *
 * Every wrapper renders the plain element on the server and before hydration, and swaps
 * in the effect only after mount (canvas and WebGL are client-only). Under
 * prefers-reduced-motion the effects that don't handle it themselves stay off.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { BorderBeam } from 'border-beam';
import { BotAvatar } from 'bot-avatars';
import { MetalBadge, MetalFx, MetalText, isMetalFxSupported } from 'metal-fx';

function useMounted(): boolean {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted;
}

function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(mq.matches);
        const on = (e: MediaQueryListEvent) => setReduced(e.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, []);
    return reduced;
}

/** The hero's primary CTA. Metal on the client with WebGL2; a plain Primary button otherwise. */
export function MetalCta({ href, children }: { href: string; children: ReactNode }) {
    const mounted = useMounted();
    const reduced = usePrefersReducedMotion();
    if (!mounted || !isMetalFxSupported()) {
        return <a className="btn btn--primary" href={href}>{children}</a>;
    }
    return (
        <MetalFx variant="button" preset="chromatic" theme="dark" strength={0.9} paused={reduced} disableGlow={reduced}>
            <a className="btn btn--metal" href={href}>{children}</a>
        </MetalFx>
    );
}

/** A Primary button with a breathing glow inside its border. The pulse handles reduced motion itself. */
export function BeamCta({ href, children }: { href: string; children: ReactNode }) {
    return (
        <BorderBeam className="beam-cta" size="pulse-outside" colorVariant="ocean" theme="dark">
            <a className="btn btn--primary btn--cta" href={href}>
                <span>{children}</span>
                <span className="btn-cta-arrow" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg>
                </span>
            </a>
        </BorderBeam>
    );
}

type BotType = 'clover' | 'flower' | 'star' | 'ghost' | 'mech' | 'circle' | 'hexagon' | 'square';

/** A bot avatar. Decorative: the card's title already says what the agent does. */
export function AgentAvatar({ type, working }: { type: BotType; working: boolean }) {
    return (
        <div className="agent-avatar">
            <BotAvatar type={type} state={working ? 'working' : 'default'} size={64} aria-hidden="true" />
        </div>
    );
}

/**
 * A headline line in liquid metal (MetalText). The font follows the hero title's size at
 * each breakpoint, so the metal sits exactly on the type. Plain text on the server,
 * without WebGL2 and under reduced motion.
 */
export function MetalHeadline({ children }: { children: string }) {
    const mounted = useMounted();
    const reduced = usePrefersReducedMotion();
    // The canvas draws from a font string, so it follows the title's size at each breakpoint
    // (site.css: .hero h1). It must stay in step with those sizes.
    const [size, setSize] = useState<'phone' | 'tablet' | 'desktop'>('desktop');
    useEffect(() => {
        const phone = window.matchMedia('(max-width: 639px)');
        const tablet = window.matchMedia('(max-width: 900px)');
        const read = () => setSize(phone.matches ? 'phone' : tablet.matches ? 'tablet' : 'desktop');
        read();
        phone.addEventListener('change', read);
        tablet.addEventListener('change', read);
        return () => { phone.removeEventListener('change', read); tablet.removeEventListener('change', read); };
    }, []);
    if (!mounted || reduced || !isMetalFxSupported()) return <span className="metal-line">{children}</span>;
    const font = { phone: '500 34px/40px Inter, sans-serif', tablet: '500 46px/50px Inter, sans-serif', desktop: '500 56px/60px Inter, sans-serif' }[size];
    return <span className="metal-line"><MetalText key={font} font={font} color="#ffffff" theme="dark" strength={0.9}>{children}</MetalText></span>;
}

/** The "Most popular" label on a featured package: metal on the client, a plain New badge otherwise. */
export function MetalBadgeLabel({ children }: { children: string }) {
    const mounted = useMounted();
    if (!mounted || !isMetalFxSupported()) return <span className="badge-new">{children}</span>;
    return <span className="metal-badge"><MetalBadge theme="dark">{children}</MetalBadge></span>;
}
