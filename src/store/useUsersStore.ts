import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Inspector, Citizen, ShiftSession } from '@/types'
import { SEED_INSPECTORS, SEED_CITIZENS } from '@/mocks/seedData'

interface UsersState {
  inspectors: Inspector[]
  citizens: Citizen[]
  activeShift: ShiftSession | null

  addInspector: (inspector: Inspector) => void
  updateInspector: (id: string, updates: Partial<Inspector>) => void
  deleteInspector: (id: string) => void

  addCitizen: (citizen: Citizen) => void
  updateCitizen: (id: string, updates: Partial<Citizen>) => void

  startShift: (session: ShiftSession) => void
  updateShift: (updates: Partial<ShiftSession>) => void
  endShift: () => void
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set) => ({
      inspectors: SEED_INSPECTORS,
      citizens: SEED_CITIZENS,
      activeShift: null,

      addInspector: (inspector) =>
        set((s) => ({ inspectors: [...s.inspectors, inspector] })),

      updateInspector: (id, updates) =>
        set((s) => ({
          inspectors: s.inspectors.map((i) =>
            i.id === id ? { ...i, ...updates } : i
          ),
        })),

      deleteInspector: (id) =>
        set((s) => ({ inspectors: s.inspectors.filter((i) => i.id !== id) })),

      addCitizen: (citizen) =>
        set((s) => ({ citizens: [...s.citizens, citizen] })),

      updateCitizen: (id, updates) =>
        set((s) => ({
          citizens: s.citizens.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      startShift: (session) => set({ activeShift: session }),

      updateShift: (updates) =>
        set((s) => ({
          activeShift: s.activeShift ? { ...s.activeShift, ...updates } : null,
        })),

      endShift: () => set({ activeShift: null }),
    }),
    { name: 'atom-users' }
  )
)
