import type { NavItem } from '@/types'

export const adminNavItems: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard', roles: ['ADMIN', 'STAFF'] },
  { title: 'Properties', href: '/properties', icon: 'Building2', roles: ['ADMIN', 'STAFF'] },
  { title: 'Units', href: '/units', icon: 'DoorOpen', roles: ['ADMIN', 'STAFF'] },
  { title: 'Tenants', href: '/tenants', icon: 'Users', roles: ['ADMIN', 'STAFF'] },
  { title: 'Payments', href: '/payments', icon: 'CreditCard', roles: ['ADMIN', 'STAFF'] },
  { title: 'Maintenance', href: '/maintenance', icon: 'Wrench', roles: ['ADMIN', 'STAFF'] },
  { title: 'Preventive', href: '/preventive-maintenance', icon: 'CalendarClock', roles: ['ADMIN', 'STAFF'] },
  { title: 'Reminders', href: '/reminders', icon: 'Bell', roles: ['ADMIN', 'STAFF'] },
  { title: 'Stakeholders', href: '/stakeholders', icon: 'Handshake', roles: ['ADMIN'] },
  { title: 'Distribution', href: '/profit-distribution', icon: 'PieChart', roles: ['ADMIN'] },
  { title: 'Reports', href: '/reports', icon: 'BarChart3', roles: ['ADMIN', 'STAFF'] },
  { title: 'AI Assistant', href: '/ai-assistant', icon: 'BrainCircuit', roles: ['ADMIN', 'STAFF'] },
  { title: 'Settings', href: '/settings', icon: 'Settings', roles: ['ADMIN'] },
  { title: 'Audit Logs', href: '/audit-logs', icon: 'ScrollText', roles: ['ADMIN'] },
  { title: 'Backups', href: '/backups', icon: 'DatabaseBackup', roles: ['ADMIN'] },
]

export const tenantNavItems: NavItem[] = [
  { title: 'My Home', href: '/portal', icon: 'Home', roles: ['TENANT'] },
  { title: 'Maintenance', href: '/portal/maintenance', icon: 'Wrench', roles: ['TENANT'] },
  { title: 'Documents', href: '/portal/documents', icon: 'FileText', roles: ['TENANT'] },
]
