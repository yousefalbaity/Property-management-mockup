// String literal types replacing Prisma enums (SQLite doesn't support enums)
export type Role = 'ADMIN' | 'STAFF' | 'TENANT'
export type PropertyStatus = 'ACTIVE' | 'INACTIVE' | 'UNDER_MAINTENANCE'
export type UnitStatus = 'VACANT' | 'OCCUPIED' | 'UNDER_MAINTENANCE' | 'RESERVED'
export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'PARTIAL' | 'CANCELLED'
export type MaintenanceStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED'
export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type WorkOrderStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE' | 'CANCELLED'
export type DistributionStatus = 'PENDING' | 'RELEASED' | 'CANCELLED'
export type ReminderStatus = 'ACTIVE' | 'SENT' | 'CANCELLED'
export type BackupStatus = 'COMPLETED' | 'FAILED' | 'IN_PROGRESS'
export type AuditAction =
  | 'LOGIN' | 'LOGOUT' | 'CREATE' | 'UPDATE' | 'DELETE'
  | 'UPLOAD' | 'DOWNLOAD' | 'EXPORT'
  | 'PAYMENT_ADDED' | 'DISTRIBUTION_RELEASED' | 'REPORT_GENERATED'
  | 'BACKUP_CREATED' | 'PASSWORD_CHANGED'

export interface SessionUser {
  id: string
  name: string
  email: string
  username: string
  role: Role
  mustChangePassword: boolean
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface DashboardStats {
  totalProperties: number
  totalUnits: number
  occupiedUnits: number
  vacantUnits: number
  occupancyRate: number
  totalRentCollected: number
  overdueRent: number
  expectedRentThisMonth: number
  maintenanceCostTotal: number
  avgMaintenanceCost: number
  openMaintenanceRequests: number
  pendingPayments: number
}

export interface PropertyWithStats {
  id: string
  name: string
  address: string
  city: string
  status: PropertyStatus
  totalUnits: number
  occupiedUnits: number
  vacantUnits: number
  occupancyRate: number
  monthlyRent: number
  overdueAmount: number
}

export interface TenantWithDetails {
  id: string
  name: string
  nationalId: string
  phone: string
  email?: string | null
  unitNumber?: string
  propertyName?: string
  rentAmount?: number
  contractEnd?: Date
  paymentStatus?: PaymentStatus
  isActive: boolean
}

export interface FileUploadResult {
  name: string
  originalName: string
  path: string
  mimeType: string
  size: number
  url: string
}

export interface AiInsight {
  id: string
  type: 'warning' | 'info' | 'success' | 'prediction'
  title: string
  description: string
  metric?: string | number
  action?: string
}

export type NavItem = {
  title: string
  href: string
  icon: string
  roles: Role[]
  children?: NavItem[]
}
