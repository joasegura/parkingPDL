import type { Zone } from '@/types'

/** Calculate cost for a given duration */
export function calculateCost(zone: Zone, durationMinutes: number): number {
  const hours = durationMinutes / 60
  return Math.round(zone.ratePerHour * hours)
}

export const DURATION_OPTIONS = [
  { label: '30 min', value: 30 },
  { label: '1 hora', value: 60 },
  { label: '2 horas', value: 120 },
  { label: '3 horas', value: 180 },
] as const
