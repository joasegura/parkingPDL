// ─── Enums ────────────────────────────────────────────────────────────────────

export type Role = 'citizen' | 'inspector' | 'admin'

export type TicketStatus = 'active' | 'expired' | 'paid' | 'cancelled'

export type PaymentMethod = 'cash' | 'qr' | 'app'

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

// ─── Core entities ────────────────────────────────────────────────────────────

export interface Zone {
  id: string
  name: string
  /** AR$ per hour */
  ratePerHour: number
  /** "08:00" */
  openTime: string
  /** "20:00" */
  closeTime: string
  activeDays: DayOfWeek[]
  color: string
  totalSpots: number
}

export interface Vehicle {
  plate: string
  brand: string
  model: string
  color: string
}

export interface Citizen {
  id: string
  name: string
  email: string
  phone: string
  vehicles: Vehicle[]
}

export interface Inspector {
  id: string
  name: string
  badge: string
  assignedZoneId: string
  email: string
}

export interface Ticket {
  id: string
  plate: string
  zoneId: string
  zoneName: string
  /** ISO string */
  startTime: string
  /** ISO string */
  endTime: string
  durationMinutes: number
  amount: number
  status: TicketStatus
  paymentMethod: PaymentMethod
  inspectorId?: string
  inspectorName?: string
  citizenId?: string
}

export interface ShiftSession {
  inspectorId: string
  zoneId: string
  /** ISO string */
  startedAt: string
  totalCash: number
  totalQr: number
  tickets: string[]  // ticket IDs
}

// ─── Audit ────────────────────────────────────────────────────────────────────

export type AuditAction =
  | 'login'
  | 'logout'
  | 'ticket_created'
  | 'ticket_paid'
  | 'ticket_cancelled'
  | 'zone_created'
  | 'zone_updated'
  | 'zone_deleted'
  | 'user_created'
  | 'user_updated'
  | 'user_deleted'
  | 'shift_started'
  | 'shift_ended'

export interface AuditLog {
  id: string
  action: AuditAction
  actor: string
  description: string
  /** ISO string */
  timestamp: string
  metadata?: Record<string, string | number | boolean>
}
