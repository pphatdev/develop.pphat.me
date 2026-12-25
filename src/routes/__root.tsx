import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import appCss from '@/styles.css?url'
import siteCss from '@/features/site/site.css?url'
import NotFoundPage from '@/features/site/components/NotFoundPage'
import { SITE_FONT_LINKS } from '@/features/site/components/SiteChrome'
import { SITE_ICON_LINKS } from '@/features/home/seo'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#121212' },
      { name: 'color-scheme', content: 'dark' },
    ],
    links: [
      ...SITE_ICON_LINKS,
      ...SITE_FONT_LINKS,
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: siteCss },
    ],
  }),
  notFoundComponent: NotFoundPage,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
