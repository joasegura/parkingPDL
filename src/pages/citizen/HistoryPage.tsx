import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Ticket, ChevronRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatDateTime, formatCurrency, formatDuration } from '@/lib/format'
import type { TicketStatus } from '@/types'
import { cn } from '@/lib/utils'

const DEMO_CITIZEN_ID = 'cit-01'

const STATUS_FILTERS: { label: string; value: TicketStatus | 'all' }[] = [
  { label: 'Todos', value: 'all' },
  { label: 'Activos', value: 'active' },
  { label: 'Pagados', value: 'paid' },
  { label: 'Vencidos', value: 'expired' },
]

const STATUS_STYLES: Record<TicketStatus, { dot: string; badge: string; label: string }> = {
  active:    { dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700', label: 'Activo'    },
  paid:      { dot: 'bg-slate-400',   badge: 'bg-slate-100 text-slate-600',    label: 'Pagado'    },
  expired:   { dot: 'bg-red-400',     badge: 'bg-red-100 text-red-700',        label: 'Vencido'   },
  cancelled: { dot: 'bg-amber-400',   badge: 'bg-amber-100 text-amber-700',    label: 'Cancelado' },
}

export default function HistoryPage() {
  const navigate = useNavigate()
  const { tickets } = useTicketsStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all')

  const myTickets = tickets
    .filter(t => t.citizenId === DEMO_CITIZEN_ID)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

  const filtered = myTickets.filter(t => {
    const matchStatus = statusFilter === 'all' || t.status === statusFilter
    const matchSearch = search === '' ||
      t.plate.toLowerCase().includes(search.toLowerCase()) ||
      t.zoneName.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div className="mx-auto max-w-md px-4 pt-5 pb-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Historial</h1>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input placeholder="Buscar por patente o zona..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9 rounded-xl h-11" />
      </div>

      {/* Status pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {STATUS_FILTERS.map(f => (
          <button key={f.value} onClick={() => setStatusFilter(f.value)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer',
              statusFilter === f.value
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            )}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Count */}
      <p className="text-xs text-slate-400 px-0.5">{filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}</p>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Ticket size={28} className="text-slate-300" />
          </div>
          <p className="font-semibold text-slate-600">Sin resultados</p>
          <p className="text-sm text-slate-400">No hay tickets que coincidan con los filtros.</p>
          {(search || statusFilter !== 'all') && (
            <Button variant="outline" size="sm" className="mt-1 rounded-xl"
              onClick={() => { setSearch(''); setStatusFilter('all') }}>
              Limpiar filtros
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((t, i) => {
            const s = STATUS_STYLES[t.status]
            return (
              <motion.button
                key={t.id}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => t.status === 'active' ? navigate(`/citizen/ticket/${t.id}`) : undefined}
                className={cn(
                  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 flex items-center justify-between text-left transition-all',
                  t.status === 'active' ? 'hover:border-emerald-300 hover:shadow-sm cursor-pointer' : 'cursor-default'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                      <Ticket size={18} className="text-slate-400" />
                    </div>
                    <div className={cn('absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white', s.dot)} />
                  </div>
                  <div>
                    <p className="font-mono font-bold text-slate-900 tracking-wider text-sm">{t.plate}</p>
                    <p className="text-xs text-slate-400">{t.zoneName} · {formatDateTime(t.startTime)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', s.badge)}>{s.label}</span>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <span>{formatDuration(t.durationMinutes)}</span>
                    <span>·</span>
                    <span className="font-semibold text-slate-700">{formatCurrency(t.amount)}</span>
                  </div>
                </div>
                {t.status === 'active' && <ChevronRight size={16} className="text-slate-300 ml-1" />}
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}
