import type { Ticket } from '@/types'

/** Revenue for tickets whose startTime falls on a given calendar day (local) */
export function revenueOnDay(tickets: Ticket[], date: Date): number {
  const y = date.getFullYear()
  const m = date.getMonth()
  const d = date.getDate()
  return tickets
    .filter((t) => {
      const s = new Date(t.startTime)
      return s.getFullYear() === y && s.getMonth() === m && s.getDate() === d
        && (t.status === 'paid' || t.status === 'active')
    })
    .reduce((acc, t) => acc + t.amount, 0)
}

/** Last N calendar days (index 0 = oldest, last = today) */
export function lastNDays(n: number): Date[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (n - 1 - i))
    d.setHours(0, 0, 0, 0)
    return d
  })
}

/** Short label "lun 28" etc. */
export function shortDayLabel(date: Date): string {
  return date.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric' })
}
