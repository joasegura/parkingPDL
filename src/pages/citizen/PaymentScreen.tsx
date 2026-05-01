import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, ShieldCheck, Lock, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useUsersStore } from '@/store/useUsersStore'
import { formatCurrency } from '@/lib/format'
import type { Zone, Ticket } from '@/types'
import { QRCodeSVG } from 'qrcode.react'
import { ticketQRContent } from '@/lib/qr'

interface PaymentState { plate: string; zone: Zone; durationMinutes: number; amount: number }
type Step = 'confirm' | 'processing' | 'success'
const DEMO_CITIZEN_ID = 'cit-01'

function generateId() { return `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }

export default function PaymentScreen() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as PaymentState | null
  const { addTicket, addAuditLog } = useTicketsStore()
  const { citizens } = useUsersStore()
  const citizen = citizens.find(c => c.id === DEMO_CITIZEN_ID)!

  const [step, setStep] = useState<Step>('confirm')
  const [ticket, setTicket] = useState<Ticket | null>(null)

  useEffect(() => { if (!state) navigate('/citizen/park') }, [state, navigate])
  if (!state) return null

  function handlePay() {
    if (!state) return
    setStep('processing')
    setTimeout(() => {
      const now = new Date()
      const end = new Date(now.getTime() + state.durationMinutes * 60_000)
      const newTicket: Ticket = {
        id: generateId(), plate: state.plate, zoneId: state.zone.id, zoneName: state.zone.name,
        startTime: now.toISOString(), endTime: end.toISOString(),
        durationMinutes: state.durationMinutes, amount: state.amount,
        status: 'active', paymentMethod: 'app', citizenId: DEMO_CITIZEN_ID,
      }
      addTicket(newTicket)
      addAuditLog({
        id: `aud-${Date.now()}`, action: 'ticket_created', actor: citizen.name,
        description: `Pago app — ${state.plate} en ${state.zone.name}`,
        timestamp: now.toISOString(), metadata: { ticketId: newTicket.id, amount: state.amount },
      })
      setTicket(newTicket)
      setStep('success')
    }, 2000)
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-6 min-h-[calc(100vh-56px)] flex flex-col justify-center">
      <AnimatePresence mode="wait">

        {/* ── Confirm ── */}
        {step === 'confirm' && (
          <motion.div key="confirm" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="space-y-5">
            <button onClick={() => navigate('/citizen/park')} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
              <ArrowLeft size={15} /> Modificar
            </button>

            {/* MP-style header */}
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#009EE3] shadow-lg shadow-[#009EE3]/30">
                <svg width="32" height="32" viewBox="0 0 80 80" fill="none">
                  <circle cx="40" cy="40" r="40" fill="white" fillOpacity="0.2"/>
                  <text x="50%" y="55%" textAnchor="middle" fill="white" fontSize="38" fontWeight="bold" fontFamily="Arial">$</text>
                </svg>
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Mercado Pago</p>
                <p className="text-xl font-bold text-slate-900 mt-1">Confirmá tu pago</p>
              </div>
            </div>

            {/* Receipt */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Detalle del cobro</p>
              </div>
              <div className="px-5 py-4 space-y-3">
                {[
                  ['Concepto', 'Estacionamiento ATOM Parking'],
                  ['Patente', state.plate, true],
                  ['Zona', state.zone.name],
                  ['Duración', `${state.durationMinutes} minutos`],
                ].map(([label, value, mono]) => (
                  <div key={label as string} className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{label}</span>
                    <span className={`text-sm font-medium text-slate-800 ${mono ? 'font-mono tracking-widest' : ''}`}>{value}</span>
                  </div>
                ))}
                <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Total</span>
                  <span className="text-2xl font-bold text-[#009EE3] tabular-nums">{formatCurrency(state.amount)}</span>
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <p className="text-xs text-emerald-700 font-medium">Pago seguro con encriptación SSL de 256 bits</p>
            </div>

            <div className="space-y-2 pt-1">
              <Button size="xl" className="w-full rounded-2xl bg-[#009EE3] hover:bg-[#0082BF] gap-2 shadow-lg shadow-[#009EE3]/25 font-bold" onClick={handlePay}>
                <Lock size={18} /> Pagar {formatCurrency(state.amount)}
              </Button>
              <Button variant="ghost" className="w-full text-slate-400" onClick={() => navigate('/citizen/park')}>
                Cancelar
              </Button>
            </div>
          </motion.div>
        )}

        {/* ── Processing ── */}
        {step === 'processing' && (
          <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-6">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <motion.div className="absolute inset-0 rounded-full border-[3px] border-[#009EE3] border-t-transparent"
                animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#009EE3]/10">
                <span className="text-2xl font-bold text-[#009EE3]">$</span>
              </div>
            </div>
            <div className="text-center">
              <p className="font-bold text-slate-800 text-lg">Procesando pago...</p>
              <p className="text-sm text-slate-400 mt-1">No cierres esta pantalla</p>
            </div>
          </motion.div>
        )}

        {/* ── Success ── */}
        {step === 'success' && ticket && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-5">
            <div className="flex flex-col items-center gap-3 py-2">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}>
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 shadow-lg shadow-emerald-200">
                  <CheckCircle size={44} className="text-emerald-600" />
                </div>
              </motion.div>
              <div className="text-center">
                <p className="text-xl font-bold text-slate-900">¡Pago exitoso!</p>
                <p className="text-sm text-slate-500 mt-1">Tu estacionamiento está activo</p>
              </div>
            </div>

            {/* Digital ticket */}
            <div className="rounded-2xl overflow-hidden border border-emerald-200 shadow-[0_4px_14px_0_rgb(22_163_74/0.12)]">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-4 flex items-center justify-between text-white">
                <div>
                  <p className="text-emerald-100 text-xs font-medium">ATOM Parking</p>
                  <p className="font-mono font-bold text-xl tracking-widest mt-0.5">{state.plate}</p>
                </div>
                <div className="text-right">
                  <p className="text-emerald-100 text-xs">Zona</p>
                  <p className="font-bold">{state.zone.name}</p>
                </div>
              </div>
              <div className="bg-white px-5 py-4 flex gap-4 items-center">
                <QRCodeSVG value={ticketQRContent(ticket.id)} size={80} className="rounded shrink-0" />
                <div className="space-y-2">
                  {[
                    ['Duración', `${state.durationMinutes} min`],
                    ['Monto', formatCurrency(state.amount)],
                    ['ID', ticket.id.split('-').pop() ?? ''],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <p className="text-xs text-slate-400">{l}</p>
                      <p className="text-sm font-semibold text-slate-800">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Button size="lg" variant="success" className="w-full rounded-2xl gap-2 shadow-[0_4px_14px_0_rgb(22_163_74/0.25)]"
                onClick={() => navigate(`/citizen/ticket/${ticket.id}`)}>
                Ver ticket activo
              </Button>
              <Button variant="outline" size="lg" className="w-full rounded-2xl" onClick={() => navigate('/citizen')}>
                Volver al inicio
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
