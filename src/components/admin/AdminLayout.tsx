import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, MapPin, DollarSign, Users,
  BarChart2, FileText, ShieldCheck, Menu, X,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/admin',          icon: LayoutDashboard, label: 'Dashboard',      end: true },
  { to: '/admin/zones',    icon: MapPin,          label: 'Zonas'                     },
  { to: '/admin/rates',    icon: DollarSign,      label: 'Tarifas'                   },
  { to: '/admin/users',    icon: Users,           label: 'Usuarios'                  },
  { to: '/admin/reports',  icon: BarChart2,       label: 'Reportes'                  },
  { to: '/admin/audit',    icon: FileText,        label: 'Auditoría'                 },
  { to: '/admin/validate', icon: ShieldCheck,     label: 'Validar Ticket'            },
]

function Sidebar({ onClose }: { onClose?: () => void }) {
  return (
    <aside className="flex h-full flex-col bg-blue-700">
      {/* Logo area */}
      <div className="flex h-14 items-center justify-between border-b border-blue-800 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
            <span className="text-sm font-black text-white">A</span>
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">ATOM Parking</p>
            <p className="text-[10px] text-blue-300 leading-none mt-0.5">Municipio PDL</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden rounded-lg p-1.5 hover:bg-blue-800 transition-colors">
            <X size={16} className="text-blue-300" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-white text-blue-700 shadow-lg'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} strokeWidth={isActive ? 2.5 : 1.8} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-blue-800 px-4 py-3">
        <p className="text-xs text-blue-400 font-medium">v1.0 · Municipalidad</p>
      </div>
    </aside>
  )
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-[calc(100vh-56px)]">
      {/* Desktop sidebar */}
      <div className="hidden lg:block w-56 shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-56">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 border-b border-blue-100 bg-blue-700 px-4 py-3 lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-1.5 hover:bg-blue-800 transition-colors">
            <Menu size={20} className="text-white" />
          </button>
          <p className="text-sm font-semibold text-white">Panel Admin</p>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
