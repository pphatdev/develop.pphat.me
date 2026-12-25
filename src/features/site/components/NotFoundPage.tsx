import { Link, useRouterState } from '@tanstack/react-router';
import { CONTACT_URL } from '@/features/home/content';
import { SiteNav, SkipLink } from './SiteChrome';

/**
 * Fallback 404 screen for unknown paths. Marks itself `noindex, follow` so mistyped URLs
 * never pollute search results while keeping crawl equity flowing back to `/`.
 */
export default function NotFoundPage() {
    const pathname = useRouterState({ select: (s) => s.location.pathname });
    return (
        <>
            <title>Page not found · pphat.dev</title>
            <meta name="robots" content="noindex, follow" />
            <div className="pp-site">
                <SkipLink target="main" />
                <div className="app" id="top">
                    <SiteNav brandHref="/" brandLabel="PPhat, go to home page" />
                    <main id="main">
                        <section className="hero" aria-labelledby="not-found-title">
                            <span className="hero-badge"><b>404</b><span className="hero-badge-dim">· Page not found</span></span>
                            <h1 id="not-found-title">Page not found.</h1>
                            <p className="subtitle">There&rsquo;s nothing at {pathname}. Head back to the services page or get in touch about a project.</p>
                            <div className="buttons">
                                <Link className="btn btn--primary" to="/">See my services</Link>
                                <a className="btn btn--secondary" href={CONTACT_URL}>Start a project</a>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </>
    );
}
