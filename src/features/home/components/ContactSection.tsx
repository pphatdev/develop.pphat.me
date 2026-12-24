/**
 * The contact section: a banner (heading, a readout with Phnom Penh's live time, and a glowing
 * horizon), then two cards that overlap its foot.
 * The left card has a tab per service (its blurb, then how to reach me); the right card is
 * a message form. There is no backend, so sending opens the visitor's email app with the
 * message written out, addressed to EMAIL and tagged with the chosen service.
 */

import { useEffect, useId, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react';
import { Clock, Mail, MapPin, Send } from 'lucide-react';
import { EMAIL, SERVICES, TELEGRAM_URL } from '../content';

const MESSAGE_MAX = 400;

/** Another section asks for a service's tab with this window event; its detail is the service id. */
export const CONTACT_SERVICE_EVENT = 'contact:service';

/** Short tab labels; a service without one shows its title. */
const TAB_LABELS: Record<string, string> = { frontend: 'Front-end', fullstack: 'Full-stack', agents: 'AI agents' };

const telegramHandle = '@' + new URL(TELEGRAM_URL).pathname.replace(/^\//, '');

/** Phnom Penh's time now, as "14:05"; "--:--" on the server and before hydration. */
function usePhnomPenhTime() {
    const [time, setTime] = useState('--:--');
    useEffect(() => {
        const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Phnom_Penh' });
        const tick = () => setTime(fmt.format(new Date()));
        tick();
        const id = window.setInterval(tick, 15_000);
        return () => window.clearInterval(id);
    }, []);
    return time;
}

export default function ContactSection() {
    const uid = useId();
    const [active, setActive] = useState(0);
    const [message, setMessage] = useState('');
    const [sent, setSent] = useState(false);
    const service = SERVICES[active];
    const time = usePhnomPenhTime();

    // Pricing's service rows pick the matching tab on their way here
    useEffect(() => {
        const pick = (e: Event) => {
            const i = SERVICES.findIndex((sv) => sv.id === (e as CustomEvent<string>).detail);
            if (i >= 0) setActive(i);
        };
        window.addEventListener(CONTACT_SERVICE_EVENT, pick);
        return () => window.removeEventListener(CONTACT_SERVICE_EVENT, pick);
    }, []);
    const label = (i: number) => TAB_LABELS[SERVICES[i].id] ?? SERVICES[i].title;

    // Arrow keys, Home and End move between tabs, as the ARIA tabs pattern asks
    const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
        const last = SERVICES.length - 1;
        const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const i = next < 0 ? last : next > last ? 0 : next;
        setActive(i);
        document.getElementById(`${uid}-tab-${i}`)?.focus();
    };

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const name = String(data.get('name') ?? '').trim();
        const email = String(data.get('email') ?? '').trim();
        const subject = String(data.get('subject') ?? '').trim() || service.title;
        const body = `${String(data.get('message') ?? '').trim()}\n\n${name}\n${email}`;
        const href = `mailto:${EMAIL}?subject=${encodeURIComponent(`[${label(active)}] ${subject}`)}&body=${encodeURIComponent(body)}`;
        window.location.href = href;
        setSent(true);
    };

    return (
        <section className="section contact" id="contact" data-scroll="down" aria-labelledby="contact-title">
            <div className="contact-banner">
                <span className="section-badge">Contact</span>
                <h2 className="contact-title" id="contact-title">Have a project in mind?</h2>
                <p className="contact-sub">Pick what you need and write a few lines about it. I reply to every message.</p>
                <ul className="contact-readout">
                    <li><span className="contact-readout-dot" aria-hidden="true" />Phnom Penh, UTC+7</li>
                    <li>Local time <b><time>{time}</time></b></li>
                    <li>Replies by email or Telegram</li>
                </ul>
                <span className="contact-horizon" aria-hidden="true" />
            </div>

            <div className="contact-cards">
                <div className="contact-card contact-info">
                    <div className="contact-tabs" role="tablist" aria-label="Services" style={{ '--i': active, '--n': SERVICES.length } as CSSProperties}>
                        <span className="contact-tab-pill" aria-hidden="true" />
                        {SERVICES.map((sv, i) => (
                            <button
                                key={sv.id}
                                type="button"
                                role="tab"
                                id={`${uid}-tab-${i}`}
                                aria-selected={i === active}
                                aria-controls={`${uid}-panel`}
                                tabIndex={i === active ? 0 : -1}
                                className="contact-tab"
                                onClick={() => setActive(i)}
                                onKeyDown={onTabKey}
                            >
                                {label(i)}
                            </button>
                        ))}
                    </div>
                    <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`}>
                        <h3 className="contact-card-title">{service.title}</h3>
                        <p className="contact-card-sub">{service.blurb}</p>
                        <ul className="contact-rows">
                            <li><span className="contact-icon"><MapPin aria-hidden="true" /></span>Phnom Penh, Cambodia</li>
                            <li><span className="contact-icon"><Mail aria-hidden="true" /></span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                            <li><span className="contact-icon"><Send aria-hidden="true" /></span><a href={TELEGRAM_URL}>Telegram {telegramHandle}</a></li>
                            <li><span className="contact-icon"><Clock aria-hidden="true" /></span>Phnom Penh time, UTC+7</li>
                        </ul>
                    </div>
                </div>

                <form className="contact-card contact-form" onSubmit={onSubmit}>
                    <h3 className="contact-card-title">Send a message</h3>
                    <p className="contact-card-sub">Topic: {service.title}</p>
                    <div className="contact-fields">
                        <label className="contact-field">
                            <span>Full name</span>
                            <input name="name" type="text" autoComplete="name" placeholder="Jane Smith" required />
                        </label>
                        <label className="contact-field">
                            <span>Email address</span>
                            <input name="email" type="email" autoComplete="email" placeholder="jane@company.com" required />
                        </label>
                        <label className="contact-field contact-field--wide">
                            <span>Subject</span>
                            <input name="subject" type="text" placeholder="What are you building?" />
                        </label>
                        <label className="contact-field contact-field--wide">
                            <span>
                                Message
                                <em aria-hidden="true">{message.length}/{MESSAGE_MAX}</em>
                            </span>
                            <textarea
                                name="message"
                                rows={4}
                                maxLength={MESSAGE_MAX}
                                placeholder="Tell me a little about your project"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                required
                            />
                        </label>
                    </div>
                    <div className="contact-actions">
                        <button type="submit" className="btn btn--slide contact-send">
                            <span className="btn-slide-label">Send message</span>
                            <span className="btn-slide-arrow" aria-hidden="true">
                                <svg viewBox="0 0 16 16" width="16" height="16"><path d="M5 11 11 5M6 5h5v5" /></svg>
                            </span>
                        </button>
                        <p className="contact-note" role="status">
                            {sent ? <>Your email app should open with the message. If it doesn&rsquo;t, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</> : 'Opens your email app with the message ready to send.'}
                        </p>
                    </div>
                </form>
            </div>
        </section>
    );
}
