'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Building2, DoorOpen, Users, CreditCard, Wrench, CalendarClock,
  Bell, Handshake, PieChart, BarChart3, BrainCircuit, Settings, ScrollText,
  DatabaseBackup, Home, FileText, X, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/types'
import type { Role } from '@/types'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Building2, DoorOpen, Users, CreditCard, Wrench,
  CalendarClock, Bell, Handshake, PieChart, BarChart3, BrainCircuit,
  Settings, ScrollText, DatabaseBackup, Home, FileText,
}

interface SidebarProps {
  items: NavItem[]
  userRole: Role
  isCollapsed?: boolean
  onCollapse?: (v: boolean) => void
  onClose?: () => void
}

export function Sidebar({ items, userRole, isCollapsed, onCollapse, onClose }: SidebarProps) {
  const pathname = usePathname()

  const visibleItems = items.filter((item) => item.roles.includes(userRole))

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-card border-r border-border transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center px-4 border-b border-border shrink-0">
        {!isCollapsed && (
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground leading-tight truncate">Albaity</p>
                <p className="text-[10px] text-muted-foreground leading-tight truncate">Property Management</p>
              </div>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <Building2 className="w-4 h-4 text-white" />
          </div>
        )}
        {onClose && (
          <button onClick={onClose} className="ml-auto lg:hidden p-1 rounded hover:bg-accent">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2 space-y-0.5">
        {visibleItems.map((item) => {
          const Icon = ICONS[item.icon] ?? LayoutDashboard
          const isActive = pathname === item.href || (item.href !== '/dashboard' && item.href !== '/portal' && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              title={isCollapsed ? item.title : undefined}
              className={cn(
                'sidebar-link',
                isActive && 'active',
                isCollapsed && 'justify-center px-2'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{item.title}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Collapse toggle (desktop) */}
      {onCollapse && (
        <div className="border-t border-border p-2 hidden lg:block">
          <button
            onClick={() => onCollapse(!isCollapsed)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      )}
    </aside>
  )
}
