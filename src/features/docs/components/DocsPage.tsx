/**
 * Sample documentation page for api.pphat.me, rendered through React and the root shell.
 * Content is plain data so new sections only need a new entry in SECTIONS.
 */

type DocSection = {
    id: string
    title: string
    body: string
    code?: string
}

const API = 'https://api.pphat.me'

const SECTIONS: Array<DocSection> = [
    {
        id: 'getting-started',
        title: 'Getting started',
        body: 'Every endpoint lives under /v1/api and speaks JSON. Public content needs no credentials, so the first request can be a plain curl.',
        code: `curl ${API}/v1/api/services/public`,
    },
    {
        id: 'authentication',
        title: 'Authentication',
        body: 'Sign in with GitHub, Google or email, then send the JWT as a Bearer token. Content writes are admin-only.',
        code: `curl ${API}/v1/api/auth/me \\\n    -H "Authorization: Bearer $TOKEN"`,
    },
    {
        id: 'lists',
        title: 'Lists and pagination',
        body: 'List endpoints accept page, limit, search and sort as query parameters.',
        code: `curl "${API}/v1/api/articles?page=1&limit=10&sort=desc"`,
    },
    {
        id: 'fair-use',
        title: 'Fair use',
        body: 'Requests under /v1/api are rate-limited per client, and public reads are cached at the edge.',
    },
    {
        id: 'llms',
        title: 'llms.txt',
        body: 'Every public page on pphat.me has a plain-text twin for language models, built from the same published content.',
        code: `curl ${API}/llms.txt`,
    },
]

export default function DocsPage() {
    return (
        <main className="demo-page">
            <header className="mb-10">
                <p className="island-kicker mb-3">Documentation</p>
                <h1 className="display-title text-4xl font-bold sm:text-5xl">api.pphat.me</h1>
                <p className="demo-muted mt-4 max-w-2xl text-lg">The REST API behind pphat.me: articles, projects, profile content and AI, served from Cloudflare's edge.</p>
            </header>

            <div className="grid gap-8 md:grid-cols-[200px_1fr]">
                <nav aria-label="On this page" className="md:sticky md:top-6 md:self-start">
                    <p className="island-kicker mb-3">On this page</p>
                    <ul className="space-y-2 text-sm">
                        {SECTIONS.map((section) => (
                            <li key={section.id}>
                                <a href={`#${section.id}`} className="nav-link">{section.title}</a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="space-y-6">
                    {SECTIONS.map((section) => (
                        <section key={section.id} id={section.id} className="island-shell scroll-mt-6 rounded-2xl p-6">
                            <h2 className="display-title text-2xl font-bold">{section.title}</h2>
                            <p className="demo-muted mt-2">{section.body}</p>
                            {section.code && (
                                <pre className="demo-code-block mt-4 overflow-x-auto text-sm"><code>{section.code}</code></pre>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </main>
    )
}
