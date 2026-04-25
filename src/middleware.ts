import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const publicPaths = ['/login', '/api/auth']

export default auth(async function middleware(req: NextRequest & { auth: any }) {
  const { pathname } = req.nextUrl
  const session = req.auth

  const isPublic = publicPaths.some((p) => pathname.startsWith(p))
  if (isPublic) return NextResponse.next()

  if (!session?.user) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const user = session.user as any

  if (user.mustChangePassword && pathname !== '/change-password') {
    return NextResponse.redirect(new URL('/change-password', req.url))
  }

  const isTenantRoute = pathname.startsWith('/portal')
  const isAdminRoute = pathname.startsWith('/admin') ||
    ['/dashboard', '/properties', '/units', '/tenants', '/payments', '/maintenance',
     '/preventive-maintenance', '/stakeholders', '/profit-distribution', '/reports',
     '/reminders', '/ai-assistant', '/settings', '/backups', '/audit-logs'].some(
      (p) => pathname.startsWith(p)
    )

  if (isTenantRoute && user.role !== 'TENANT') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  if (isAdminRoute && user.role === 'TENANT') {
    return NextResponse.redirect(new URL('/portal', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
