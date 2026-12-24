/**
 * Content of the services page at `/`. Plain data, so copy and prices change here and
 * nowhere else. Facts come from pphat.me's public content (api.pphat.me/llms.txt, the
 * FAQs and the project pages) and github.com/pphatdev/skills.
 *
 * Planned in .agent/skills/develop-pphat-me-design (screens.md › Home, copy.md › Home).
 */

export interface Service {
    id: string;
    title: string;
    blurb: string;
    features: string[];
    stack: string[];
    /** The one service card to highlight (Border beam, Pulse outside). */
    featured?: boolean;
}

export interface Project {
    name: string;
    blurb: string;
    tags: string[];
    /** True when it was built for a client rather than as a personal or open-source project. */
    client?: boolean;
    url: string;
}

export interface StackGroup {
    area: string;
    tools: string[];
}

export interface AgentBlock {
    title: string;
    text: string;
    link?: { label: string; url: string };
}

/** One person on the team, shown in "Meet my team". */
export interface TeamMember {
    name: string;
    role: string;
    /** Square photo: an absolute URL or a path in public/, e.g. "/team/sophat.jpg". Without one, the card shows the name's initial. */
    photo?: string;
    /** The person's own site; makes the card a link. */
    url?: string;
}

/** One priced package. `price` is shown as written, e.g. "$1,200" or "From $600". */
export interface Package {
    /** The `Service.id` this package belongs to. */
    service: string;
    name: string;
    price: string;
    /** Shown after the price, e.g. "per project" or "per month". */
    unit?: string;
    summary: string;
    features: string[];
    /** At most one per service: drawn as the recommended package. */
    featured?: boolean;
}

export interface Faq {
    question: string;
    answer: string;
}

export const CONTACT_URL = 'https://pphat.me/contact';
/** The public contact address, as published on pphat.me/contact; the only email on the page. */
export const EMAIL = 'info.sophat@gmail.com';
/** Telegram: @Sophat_LEAT. */
export const TELEGRAM_URL = 'https://t.me/Sophat_LEAT';
export const PROJECTS_URL = 'https://pphat.me/projects';
export const GITHUB_URL = 'https://github.com/pphatdev';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/pphatdev';
export const X_URL = 'https://x.com/pphatdev';
export const SKILLS_URL = 'https://github.com/pphatdev/skills';
export const REGISTRY_URL = 'https://registry.pphat.me';

export const SERVICES: Service[] = [
    {
        id: 'frontend',
        featured: true,
        title: 'Front-end web apps',
        blurb: 'Fast, responsive and accessible interfaces in React and Next.js.',
        features: [
            'Marketing sites and landing pages',
            'Dashboards and admin panels',
            'E-commerce storefronts',
            'SEO, performance and accessibility built in',
        ],
        stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    },
    {
        id: 'fullstack',
        title: 'Full-stack and back-end',
        blurb: 'APIs, databases and admin tools your front end can rely on.',
        features: [
            'REST APIs with GitHub, Google and email sign-in',
            'Content management and admin roles',
            'File, image and asset delivery',
            'Deploys to Cloudflare, Vercel or Netlify',
        ],
        stack: ['Node.js', 'Express', 'Laravel', 'PostgreSQL', 'MySQL'],
    },
    {
        id: 'agents',
        title: 'AI agents and automation',
        blurb: 'Agents and AI features that do real work in your product and team.',
        features: [
            'An AI assistant inside your product',
            'Agent skills tailored to your team’s workflow',
            'llms.txt so AI tools can read your site',
        ],
        stack: ['Agent Skills', 'llms.txt', 'Cloudflare Workers'],
    },
];

