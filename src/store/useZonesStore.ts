import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Zone } from '@/types'
import { SEED_ZONES } from '@/mocks/seedData'

interface ZonesState {
  zones: Zone[]
  addZone: (zone: Zone) => void
  updateZone: (id: string, updates: Partial<Zone>) => void
  deleteZone: (id: string) => void
}

export const useZonesStore = create<ZonesState>()(
  persist(
    (set) => ({
      zones: SEED_ZONES,

      addZone: (zone) =>
        set((s) => ({ zones: [...s.zones, zone] })),

      updateZone: (id, updates) =>
        set((s) => ({
          zones: s.zones.map((z) => (z.id === id ? { ...z, ...updates } : z)),
        })),

      deleteZone: (id) =>
        set((s) => ({ zones: s.zones.filter((z) => z.id !== id) })),
    }),
    { name: 'atom-zones' }
  )
)
