import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import type { Role } from '@/types'
import { User, ClipboardList, LayoutDashboard } from 'lucide-react'
import { cn } from '@/lib/utils'

const ROLES: { id: Role; label: string; icon: React.ElementType; color: string }[] = [
  { id: 'citizen', label: 'Ciudadano', icon: User, color: 'text-green-700 bg-green-50 border-green-200 hover:bg-green-100' },
  { id: 'inspector', label: 'Inspector', icon: ClipboardList, color: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100' },
  { id: 'admin', label: 'Administrador', icon: LayoutDashboard, color: 'text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100' },
]

const ACTIVE_COLORS: Record<Role, string> = {
  citizen: 'bg-green-600 text-white border-green-600',
  inspector: 'bg-amber-500 text-white border-amber-500',
  admin: 'bg-blue-700 text-white border-blue-700',
}

const ROLE_PATHS: Record<Role, string> = {
  citizen: '/citizen',
  inspector: '/inspector',
  admin: '/admin',
}

export function RoleSwitcher() {
  const { role, setRole } = useAuthStore()
  const navigate = useNavigate()

  function handleSwitch(newRole: Role) {
    setRole(newRole)
    navigate(ROLE_PATHS[newRole])
  }

  return (
    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
      <span className="hidden sm:block text-xs font-medium text-slate-500 px-2">Vista:</span>
      {ROLES.map(({ id, label, icon: Icon, color }) => (
        <button
          key={id}
          onClick={() => handleSwitch(id)}
          className={cn(
            'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer',
            role === id ? ACTIVE_COLORS[id] : color
          )}
        >
          <Icon size={14} />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}