export const PROJECTS: Project[] = [
    {
        name: 'Red Ant Express Cambodia',
        blurb: 'Logistics and delivery website with service discovery, tracking and contact.',
        tags: ['Laravel', 'Tailwind CSS', 'jQuery'],
        client: true,
        url: 'https://pphat.me/projects/red-ant-express',
    },
    {
        name: 'King Mart Shop',
        blurb: 'Online shopping for King Mart Cambodia, with categories, promotions and app access.',
        tags: ['Laravel', 'JavaScript', 'Tailwind CSS'],
        client: true,
        url: 'https://pphat.me/projects/king-mart-shop',
    },
    {
        name: 'admin.pphat.me',
        blurb: 'The control panel behind pphat.me: posts, projects, media and live traffic, with roles.',
        tags: ['TanStack Start', 'React', 'Cloudflare Workers'],
        url: 'https://pphat.me/projects/admin-pphat-me',
    },
    {
        name: 'registry.pphat.me',
        blurb: 'A CLI that adds icons, UI components and AI agent skills to a project in one command.',
        tags: ['Next.js', 'TypeScript', 'MDX'],
        url: 'https://pphat.me/projects/registry-pphat-me',
    },
    {
        name: 'notes.pphat.me',
        blurb: 'A keyboard-first start page for bookmarks, tasks and notes that syncs when you sign in.',
        tags: ['Next.js', 'Cloudflare Workers', 'Zod'],
        url: 'https://pphat.me/projects/notes-pphat-me',
    },
    {
        name: 'CDN API · StackDev',
        blurb: 'Image optimisation, file management and asset delivery behind JWT auth.',
        tags: ['Express', 'TypeScript', 'SQLite'],
        url: 'https://pphat.me/projects/cdn-api-stackdev',
    },
];

/** Total published projects on pphat.me (api.pphat.me/llms.txt). */
export const PROJECT_COUNT = 17;

export const STACK: StackGroup[] = [
    { area: 'Front end', tools: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'TanStack Start'] },
    { area: 'Back end', tools: ['Node.js', 'Express', 'Laravel (PHP)'] },
    { area: 'Databases', tools: ['PostgreSQL', 'MySQL', 'SQLite'] },
    { area: 'Design', tools: ['Figma'] },
    { area: 'Hosting', tools: ['Cloudflare Workers', 'Vercel', 'Netlify'] },
    { area: 'Testing', tools: ['Vitest', 'Zod'] },
    { area: 'AI agents', tools: ['Claude Code', 'Claude', 'Gemini', 'GPT'] },
];

export const AGENTS: AgentBlock[] = [
    {
        title: 'Agents I build for you',
        text: 'AI features inside your product, and agent skills that teach your team’s coding agents how you plan, review and ship.',
    },
    {
        title: 'Skills I’ve published',
        text: '29 open-source agent skills in the SKILL.md format, from planning and debugging to security reviews and design-as. The @pphatdev/registry CLI installs them in one command.',
        link: { label: 'Browse the skills ↗', url: SKILLS_URL },
    },
    {
        title: 'How I work with agents',
        text: 'I use coding agents with my own skills for planning, reviews and tests, so routine work moves faster and your budget goes into the product.',
    },
];

/**
 * Priced packages, grouped on the page by service in SERVICES order.
 * Empty until real prices are set: the Pricing section then asks for a quote instead.
 *
 * Example entry:
 * { service: 'frontend', name: 'Landing page', price: '$…', unit: 'per project',
 *   summary: 'One page that explains your product and collects leads.',
 *   features: ['Responsive build', 'SEO set-up', 'Analytics'], featured: true }
 */
export const TEAM: TeamMember[] = [
    {
        name: 'LEAT Sophat (PPhat)',
        role: 'Senior Front-end Developer & UI/UX Designer',
        photo: 'https://github.com/pphatdev.png?size=128',
        url: 'https://pphat.me',
    },
    {
        name: 'HUN Sopheak',
        role: 'Web Developer & DevOps Engineer',
        photo: 'https://github.com/Sopheak-HUN.png?size=128',
        url: 'https://sopheak.dev',
    },
    {
        name: 'SUON Sokkean',
        role: 'Backend Developer',
        photo: 'https://github.com/Sokkean.png?size=128',
        url: 'https://sokkean.site',
    },
    {
        name: 'SOUN Sochea',
        role: 'Senior QA Engineer',
        photo: 'https://github.com/socheasoun.png?size=128',
        url: 'https://github.com/socheasoun',
    },
];

export const PACKAGES: Package[] = [];

/** A Thinking orbs state, picked to match what an agent is doing. */
export type OrbState = 'weaving' | 'shaping' | 'composing' | 'connecting' | 'solving' | 'searching' | 'working';

export type BuildAgentId = 'planner' | 'designer' | 'builder';

/**
 * The hero's self-building canvas: three agent cursors build a CMS front end (sidebar, posts
 * table, editor, publish) while they message the task each one takes. An illustration of how
 * a project moves, shown as "Example build". It is not a live job and makes no claim about a
 * real client.
 */
/** The three agent cursors every hero story shares. */
export const BUILD_AGENTS = [
    { id: 'planner', name: 'Planner', color: '#55cfff' },
    { id: 'designer', name: 'Designer', color: '#3dd598' },
    { id: 'builder', name: 'Builder', color: '#b79cff' },
] satisfies { id: BuildAgentId; name: string; color: string }[];

