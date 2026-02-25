import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const isAuthPage = requestUrl.pathname.startsWith('/login') || requestUrl.pathname.startsWith('/register')
  const isDashboardPage = requestUrl.pathname.startsWith('/dashboard') ||
                          requestUrl.pathname.startsWith('/planner') ||
                          requestUrl.pathname.startsWith('/itinerary') ||
                          requestUrl.pathname.startsWith('/budget')

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          const response = NextResponse.next({
            request: { headers: request.headers },
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
          return response
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // If user is not authenticated and trying to access dashboard pages
  if (isDashboardPage && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If user is authenticated and trying to access auth pages
  if (isAuthPage && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/planner/:path*',
    '/itinerary/:path*',
    '/budget/:path*',
    '/login/:path*',
    '/register/:path*',
  ],
}
