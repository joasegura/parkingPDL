import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MapPin, AlertTriangle, CheckCircle, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useZonesStore } from '@/store/useZonesStore'
import { QRCodeSVG } from 'qrcode.react'
import { ticketQRContent } from '@/lib/qr'
import { formatCurrency, formatTime, formatDuration } from '@/lib/format'
import { calculateCost } from '@/lib/pricing'

const RADIUS = 88
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ActiveTicket() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { tickets, updateTicket, addAuditLog } = useTicketsStore()
  const { zones } = useZonesStore()

  const ticket = tickets.find(t => t.id === id)
  const zone = zones.find(z => z.id === ticket?.zoneId)

  const [secondsLeft, setSecondsLeft] = useState(0)
  const [extending, setExtending] = useState(false)

  const computeSecondsLeft = useCallback(() => {
    if (!ticket) return 0
    return Math.max(0, Math.floor((new Date(ticket.endTime).getTime() - Date.now()) / 1000))
  }, [ticket])

  useEffect(() => {
    setSecondsLeft(computeSecondsLeft())
    const id = setInterval(() => {
      const s = computeSecondsLeft()
      setSecondsLeft(s)
      if (s === 0 && ticket?.status === 'active') {
        updateTicket(ticket.id, { status: 'expired' })
      }
    }, 1000)
    return () => clearInterval(id)
  }, [computeSecondsLeft, ticket, updateTicket])

  if (!ticket || !zone) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-slate-500">Ticket no encontrado.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/citizen')}>Inicio</Button>
      </div>
    )
  }

  const isExpired = ticket.status === 'expired' || secondsLeft === 0
  const isWarning = secondsLeft > 0 && secondsLeft <= 600
  const totalSeconds = ticket.durationMinutes * 60
  const progress = isExpired ? 0 : secondsLeft / totalSeconds
  const dashOffset = CIRCUMFERENCE * (1 - progress)
  const mm = Math.floor(secondsLeft / 60)
  const ss = secondsLeft % 60

  const ringColor = isExpired ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981'
  const bgColor   = isExpired ? '#fef2f2' : isWarning ? '#fffbeb' : '#f0fdf4'

  function handleExtend() {
    if (!ticket || extending) return
    setExtending(true)
    setTimeout(() => {
      const extraMs = 30 * 60_000
      const newEnd = new Date(new Date(ticket.endTime).getTime() + extraMs)
      const extraCost = calculateCost(zone!, 30)
      updateTicket(ticket.id, {
        endTime: newEnd.toISOString(),
        durationMinutes: ticket.durationMinutes + 30,
        amount: ticket.amount + extraCost,
      })
      addAuditLog({
        id: `aud-${Date.now()}`, action: 'ticket_created', actor: 'Ciudadano',
        description: `Extensión 30 min — ${ticket.plate} en ${ticket.zoneName}`,
        timestamp: new Date().toISOString(),
        metadata: { ticketId: ticket.id, extraAmount: extraCost },
      })
      setExtending(false)
    }, 1200)
  }

  function handleFinish() {
    if (!ticket) return
    updateTicket(ticket.id, { status: 'paid' })
    addAuditLog({
      id: `aud-${Date.now()}`, action: 'ticket_paid', actor: 'Ciudadano',
      description: `Ticket finalizado — ${ticket.plate}`,
      timestamp: new Date().toISOString(),
    })
    navigate('/citizen')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-5 space-y-5">
      {/* Back */}
      <button onClick={() => navigate('/citizen')} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
        <ArrowLeft size={16} /> Inicio
      </button>

      {/* Warning / Expired banner */}
      <AnimatePresence>
        {(isWarning || isExpired) && (
          <motion.div
            key="banner"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${
              isExpired ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
            }`}
          >
            <AlertTriangle size={18} className={isExpired ? 'text-red-500' : 'text-amber-500'} />
            <p className={`text-sm font-semibold ${isExpired ? 'text-red-700' : 'text-amber-700'}`}>
              {isExpired ? 'Tiempo vencido — retirá tu vehículo' : 'Quedan menos de 10 minutos'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circular countdown */}
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: 220, height: 220 }}>
          {/* Background ring */}
          <svg width="220" height="220" className="absolute inset-0 -rotate-90">
            <circle cx="110" cy="110" r={RADIUS} fill="none" stroke="#f1f5f9" strokeWidth="12" />
            <motion.circle
              cx="110" cy="110" r={RADIUS}
              fill="none"
              stroke={ringColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{ filter: `drop-shadow(0 0 6px ${ringColor}60)` }}
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ backgroundColor: bgColor, borderRadius: '50%', margin: 14 }}>
            <p className="text-xs font-medium text-slate-400 mb-1">
              {isExpired ? 'Vencido' : 'Tiempo restante'}
            </p>
            <motion.p
              key={`${mm}:${ss}`}
              className="tabular-nums font-bold text-slate-900 leading-none"
              style={{ fontSize: 44, color: isExpired ? '#ef4444' : isWarning ? '#d97706' : '#0f172a' }}
              animate={isWarning && !isExpired ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
            </motion.p>
            <p className="text-xs text-slate-400 mt-1">{formatTime(ticket.startTime)} → {formatTime(ticket.endTime)}</p>
          </div>
        </div>
      </div>

      {/* Info strip */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
          <MapPin size={14} className="text-blue-600" />
          <span className="text-sm font-semibold text-slate-800">{ticket.zoneName}</span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-slate-100">
          <div className="px-4 py-3 text-center">
            <p className="text-xs text-slate-400 mb-0.5">Patente</p>
            <p className="font-mono font-bold text-slate-900 text-sm">{ticket.plate}</p>
          </div>
          <div className="px-4 py-3 text-center">
            <p className="text-xs text-slate-400 mb-0.5">Duración</p>
            <p className="font-semibold text-slate-900 text-sm">{formatDuration(ticket.durationMinutes)}</p>
          </div>
          <div className="px-4 py-3 text-center">
            <p className="text-xs text-slate-400 mb-0.5">Pagado</p>
            <p className="font-semibold text-slate-900 text-sm">{formatCurrency(ticket.amount)}</p>
          </div>
        </div>
      </div>

      {/* QR */}
      <div className="flex justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col items-center gap-2">
          <QRCodeSVG value={ticketQRContent(ticket.id)} size={100} />
          <p className="text-xs text-slate-400 font-mono">{ticket.id.split('-').pop()}</p>
        </div>
      </div>

      {/* Actions */}
      {!isExpired && (
        <div className="space-y-2">
          <Button
            variant="blue-soft"
            size="lg"
            className="w-full gap-2 rounded-2xl"
            onClick={handleExtend}
            disabled={extending}
          >
            {extending ? (
              <motion.div className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent"
                animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
            ) : <Plus size={18} />}
            {extending ? 'Procesando...' : `Extender 30 min${zone ? ` (+${formatCurrency(calculateCost(zone, 30))})` : ''}`}
          </Button>
          <Button
            variant="green-soft"
            size="lg"
            className="w-full gap-2 rounded-2xl"
            onClick={handleFinish}
          >
            <CheckCircle size={18} /> Finalizar ahora
          </Button>
        </div>
      )}

      {isExpired && (
        <Button size="lg" className="w-full rounded-2xl" onClick={() => navigate('/citizen')}>
          Volver al inicio
        </Button>
      )}
    </div>
  )
}
