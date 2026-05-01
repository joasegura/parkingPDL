import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Banknote, QrCode, CheckCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useUsersStore } from '@/store/useUsersStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useZonesStore } from '@/store/useZonesStore'
import { calculateCost, DURATION_OPTIONS } from '@/lib/pricing'
import { formatCurrency, normalizePlate } from '@/lib/format'
import { ticketQRContent } from '@/lib/qr'
import type { PaymentMethod, Ticket } from '@/types'
import { cn } from '@/lib/utils'
import { QRCodeSVG } from 'qrcode.react'

const DEMO_INSPECTOR_ID = 'insp-01'
function generateId() { return `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }

type ModalState =
  | { kind: 'none' }
  | { kind: 'confirm_cash'; data: Omit<Ticket, 'id'> }
  | { kind: 'qr_payment'; data: Omit<Ticket, 'id'>; qrValue: string }
  | { kind: 'success'; ticket: Ticket; method: PaymentMethod }

export default function RegisterOp() {
  const { activeShift, updateShift, inspectors } = useUsersStore()
  const { addTicket, addAuditLog } = useTicketsStore()
  const { zones } = useZonesStore()

  const inspector = inspectors.find(i => i.id === DEMO_INSPECTOR_ID)!
  const shiftZone = zones.find(z => z.id === activeShift?.zoneId) ?? zones[0]

  const [plate, setPlate] = useState('')
  const [selectedZoneId, setSelectedZoneId] = useState(shiftZone?.id ?? zones[0]?.id)
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [modal, setModal] = useState<ModalState>({ kind: 'none' })

  const zone = zones.find(z => z.id === selectedZoneId) ?? zones[0]
  const plateClean = normalizePlate(plate)
  const cost = zone ? calculateCost(zone, durationMinutes) : 0
  const isValid = plateClean.length >= 6

  function buildData(): Omit<Ticket, 'id'> {
    const now = new Date()
    const end = new Date(now.getTime() + durationMinutes * 60_000)
    return {
      plate: plateClean, zoneId: zone.id, zoneName: zone.name,
      startTime: now.toISOString(), endTime: end.toISOString(),
      durationMinutes, amount: cost, status: 'active', paymentMethod: 'cash',
      inspectorId: DEMO_INSPECTOR_ID, inspectorName: inspector.name,
    }
  }

  function commit(data: Omit<Ticket, 'id'>, method: PaymentMethod): Ticket {
    const ticket: Ticket = { ...data, id: generateId(), paymentMethod: method }
    addTicket(ticket)
    updateShift({
      totalCash: (activeShift?.totalCash ?? 0) + (method === 'cash' ? cost : 0),
      totalQr:   (activeShift?.totalQr   ?? 0) + (method === 'qr'   ? cost : 0),
      tickets: [...(activeShift?.tickets ?? []), ticket.id],
    })
    addAuditLog({ id: `aud-${Date.now()}`, action: 'ticket_created', actor: inspector.name,
      description: `Ticket — ${plateClean} en ${zone.name} (${method === 'cash' ? 'efectivo' : 'QR'})`,
      timestamp: new Date().toISOString(), metadata: { ticketId: ticket.id, amount: cost } })
    return ticket
  }

  function reset() { setPlate(''); setDurationMinutes(60); setModal({ kind: 'none' }) }

  return (
    <div className="mx-auto max-w-md px-4 py-5 space-y-5">
      <h1 className="text-lg font-bold text-slate-900">Registrar operación</h1>

      {/* Plate input — hero element */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 shadow-lg">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Patente del vehículo</p>
        <input
          value={plate}
          onChange={e => setPlate(e.target.value.toUpperCase())}
          placeholder="AB123CD"
          maxLength={8}
          className="w-full bg-transparent text-center text-4xl font-black text-white tracking-[0.3em] uppercase placeholder:text-slate-600 outline-none caret-amber-400"
        />
        <div className="mt-3 h-0.5 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      </div>

      {/* Zone */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Zona</p>
        <div className="grid grid-cols-2 gap-2">
          {zones.map(z => {
            const active = selectedZoneId === z.id
            return (
              <button key={z.id} onClick={() => setSelectedZoneId(z.id)}
                className={cn(
                  'rounded-xl border-2 px-3 py-2.5 text-left text-sm transition-all cursor-pointer',
                  active ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white hover:border-slate-300'
                )}>
                <p className={cn('font-semibold', active ? 'text-amber-800' : 'text-slate-700')}>{z.name}</p>
                <p className="text-xs text-slate-400">{formatCurrency(z.ratePerHour)}/h</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Duración</p>
        <div className="grid grid-cols-4 gap-2">
          {DURATION_OPTIONS.map(opt => {
            const active = durationMinutes === opt.value
            return (
              <button key={opt.value} onClick={() => setDurationMinutes(opt.value)}
                className={cn(
                  'rounded-xl border-2 py-3 text-sm font-semibold transition-all cursor-pointer',
                  active ? 'border-amber-400 bg-amber-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                )}>
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Amount */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between">
        <span className="text-sm text-slate-500 font-medium">Monto a cobrar</span>
        <span className="text-3xl font-black text-slate-900 tabular-nums">{formatCurrency(cost)}</span>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button disabled={!isValid} onClick={() => isValid && setModal({ kind: 'confirm_cash', data: buildData() })}
          className={cn(
            'rounded-2xl py-4 flex flex-col items-center gap-2 transition-all font-semibold text-sm cursor-pointer',
            isValid
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_4px_14px_0_rgb(22_163_74/0.30)]'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          )}>
          <Banknote size={24} />
          Cobrar<br />Efectivo
        </button>
        <button disabled={!isValid} onClick={() => { if(!isValid) return; const d = buildData(); setModal({ kind: 'qr_payment', data: d, qrValue: ticketQRContent(generateId()) }) }}
          className={cn(
            'rounded-2xl py-4 flex flex-col items-center gap-2 transition-all font-semibold text-sm cursor-pointer',
            isValid
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-[0_4px_14px_0_rgb(37_99_235/0.30)]'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          )}>
          <QrCode size={24} />
          Generar QR<br />Mercado Pago
        </button>
      </div>

      {/* ── Modals ── */}

      {/* Cash confirm */}
      <Dialog open={modal.kind === 'confirm_cash'} onOpenChange={o => !o && setModal({ kind: 'none' })}>
        <DialogContent className="max-w-xs rounded-3xl">
          <DialogHeader>
            <DialogTitle>Confirmar cobro</DialogTitle>
            <DialogDescription>Verificá antes de emitir el ticket.</DialogDescription>
          </DialogHeader>
          <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-sm">
            {modal.kind === 'confirm_cash' && <>
              <Row label="Patente" value={modal.data.plate} mono />
              <Row label="Zona" value={modal.data.zoneName} />
              <Row label="Duración" value={`${modal.data.durationMinutes} min`} />
              <div className="border-t border-slate-200 pt-2 flex justify-between font-bold">
                <span>Total</span><span className="text-emerald-700 text-base">{formatCurrency(modal.data.amount)}</span>
              </div>
            </>}
          </div>
          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setModal({ kind: 'none' })}>
              <X size={15} /> Cancelar
            </Button>
            <Button className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 gap-1.5"
              onClick={() => { if (modal.kind !== 'confirm_cash') return; const t = commit(modal.data, 'cash'); setModal({ kind: 'success', ticket: t, method: 'cash' }) }}>
              <CheckCircle size={15} /> Confirmar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* QR */}
      <Dialog open={modal.kind === 'qr_payment'} onOpenChange={o => !o && setModal({ kind: 'none' })}>
        <DialogContent className="max-w-xs rounded-3xl">
          <DialogHeader>
            <DialogTitle>QR Mercado Pago</DialogTitle>
            <DialogDescription>Mostrá este QR al ciudadano para que escanee y pague.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="rounded-2xl border-2 border-blue-100 bg-white p-5 shadow-sm">
              {modal.kind === 'qr_payment' && <QRCodeSVG value={modal.qrValue} size={150} />}
            </div>
            {modal.kind === 'qr_payment' && (
              <div className="text-center">
                <p className="font-mono font-black text-slate-900 text-xl tracking-widest">{modal.data.plate}</p>
                <p className="text-sm text-slate-500 mt-1">{modal.data.zoneName} · {modal.data.durationMinutes} min ·{' '}
                  <span className="font-bold text-blue-700">{formatCurrency(modal.data.amount)}</span>
                </p>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setModal({ kind: 'none' })}>Cancelar</Button>
            <Button className="flex-1 rounded-xl gap-1.5"
              onClick={() => { if (modal.kind !== 'qr_payment') return; const t = commit(modal.data, 'qr'); setModal({ kind: 'success', ticket: t, method: 'qr' }) }}>
              <CheckCircle size={15} /> Pago confirmado
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success */}
      <AnimatePresence>
        {modal.kind === 'success' && (
          <Dialog open onOpenChange={() => reset()}>
            <DialogContent className="max-w-xs rounded-3xl">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-4 py-3 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.1 }}>
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 shadow-lg shadow-emerald-200">
                    <CheckCircle size={40} className="text-emerald-600" />
                  </div>
                </motion.div>
                <div>
                  <p className="font-bold text-slate-900 text-lg">¡Ticket emitido!</p>
                  <p className="text-sm text-slate-500">{modal.method === 'cash' ? 'Efectivo' : 'QR Mercado Pago'}</p>
                </div>
                <div className="w-full rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3 space-y-1.5 text-sm">
                  <Row label="Patente" value={modal.ticket.plate} mono />
                  <Row label="Zona" value={modal.ticket.zoneName} />
                  <Row label="Monto" value={formatCurrency(modal.ticket.amount)} />
                </div>
                <QRCodeSVG value={ticketQRContent(modal.ticket.id)} size={90} />
                <p className="text-xs text-slate-400 font-mono -mt-2">{modal.ticket.id.split('-').pop()}</p>
                <Button className="w-full rounded-xl bg-amber-500 hover:bg-amber-600" onClick={reset}>
                  Nueva operación
                </Button>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className={cn('text-slate-800 font-semibold', mono && 'font-mono tracking-widest')}>{value}</span>
    </div>
  )
}
