/**
 * Sends the contact form to api.pphat.me (POST /v1/api/contact), which saves the message to
 * the admin Inbox and emails it to me.
 *
 * The browser never calls the API itself: the API's CORS list and this site's CSP only allow
 * same-site calls. So the form calls this server function, and the Worker forwards the
 * message. The API rate-limits contact by IP, and from here every visitor would share the
 * Worker's IP, so the visitor's own IP is forwarded with ADMIN_PROXY_SECRET (a Worker secret,
 * the same value the API holds). Without the secret the message still goes through, but all
 * visitors share one limit.
 */

import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader, getRequestHost } from '@tanstack/react-start/server';
import { API } from './seo';

/** The API's own limits (contact.controller.ts), checked here first for a quicker answer. */
export const CONTACT_LIMITS = { name: 100, email: 254, subject: 200, messageMin: 10, messageMax: 5000 } as const;

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export type ContactInput = { name: string; email: string; subject: string; message: string; website: string };
export type ContactResult = { ok: true } | { ok: false; error: string };

const GENERIC_ERROR = 'The message didn’t go through. Please try again in a minute.';

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
/** One-line fields: no line breaks. */
const line = (v: unknown) => text(v).replace(/[\r\n]+/g, ' ');

/** Trims the fields and returns them, or a message saying what to fix. */
export function checkContact(raw: unknown): ContactInput | string {
    const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const fields: ContactInput = {
        name: line(input.name),
        email: text(input.email),
        subject: line(input.subject),
        message: text(input.message),
        website: text(input.website),
    };
    const { name, email, subject, message } = fields;
    if (!name || !email || !message) return 'Please fill in your name, email and message.';
    if (name.length > CONTACT_LIMITS.name) return `Your name can be at most ${CONTACT_LIMITS.name} characters.`;
    if (email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) return 'Please check your email address.';
    if (subject.length > CONTACT_LIMITS.subject) return `The subject can be at most ${CONTACT_LIMITS.subject} characters.`;
    if (message.length < CONTACT_LIMITS.messageMin) return `Please write at least ${CONTACT_LIMITS.messageMin} characters.`;
    if (message.length > CONTACT_LIMITS.messageMax) return `The message can be at most ${CONTACT_LIMITS.messageMax} characters.`;
    return fields;
}

/** True unless the browser says the call came from another site. */
function sameSite(): boolean {
    const origin = getRequestHeader('origin');
    if (!origin) return getRequestHeader('sec-fetch-site') !== 'cross-site';
    try {
        return new URL(origin).host === getRequestHost();
    } catch {
        return false;
    }
}

/**
 * The form's server function. The input is checked again here, on the server, so the API
 * only ever sees clean fields.
 */
export const sendContact = createServerFn({ method: 'POST' })
    .validator((raw: ContactInput) => raw)
    .handler(async ({ data }): Promise<ContactResult> => {
        if (!sameSite()) return { ok: false, error: 'Forbidden' };

        const fields = checkContact(data);
        if (typeof fields === 'string') return { ok: false, error: fields };
        // Only bots fill the hidden "website" field: tell them it worked and drop it.
        if (fields.website) return { ok: true };

        const secret = process.env.ADMIN_PROXY_SECRET;
        const ip = getRequestHeader('cf-connecting-ip');
        if (!secret) console.warn('[contact] ADMIN_PROXY_SECRET is not set; all visitors share one rate limit');

        try {
            const res = await fetch(`${API}/v1/api/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(secret && ip ? { 'X-Admin-Proxy-Secret': secret, 'X-Admin-Client-IP': ip } : {}),
                },
                body: JSON.stringify({ name: fields.name, email: fields.email, subject: fields.subject || undefined, message: fields.message }),
                signal: AbortSignal.timeout(10_000),
            });
            if (res.ok) return { ok: true };

            if (res.status === 429) return { ok: false, error: 'Too many messages in a short time. Please wait a minute and try again.' };
            const detail = (await res.json().catch(() => ({}))) as { error?: unknown };
            if ((res.status === 400 || res.status === 422) && typeof detail.error === 'string') return { ok: false, error: detail.error };
            console.error('[contact] API answered', res.status, detail.error);
            return { ok: false, error: GENERIC_ERROR };
        } catch (error) {
            console.error('[contact] API call failed:', error instanceof Error ? error.message : error);
            return { ok: false, error: GENERIC_ERROR };
        }
    });
