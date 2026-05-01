import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Car, ChevronRight, ParkingSquare, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUsersStore } from '@/store/useUsersStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatDateTime, formatCurrency } from '@/lib/format'
import { TicketStatusBadge } from '@/components/shared/TicketStatusBadge'

const DEMO_CITIZEN_ID = 'cit-01'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const ZONE_COLORS: Record<string, string> = {
  'zone-centro': '#2563eb',
  'zone-microcentro': '#7c3aed',
  'zone-comercial': '#0891b2',
  'zone-hospital': '#059669',
}

export default function CitizenHome() {
  const navigate = useNavigate()
  const { citizens } = useUsersStore()
  const { tickets } = useTicketsStore()
  const citizen = citizens.find(c => c.id === DEMO_CITIZEN_ID)!

  const activeTickets = tickets.filter(
    t => t.citizenId === DEMO_CITIZEN_ID && t.status === 'active'
      && new Date(t.endTime).getTime() > Date.now()
  )
  const recentTickets = tickets
    .filter(t => t.citizenId === DEMO_CITIZEN_ID && t.status !== 'active')
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 3)

  return (
    <div className="flex flex-col min-h-full">
      {/* ── Hero header ── */}
      <div className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 px-5 pt-6 pb-8 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-8 h-56 w-56 rounded-full bg-white/5" />

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-blue-200 text-sm font-medium">{greeting()},</p>
          <h1 className="text-white text-2xl font-bold mt-0.5">{citizen.name.split(' ')[0]}</h1>
        </motion.div>

        {/* Quick stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="mt-5 grid grid-cols-2 gap-3"
        >
          <div className="rounded-2xl bg-white/15 backdrop-blur-sm px-4 py-3">
            <p className="text-blue-100 text-xs font-medium">Tickets activos</p>
            <p className="text-white text-2xl font-bold mt-0.5">{activeTickets.length}</p>
          </div>
          <div className="rounded-2xl bg-white/15 backdrop-blur-sm px-4 py-3">
            <p className="text-blue-100 text-xs font-medium">Vehículos</p>
            <p className="text-white text-2xl font-bold mt-0.5">{citizen.vehicles.length}</p>
          </div>
        </motion.div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 px-4 -mt-4 space-y-4 pb-4">

        {/* Active ticket(s) */}
        {activeTickets.map((t, i) => (
          <motion.button
            key={t.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(`/citizen/ticket/${t.id}`)}
            className="w-full rounded-2xl bg-white border-2 border-emerald-200 shadow-[0_4px_14px_0_rgb(22_163_74/0.15)] p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100">
                <ParkingSquare size={22} className="text-emerald-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900">{t.plate}</span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Activo</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{t.zoneName}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-slate-400" />
          </motion.button>
        ))}

        {/* CTA estacionar */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Button
            size="xl"
            className="w-full gap-3 rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-[0_4px_14px_0_rgb(37_99_235/0.30)] text-base font-semibold"
            onClick={() => navigate('/citizen/park')}
          >
            <ParkingSquare size={22} />
            Estacionar ahora
          </Button>
        </motion.div>

        {/* Mis vehículos */}
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide px-1 mb-3">
            Mis vehículos
          </h2>
          {citizen.vehicles.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 py-8 flex flex-col items-center gap-2 text-center">
              <Car size={32} className="text-slate-300" />
              <p className="text-sm text-slate-400 font-medium">Sin vehículos guardados</p>
            </div>
          ) : (
            <div className="space-y-2">
              {citizen.vehicles.map((v) => (
                <button
                  key={v.plate}
                  onClick={() => navigate('/citizen/park', { state: { plate: v.plate } })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 flex items-center gap-3 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-left group"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 group-hover:bg-blue-100 transition-colors">
                    <Car size={19} className="text-slate-500 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-bold text-slate-900 text-sm tracking-wider">{v.plate}</p>
                    <p className="text-xs text-slate-400 truncate">{v.brand} {v.model} · {v.color}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ParkingSquare size={13} /> Estacionar
                  </div>
                </button>
              ))}
            </div>
          )}
        </motion.section>

        {/* Actividad reciente */}
        {recentTickets.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <div className="flex items-center justify-between px-1 mb-3">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Actividad reciente</h2>
              <button onClick={() => navigate('/citizen/history')} className="text-xs text-blue-600 font-medium flex items-center gap-0.5 hover:underline">
                Ver todo <ChevronRight size={13} />
              </button>
            </div>
            <div className="space-y-2">
              {recentTickets.map((t) => {
                const dotColor = ZONE_COLORS[t.zoneId] ?? '#64748b'
                return (
                  <div key={t.id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: dotColor + '18' }}>
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: dotColor }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800 font-mono">{t.plate}</p>
                        <p className="text-xs text-slate-400">{t.zoneName} · {formatDateTime(t.startTime)}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <TicketStatusBadge status={t.status} />
                      <span className="text-xs font-semibold text-slate-600">{formatCurrency(t.amount)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.section>
        )}

        {/* Empty recent */}
        {recentTickets.length === 0 && activeTickets.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="rounded-2xl border border-dashed border-slate-200 py-10 flex flex-col items-center gap-2 text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <Wallet size={24} className="text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-600">Sin actividad aún</p>
            <p className="text-xs text-slate-400 max-w-[200px]">Tu historial de estacionamientos aparecerá aquí.</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
