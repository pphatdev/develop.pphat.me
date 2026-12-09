import { index, rootRoute } from '@tanstack/virtual-file-routes'

export default rootRoute('routes/__root.tsx', [
    index('features/docs/route.tsx'),
])
