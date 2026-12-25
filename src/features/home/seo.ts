/**
 * Head tags and schema.org data for the services page at `/`.
 * Kept apart from the page component so tests can check them without rendering.
 */

import {
    CONTACT_URL, EMAIL, FAQS, GITHUB_URL, LINKEDIN_URL, PROJECTS,
    SERVICES, STACK, TEAM, TELEGRAM_URL, X_URL,
} from './content';
import { SITE_FONT_LINKS } from '@/features/site/components/SiteChrome';

export const SITE = 'https://pphat.dev/';
export const API = 'https://api.pphat.me';
export const OG_IMAGE = `${SITE}og.png`;
export const OG_IMAGE_WIDTH = '1200';
export const OG_IMAGE_HEIGHT = '630';
export const OG_IMAGE_ALT = 'PPhat — Web apps, APIs and AI agents, built end to end by LEAT Sophat and team in Phnom Penh.';
export const TWITTER_HANDLE = '@pphatdev';
export const SEO_TITLE = 'PPhat · Web apps, APIs and AI agents';
export const SEO_DESCRIPTION = 'LEAT Sophat (PPhat), senior front-end developer in Phnom Penh. React & Next.js web apps, APIs, back ends and AI agents built end to end — worldwide.';

export const LOGO_PATH = 'M10 11l-4 5 4 5M22 11l4 5-4 5M18 9l-4 14';

/** Data-URI SVG fallback kept for reference; pages link to the static files in public/ so search crawlers index them. */
export const FAVICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='#121212'/><path d='${LOGO_PATH}' stroke='#3dd598' stroke-width='2.4' fill='none' stroke-linecap='square'/></svg>`,
    );

const KNOWS_ABOUT = [...new Set(STACK.flatMap((g) => g.tools))];
const PERSON_ID = 'https://pphat.me/#person';
const WEBSITE_ID = `${SITE}#website`;
const WEBPAGE_ID = `${SITE}#webpage`;
const SERVICE_ID = `${SITE}#service`;
const IMAGE_ID = `${SITE}#primaryimage`;
const PROJECTS_ID = `${SITE}#projects`;
const FAQ_ID = `${SITE}#faq`;

const ADDRESS = {
    '@type': 'PostalAddress',
    addressLocality: 'Phnom Penh',
    addressCountry: 'KH',
} as const;

export const STRUCTURED_DATA = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'WebSite',
            '@id': WEBSITE_ID,
            url: SITE,
            name: 'PPhat',
            alternateName: 'pphat.dev',
            description: SEO_DESCRIPTION,
            inLanguage: 'en',
            publisher: { '@id': PERSON_ID },
        },
        {
            '@type': 'WebPage',
            '@id': WEBPAGE_ID,
            url: SITE,
            name: SEO_TITLE,
            description: SEO_DESCRIPTION,
            inLanguage: 'en',
            dateModified: '2026-12-24',
            isPartOf: { '@id': WEBSITE_ID },
            about: { '@id': SERVICE_ID },
            mainEntity: { '@id': SERVICE_ID },
            primaryImageOfPage: {
                '@type': 'ImageObject',
                '@id': IMAGE_ID,
                url: OG_IMAGE,
                contentUrl: OG_IMAGE,
                width: Number(OG_IMAGE_WIDTH),
                height: Number(OG_IMAGE_HEIGHT),
                caption: SEO_TITLE,
            },
        },
        {
            '@type': 'ProfessionalService',
            '@id': SERVICE_ID,
            name: 'PPhat',
            alternateName: 'pphat.dev',
            url: SITE,
            description: SEO_DESCRIPTION,
            image: { '@id': IMAGE_ID },
            logo: `${SITE}icon-512.png`,
            email: EMAIL,
            areaServed: 'Worldwide',
            address: ADDRESS,
            founder: { '@id': PERSON_ID },
            member: TEAM.map((m) =>
                m.url === 'https://pphat.me'
                    ? { '@id': PERSON_ID }
                    : {
                        '@type': 'Person',
                        name: m.name,
                        jobTitle: m.role,
                        ...(m.url ? { url: m.url } : {}),
                        ...(m.photo ? { image: m.photo.replace(/size=\d+/, 'size=460') } : {}),
                    },
            ),
            knowsAbout: KNOWS_ABOUT,
            sameAs: ['https://pphat.me', GITHUB_URL, LINKEDIN_URL, TELEGRAM_URL, X_URL],
            contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'sales',
                email: EMAIL,
                url: CONTACT_URL,
                availableLanguage: 'English',
            },
            hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'Services',
                itemListElement: SERVICES.map((s) => ({
                    '@type': 'Offer',
                    itemOffered: {
                        '@type': 'Service',
                        name: s.title,
                        description: s.blurb,
                        serviceType: s.title,
                        areaServed: 'Worldwide',
                        provider: { '@id': SERVICE_ID },
                    },
                })),
            },
        },
        {
            '@type': 'Person',
            '@id': PERSON_ID,
            name: 'Sophat LEAT',
            alternateName: ['PPhat', 'LEAT Sophat'],
            url: 'https://pphat.me',
            image: 'https://github.com/pphatdev.png?size=460',
            email: EMAIL,
            jobTitle: 'Senior Front-end Developer & UI/UX Designer',
            address: ADDRESS,
            worksFor: { '@id': SERVICE_ID },
            knowsAbout: KNOWS_ABOUT,
            sameAs: [SITE, GITHUB_URL, LINKEDIN_URL, TELEGRAM_URL, X_URL],
        },
        {
            '@type': 'ItemList',
            '@id': PROJECTS_ID,
            name: 'Recent work',
            numberOfItems: PROJECTS.length,
            itemListElement: PROJECTS.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: p.name,
                    description: p.blurb,
                    url: p.url,
                    keywords: p.tags.join(', '),
                    author: { '@id': PERSON_ID },
                },
            })),
        },
        {
            '@type': 'FAQPage',
            '@id': FAQ_ID,
            isPartOf: { '@id': WEBPAGE_ID },
            mainEntity: FAQS.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.answer,
                },
            })),
        },
    ],
};

