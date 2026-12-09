import { index, route, rootRoute } from '@tanstack/virtual-file-routes'

export default rootRoute('routes/__root.tsx', [
    index('features/home/route.tsx'),
    route('/docs', 'features/docs/route.tsx'),
])
