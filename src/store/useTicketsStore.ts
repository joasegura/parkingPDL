import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Ticket, AuditLog } from '@/types'
import { SEED_TICKETS, SEED_AUDIT_LOGS } from '@/mocks/seedData'

interface TicketsState {
  tickets: Ticket[]
  auditLogs: AuditLog[]
  addTicket: (ticket: Ticket) => void
  updateTicket: (id: string, updates: Partial<Ticket>) => void
  cancelTicket: (id: string) => void
  addAuditLog: (log: AuditLog) => void
}

export const useTicketsStore = create<TicketsState>()(
  persist(
    (set) => ({
      tickets: SEED_TICKETS,
      auditLogs: SEED_AUDIT_LOGS,

      addTicket: (ticket) =>
        set((s) => ({ tickets: [ticket, ...s.tickets] })),

      updateTicket: (id, updates) =>
        set((s) => ({
          tickets: s.tickets.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      cancelTicket: (id) =>
        set((s) => ({
          tickets: s.tickets.map((t) =>
            t.id === id ? { ...t, status: 'cancelled' } : t
          ),
        })),

      addAuditLog: (log) =>
        set((s) => ({ auditLogs: [log, ...s.auditLogs] })),
    }),
    { name: 'atom-tickets' }
  )
)
