import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ClipboardList, Search, History, LogOut, Clock, TrendingUp } from 'lucide-react'
import { useUsersStore } from '@/store/useUsersStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useZonesStore } from '@/store/useZonesStore'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/inspector/register', icon: ClipboardList, label: 'Registrar' },
  { to: '/inspector/verify',   icon: Search,        label: 'Verificar'  },
  { to: '/inspector/history',  icon: History,       label: 'Historial'  },
]

function useElapsed(startedAt: string | undefined) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    if (!startedAt) return
    const tick = () => setElapsed(Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startedAt])
  return elapsed
}

function fmtElapsed(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
}

export function InspectorLayout() {
  const navigate = useNavigate()
  const { activeShift, endShift, inspectors } = useUsersStore()
  const { addAuditLog } = useTicketsStore()
  const { zones } = useZonesStore()

  const elapsed = useElapsed(activeShift?.startedAt)
  const inspector = inspectors.find(i => i.id === activeShift?.inspectorId)
  const zone = zones.find(z => z.id === activeShift?.zoneId)
  const total = (activeShift?.totalCash ?? 0) + (activeShift?.totalQr ?? 0)

  function handleEnd() {
    if (!activeShift || !inspector) return
    addAuditLog({
      id: `aud-${Date.now()}`, action: 'shift_ended', actor: inspector.name,
      description: `Turno finalizado — ${formatCurrency(total)}`,
      timestamp: new Date().toISOString(),
    })
    endShift()
    navigate('/inspector')
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-56px)]">
      {/* Shift bar */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-400 shadow-sm">
        <div className="mx-auto max-w-md px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-white/20 rounded-lg px-2.5 py-1.5">
              <Clock size={13} className="text-amber-100" />
              <motion.span key={elapsed} className="font-mono text-xs font-bold text-white tabular-nums">
                {fmtElapsed(elapsed)}
              </motion.span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/20 rounded-lg px-2.5 py-1.5">
              <TrendingUp size={13} className="text-amber-100" />
              <span className="text-xs font-bold text-white">{formatCurrency(total)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="text-right hidden sm:block">
              <p className="text-amber-100 text-xs leading-none">{inspector?.name}</p>
              <p className="text-white text-xs font-semibold leading-none mt-0.5">{zone?.name}</p>
            </div>
            <button onClick={handleEnd}
              className="flex items-center gap-1 bg-white/20 hover:bg-white/30 transition-colors rounded-lg px-2.5 py-1.5 text-white text-xs font-semibold cursor-pointer">
              <LogOut size={12} /> Finalizar
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        <Outlet />
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
                isActive ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'
              )}>
              {({ isActive }) => (
                <>
                  <div className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200',
                    isActive ? 'bg-amber-100' : ''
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
