import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PlayCircle, MapPin, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUsersStore } from '@/store/useUsersStore'
import { useZonesStore } from '@/store/useZonesStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { cn } from '@/lib/utils'

const DEMO_INSPECTOR_ID = 'insp-01'

export default function InspectorHome() {
  const navigate = useNavigate()
  const { inspectors, startShift } = useUsersStore()
  const { zones } = useZonesStore()
  const { addAuditLog } = useTicketsStore()

  const inspector = inspectors.find(i => i.id === DEMO_INSPECTOR_ID)!
  const defaultZone = zones.find(z => z.id === inspector.assignedZoneId) ?? zones[0]
  const [selectedZoneId, setSelectedZoneId] = useState(defaultZone?.id ?? zones[0]?.id)

  function handleStart() {
    const zone = zones.find(z => z.id === selectedZoneId)
    if (!zone) return
    startShift({ inspectorId: DEMO_INSPECTOR_ID, zoneId: selectedZoneId, startedAt: new Date().toISOString(), totalCash: 0, totalQr: 0, tickets: [] })
    addAuditLog({ id: `aud-${Date.now()}`, action: 'shift_started', actor: inspector.name,
      description: `Turno iniciado en ${zone.name}`, timestamp: new Date().toISOString() })
    navigate('/inspector/register')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8 space-y-8">
      {/* Identity */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 pt-4">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-200">
            <Shield size={40} className="text-white" strokeWidth={1.5} />
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 border-2 border-white">
            <div className="h-2 w-2 rounded-full bg-white" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-slate-900">{inspector.name}</p>
          <p className="text-sm text-slate-500 mt-0.5 font-mono">{inspector.badge}</p>
        </div>
      </motion.div>

      {/* Zone picker */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
          <MapPin size={13} /> Seleccioná tu zona
        </p>
        <div className="space-y-2">
          {zones.map(z => {
            const active = selectedZoneId === z.id
            const isAssigned = z.id === inspector.assignedZoneId
            return (
              <button key={z.id} onClick={() => setSelectedZoneId(z.id)}
                className={cn(
                  'w-full rounded-2xl border-2 px-4 py-3.5 flex items-center justify-between transition-all cursor-pointer text-left',
                  active ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white hover:border-slate-300'
                )}>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: z.color + '18' }}>
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: z.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-800 text-sm">{z.name}</p>
                      {isAssigned && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Asignada</span>}
                    </div>
                    <p className="text-xs text-slate-400">{z.openTime}–{z.closeTime} · {z.totalSpots} lugares</p>
                  </div>
                </div>
                {active && <div className="h-5 w-5 rounded-full bg-amber-500 flex items-center justify-center shrink-0">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>}
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Start */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Button size="xl" onClick={handleStart}
          className="w-full rounded-2xl gap-3 bg-amber-500 hover:bg-amber-600 text-white shadow-[0_4px_14px_0_rgb(245_158_11/0.35)] font-bold">
          <PlayCircle size={22} /> Iniciar turno
        </Button>
        <p className="text-center text-xs text-slate-400 mt-3">
          Zona: <span className="font-semibold text-slate-600">{zones.find(z => z.id === selectedZoneId)?.name}</span>
          {' '}· Inspector: <span className="font-semibold text-slate-600">{inspector.badge}</span>
        </p>
      </motion.div>
    </div>
  )
}
