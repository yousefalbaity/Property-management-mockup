'use client'

import { useState } from 'react'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { adminNavItems, tenantNavItems } from './nav-items'
import { cn } from '@/lib/utils'
import type { Role } from '@/types'

interface DashboardLayoutProps {
  children: React.ReactNode
  userName: string
  userRole: Role
}

export function DashboardLayout({ children, userName, userRole }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isMobileOpen, setMobileOpen] = useState(false)

  const navItems = userRole === 'TENANT' ? tenantNavItems : adminNavItems

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile sidebar overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — mobile */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <Sidebar
          items={navItems}
          userRole={userRole}
          onClose={() => setMobileOpen(false)}
        />
      </div>

      {/* Sidebar — desktop */}
      <div className="hidden lg:flex shrink-0">
        <Sidebar
          items={navItems}
          userRole={userRole}
          isCollapsed={isSidebarCollapsed}
          onCollapse={setSidebarCollapsed}
        />
      </div>

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          userName={userName}
          userRole={userRole}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6">
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