export interface BuildTask {
    agent: BuildAgentId;
    /** What the agent says when it takes the task. */
    say: string;
    orb: OrbState;
}

/** Hero story 1 of 2: the agents build a client portal, from header to live URL. */
export const AGENT_PORTAL = {
    label: 'Website portal',
    brief: 'Build a client portal: a branded front page, sign-in, and pages for invoices, projects and support.',
    agents: BUILD_AGENTS,
    tasks: [
        { agent: 'planner', say: 'Laying out the header', orb: 'weaving' },
        { agent: 'designer', say: 'Drawing the hero', orb: 'shaping' },
        { agent: 'builder', say: 'Writing the headline', orb: 'composing' },
        { agent: 'planner', say: 'Adding the portal pages', orb: 'working' },
        { agent: 'designer', say: 'Bringing in the brand colour', orb: 'searching' },
        { agent: 'builder', say: 'Publishing the portal', orb: 'connecting' },
    ] satisfies BuildTask[],
    blocks: { header: 'Header', cards: 'Portal pages', swatch: 'Brand colour' },
    portal: {
        draft: 'preview.local',
        newTab: 'New tab',
        url: 'portal.yourclient.com',
        brand: 'Northwind',
        nav: ['Home', 'Invoices', 'Projects', 'Support'],
        signIn: 'Sign in',
        headline: 'Everything for your account, in one place',
        cta: 'Get started',
        cards: [
            { title: 'Invoices', value: '12', note: '2 due this week' },
            { title: 'Projects', value: '3', note: 'All on track' },
            { title: 'Support', value: '1', note: 'Reply in 2 h' },
        ],
        publish: 'Publish',
    },
    done: 'Portal live',
};

/** Hero story 2 of 2: the agents audit a site's SEO, fix what it finds, and it climbs. */
export const AGENT_SEO = {
    label: 'SEO services',
    brief: 'Our site is hard to find. Audit it, fix the issues, and get it ranking for “web design Phnom Penh”.',
    tasks: [
        { agent: 'planner', say: 'Running the audit', orb: 'searching' },
        { agent: 'designer', say: 'Writing the search snippet', orb: 'composing' },
        { agent: 'builder', say: 'Adding the sitemap and schema', orb: 'weaving' },
        { agent: 'planner', say: 'Compressing the images', orb: 'working' },
        { agent: 'designer', say: 'Re-running the audit', orb: 'solving' },
        { agent: 'builder', say: 'Asking search to re-crawl', orb: 'connecting' },
    ] satisfies BuildTask[],
    blocks: { audit: 'Audit', sitemap: 'Sitemap' },
    seo: {
        site: 'yourstudio.com',
        score: { before: 54, after: 96, label: 'SEO score' },
        vitals: [
            { name: 'LCP', before: '4.1 s', after: '1.2 s' },
            { name: 'CLS', before: '0.21', after: '0.02' },
            { name: 'INP', before: '380 ms', after: '90 ms' },
        ],
        preview: {
            label: 'Search preview',
            path: 'yourstudio.com › services',
            empty: 'Untitled page',
            title: 'Web design in Phnom Penh · Your Studio',
            description: 'Fast, accessible websites for Cambodian businesses. See our work, prices and how we can start this month.',
        },
        issues: [
            'Meta description missing',
            'No sitemap.xml',
            'No structured data',
            'Images not compressed',
        ],
        recrawl: 'Request re-crawl',
        toast: 'Ranking #2 · web design Phnom Penh',
    },
    done: 'Ranking #2',
};

export const FAQS: Faq[] = [
    {
        question: 'What do you build with?',
        answer: 'React, Next.js, TypeScript and Tailwind CSS on the front end; Node.js, Express and Laravel with PostgreSQL or MySQL on the back end. I deploy on Cloudflare, Vercel or Netlify.',
    },
    {
        question: 'Where are you based? Do you work remotely?',
        answer: 'I’m in Phnom Penh, Cambodia, and work remotely with clients around the world.',
    },
    {
        question: 'How much experience do you have?',
        answer: 'I’ve built for the web professionally since 2021: more than five years of front-end development.',
    },
    {
        question: 'How do we start?',
        answer: 'Send a message through the contact form or on LinkedIn with what you want to build. I’ll reply with questions and a quote.',
    },
    {
        question: 'Can I see your code?',
        answer: 'Yes. Much of my work is open source on GitHub, including the skills and several of the projects above.',
    },
];