/** JSON for a `<script type="application/ld+json">` block, with `<` and line separators escaped. */
export const jsonLd = (data: unknown): string =>
    JSON.stringify(data)
        .replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');

/** Shared static icon and manifest links used by the document head. */
export const SITE_ICON_LINKS = [
    { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    { rel: 'icon', href: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
    { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    { rel: 'manifest', href: '/site.webmanifest' },
];

/** The route's `head()` value. */
export function homeHead(stylesheet: string) {
    return {
        meta: [
            { title: SEO_TITLE },
            { name: 'description', content: SEO_DESCRIPTION },
            { name: 'robots', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' },
            { name: 'googlebot', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' },
            { name: 'author', content: 'Sophat LEAT (PPhat)' },
            { name: 'creator', content: 'Sophat LEAT (PPhat)' },
            { name: 'publisher', content: 'PPhat' },
            { name: 'application-name', content: 'pphat.dev' },
            { name: 'theme-color', content: '#121212' },
            { name: 'color-scheme', content: 'dark' },
            { property: 'og:type', content: 'website' },
            { property: 'og:site_name', content: 'PPhat' },
            { property: 'og:locale', content: 'en_US' },
            { property: 'og:url', content: SITE },
            { property: 'og:title', content: SEO_TITLE },
            { property: 'og:description', content: SEO_DESCRIPTION },
            { property: 'og:image', content: OG_IMAGE },
            { property: 'og:image:secure_url', content: OG_IMAGE },
            { property: 'og:image:type', content: 'image/png' },
            { property: 'og:image:width', content: OG_IMAGE_WIDTH },
            { property: 'og:image:height', content: OG_IMAGE_HEIGHT },
            { property: 'og:image:alt', content: OG_IMAGE_ALT },
            { name: 'twitter:card', content: 'summary_large_image' },
            { name: 'twitter:site', content: TWITTER_HANDLE },
            { name: 'twitter:creator', content: TWITTER_HANDLE },
            { name: 'twitter:url', content: SITE },
            { name: 'twitter:title', content: SEO_TITLE },
            { name: 'twitter:description', content: SEO_DESCRIPTION },
            { name: 'twitter:image', content: OG_IMAGE },
            { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
        ],
        links: [
            { rel: 'canonical', href: SITE },
            ...SITE_ICON_LINKS,
            { rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: `${SITE}llms.txt` },
            { rel: 'alternate', type: 'text/plain', title: 'api.pphat.me llms.txt', href: `${API}/llms.txt` },
            ...SITE_FONT_LINKS,
            { rel: 'stylesheet', href: stylesheet },
        ],
        scripts: [{ type: 'application/ld+json', children: jsonLd(STRUCTURED_DATA) }],
    };
}
