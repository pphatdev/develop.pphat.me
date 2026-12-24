/**
 * libraries-dev effects used on the services page, placed by that skill's decision rules:
 *
 * - BeamCta: Border beam, Pulse outside, on the contact CTA (a button to highlight). The glow
 *   stays outside the pill, so the white fill and its label keep full contrast.
 * - AgentAvatar: Bot avatars on the Agents cards (anything avatar-related for an agent).
 * - MetalHeadline: Liquid metal, Text type, on the hero title's second line (a key headline),
 *   drawn in the title's italic serif (Instrument Serif).
 * - MetalBadgeLabel: Liquid metal, Badge type, on a featured price package.
 * - BeamCard: Border beam, Pulse outside, on the featured service card.
 *
 * The hero's self-building canvas (agent cursors, Thinking orbs + Border beam) lives in AgentBuild.tsx,
 * and the fluid behind it in FluidCursor.tsx.
 *
 * Every wrapper renders the plain element on the server and before hydration, and swaps
 * in the effect only after mount (canvas and WebGL are client-only). Under
 * prefers-reduced-motion the effects that don't handle it themselves stay off.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { BorderBeam } from 'border-beam';
import { BotAvatar } from 'bot-avatars';
import { MetalBadge, MetalText, isMetalFxSupported } from 'metal-fx';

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

/**
 * A card that stands out in its row: a glow that breathes outside its edge. The card needs an
 * opaque fill and a 1px border for the pulse to ride. The pulse handles reduced motion itself
 * (it stays off), so the card's accent border is the cue that doesn't move.
 */
export function BeamCard({ children }: { children: ReactNode }) {
    return (
        <BorderBeam className="beam-card" size="pulse-outside" colorVariant="ocean" theme="dark">
            {children}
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
 * The canvas font of the hero's metal line at each breakpoint. It must stay in step with
 * site.css (.hero h1 .metal-line): italic Instrument Serif at 72/76, 54/58 at 900px and
 * under, 42/46 under 640px.
 */
const METAL_FONT = {
    phone: 'italic 400 42px/46px "Instrument Serif", serif',
    tablet: 'italic 400 54px/58px "Instrument Serif", serif',
    desktop: 'italic 400 72px/76px "Instrument Serif", serif',
};

/**
 * A headline line in liquid metal (MetalText). The font follows the hero title's size at
 * each breakpoint, so the metal sits exactly on the type, and the metal waits for the web
 * font so it never draws in a fallback face. Plain text on the server, without WebGL2 and
 * under reduced motion.
 */
export function MetalHeadline({ children }: { children: string }) {
    const mounted = useMounted();
    const reduced = usePrefersReducedMotion();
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
    const font = METAL_FONT[size];
    const [loaded, setLoaded] = useState<string | null>(null);
    useEffect(() => {
        let live = true;
        document.fonts.load(font, children).then(() => { if (live) setLoaded(font); }, () => {});
        return () => { live = false; };
    }, [font, children]);
    if (!mounted || reduced || loaded !== font || !isMetalFxSupported()) return <span className="metal-line">{children}</span>;
    return <span className="metal-line"><MetalText key={font} font={font} color="#ffffff" theme="dark" strength={0.9}>{children}</MetalText></span>;
}

/** The "Most popular" label on a featured package: metal on the client, a plain New badge otherwise. */
export function MetalBadgeLabel({ children }: { children: string }) {
    const mounted = useMounted();
    if (!mounted || !isMetalFxSupported()) return <span className="badge-new">{children}</span>;
    return <span className="metal-badge"><MetalBadge theme="dark">{children}</MetalBadge></span>;
}
