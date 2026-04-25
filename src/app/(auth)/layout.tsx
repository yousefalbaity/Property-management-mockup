import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (session?.user) {
    const role = (session.user as any).role
    redirect(role === 'TENANT' ? '/portal' : '/dashboard')
  }
  return <>{children}</>
}
