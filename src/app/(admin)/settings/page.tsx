import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { SettingsClient } from '@/components/settings/settings-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const session = await auth()
  const userId = (session?.user as any)?.id

  const [user, users, categories] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, username: true, role: true, phone: true } }),
    prisma.user.findMany({ select: { id: true, name: true, email: true, username: true, role: true, isActive: true, createdAt: true }, orderBy: { name: 'asc' } }),
    prisma.maintenanceCategory.findMany({ orderBy: { name: 'asc' } }),
  ])

  return <SettingsClient user={user as any} users={users} categories={categories} />
}
