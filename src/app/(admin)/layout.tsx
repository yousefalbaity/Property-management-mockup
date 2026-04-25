import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import type { Role } from '@/types'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = session.user as any
  if (user.role === 'TENANT') redirect('/portal')

  return (
    <DashboardLayout userName={user.name ?? user.email} userRole={user.role as Role}>
      {children}
    </DashboardLayout>
  )
}
