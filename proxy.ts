import { NextResponse, type NextRequest } from 'next/server'
import { LANG_HEADER } from '@/lib/lang-header'

/**
 * Tags requests under `/en/...` as English. `app/global-not-found.tsx` renders
 * outside both language layouts and cannot see the URL, so this header is how
 * the 404 page knows to answer in English (everything else is Georgian, the
 * default language). Scoped to `/en/` sub-paths only: nothing else needs it.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(LANG_HEADER, 'en')
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: '/en/:path+',
}
