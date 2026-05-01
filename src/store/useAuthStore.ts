import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role } from '@/types'

interface AuthState {
  role: Role
  setRole: (role: Role) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: 'citizen',
      setRole: (role) => set({ role }),
    }),
    { name: 'atom-auth' }
  )
)
