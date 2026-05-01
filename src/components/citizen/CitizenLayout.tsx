import { NavLink, Outlet } from 'react-router-dom'
import { Home, Clock, ParkingSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/citizen',         icon: Home,          label: 'Inicio',   end: true  },
  { to: '/citizen/park',    icon: ParkingSquare, label: 'Estacionar'           },
  { to: '/citizen/history', icon: Clock,         label: 'Historial'            },
]

export function CitizenLayout() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-56px)]">
      <div className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </div>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
                  isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200',
                    isActive ? 'bg-blue-100' : ''
                  )}>
                    <Icon size={19} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
