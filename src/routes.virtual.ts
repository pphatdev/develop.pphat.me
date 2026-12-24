import { index, rootRoute } from '@tanstack/virtual-file-routes'

export default rootRoute('routes/__root.tsx', [
    index('features/home/route.tsx'),
])
