/**
 * Head tags and schema.org data for the services page at `/`.
 * Kept apart from the page component so tests can check them without rendering.
 */

import { GITHUB_URL, LINKEDIN_URL, SERVICES, X_URL } from './content';
import { SITE_FONT_LINKS } from '@/features/site/components/SiteChrome';

export const SITE = 'https://develop.pphat.me/';
export const DOCS = `${SITE}docs`;
export const API = 'https://api.pphat.me';
export const SEO_TITLE = 'PPhat · Web apps, APIs and AI agents';
export const SEO_DESCRIPTION = 'LEAT Sophat (PPhat), senior front-end developer in Phnom Penh: web apps, APIs, back ends and AI agents, with work, tech stack and pricing.';

export const LOGO_PATH = 'M10 11l-4 5 4 5M22 11l4 5-4 5M18 9l-4 14';

/** The favicon keeps the brand green; on the page itself the mark is drawn in `--text`. */
export const FAVICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='#121212'/><path d='${LOGO_PATH}' stroke='#3dd598' stroke-width='2.4' fill='none' stroke-linecap='square'/></svg>`,
    );

export const STRUCTURED_DATA = {
    '@context': 'https://schema.org',
    '@graph': [
        { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: 'PPhat services', description: SEO_DESCRIPTION, inLanguage: 'en', publisher: { '@id': 'https://pphat.me/#person' } },
        {
            '@type': 'ProfessionalService', '@id': `${SITE}#service`, name: 'PPhat', url: SITE, description: SEO_DESCRIPTION,
            areaServed: 'Worldwide', address: { '@type': 'PostalAddress', addressLocality: 'Phnom Penh', addressCountry: 'KH' },
            founder: { '@id': 'https://pphat.me/#person' },
            hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Services', itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.blurb } })) },
        },
        { '@type': 'Person', '@id': 'https://pphat.me/#person', name: 'Sophat LEAT', alternateName: 'PPhat', url: 'https://pphat.me', jobTitle: 'Senior Front End Developer', sameAs: [GITHUB_URL, LINKEDIN_URL, X_URL] },
    ],
};

/** JSON for a `<script type="application/ld+json">` block, with `<` escaped so it cannot close the tag. */
export const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

/** The route's `head()` value. */
export function homeHead(stylesheet: string) {
    return {
        meta: [
            { title: SEO_TITLE },
            { name: 'description', content: SEO_DESCRIPTION },
            { name: 'robots', content: 'index, follow, max-snippet:-1, max-image-preview:large' },
            { name: 'author', content: 'Sophat LEAT (PPhat)' },
            { name: 'theme-color', content: '#121212' },
            { name: 'color-scheme', content: 'dark' },
            { property: 'og:type', content: 'website' },
            { property: 'og:site_name', content: 'PPhat' },
            { property: 'og:locale', content: 'en_US' },
            { property: 'og:url', content: SITE },
            { property: 'og:title', content: SEO_TITLE },
            { property: 'og:description', content: SEO_DESCRIPTION },
            { name: 'twitter:card', content: 'summary' },
            { name: 'twitter:title', content: SEO_TITLE },
            { name: 'twitter:description', content: SEO_DESCRIPTION },
        ],
        links: [
            { rel: 'canonical', href: SITE },
            { rel: 'icon', href: FAVICON },
            { rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: `${API}/llms.txt` },
            ...SITE_FONT_LINKS,
            { rel: 'stylesheet', href: stylesheet },
        ],
        scripts: [{ type: 'application/ld+json', children: jsonLd(STRUCTURED_DATA) }],
    };
}
