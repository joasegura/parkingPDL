import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, CheckCircle, AlertCircle, HelpCircle, Clock, MapPin, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { QRCodeSVG } from 'qrcode.react'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatCurrency, formatDateTime, formatDuration } from '@/lib/format'
import { ticketQRContent } from '@/lib/qr'
import type { Ticket } from '@/types'

type ValidateResult = { kind: 'valid'; ticket: Ticket } | { kind: 'expired'; ticket: Ticket } | { kind: 'not_found' }

export default function ValidatePage() {
  const { tickets } = useTicketsStore()
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ValidateResult | null>(null)

  function handleValidate() {
    const q = input.trim().toLowerCase()
    if (!q) return

    // Search by ticket ID (partial match) or full plate
    const found = tickets.find(t =>
      t.id.toLowerCase().includes(q) ||
      t.id.split('-').pop()?.toLowerCase() === q ||
      t.plate.toLowerCase() === q.toUpperCase()
    )

    if (!found) { setResult({ kind: 'not_found' }); return }

    const now = Date.now()
    const isActive = found.status === 'active' && new Date(found.endTime).getTime() > now
    setResult(isActive ? { kind: 'valid', ticket: found } : { kind: 'expired', ticket: found })
  }

  function reset() { setResult(null); setInput('') }

  const secsLeft = result && result.kind === 'valid'
    ? Math.max(0, Math.floor((new Date(result.ticket.endTime).getTime() - Date.now()) / 1000))
    : null

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Validar Ticket</h1>
        <p className="text-sm text-slate-500">Ingresá el ID del ticket, los últimos caracteres, o la patente del vehículo.</p>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleValidate()}
          placeholder="Ej: AB123CD  o  tkt-xxx-abc1"
          className="font-mono h-12"
        />
        <Button size="lg" className="h-12 gap-2 px-5" onClick={handleValidate}>
          <Search size={18} /> Validar
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.kind}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            {result.kind === 'not_found' && (
              <Card className="border-2 border-slate-200 bg-slate-50">
                <CardContent className="py-8 px-5 flex flex-col items-center gap-3 text-center">
                  <HelpCircle size={48} className="text-slate-400" />
                  <p className="text-lg font-bold text-slate-700">No encontrado</p>
                  <p className="text-sm text-slate-500">No existe ningún ticket con ese ID o patente en el sistema.</p>
                </CardContent>
              </Card>
            )}

            {(result.kind === 'valid' || result.kind === 'expired') && (
              <Card className={`border-2 ${result.kind === 'valid' ? 'border-green-300' : 'border-red-300'}`}>
                <CardContent className="py-5 px-5 space-y-5">
                  {/* Status header */}
                  <div className={`flex items-center gap-3 rounded-xl p-4 ${
                    result.kind === 'valid' ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    {result.kind === 'valid'
                      ? <CheckCircle size={36} className="text-green-600 shrink-0" />
                      : <AlertCircle size={36} className="text-red-600 shrink-0" />
                    }
                    <div>
                      <p className={`text-lg font-bold ${result.kind === 'valid' ? 'text-green-700' : 'text-red-700'}`}>
                        {result.kind === 'valid' ? 'Ticket válido' : 'Ticket vencido'}
                      </p>
                      <p className="font-mono font-bold text-slate-900 text-lg">{result.ticket.plate}</p>
                    </div>
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <InfoCell icon={MapPin} label="Zona" value={result.ticket.zoneName} />
                    <InfoCell icon={CreditCard} label="Monto" value={formatCurrency(result.ticket.amount)} />
                    <InfoCell icon={Clock} label="Inicio" value={formatDateTime(result.ticket.startTime)} />
                    <InfoCell icon={Clock} label="Vence" value={formatDateTime(result.ticket.endTime)} />
                  </div>

                  {/* Duration + time left */}
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
                    <span className="text-sm text-slate-600">Duración contratada</span>
                    <span className="font-semibold text-slate-900">{formatDuration(result.ticket.durationMinutes)}</span>
                  </div>

                  {result.kind === 'valid' && secsLeft !== null && (
                    <div className="flex items-center justify-between rounded-lg bg-green-50 border border-green-200 px-4 py-3">
                      <span className="text-sm text-green-700 font-medium">Tiempo restante</span>
                      <span className="font-bold text-green-700 font-mono text-lg">
                        {String(Math.floor(secsLeft / 60)).padStart(2, '0')}:{String(secsLeft % 60).padStart(2, '0')}
                      </span>
                    </div>
                  )}

                  {/* QR */}
                  <div className="flex justify-center pt-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                      <QRCodeSVG value={ticketQRContent(result.ticket.id)} size={100} />
                      <p className="mt-2 text-center text-xs text-slate-400 font-mono">
                        {result.ticket.id.split('-').pop()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button variant="outline" className="w-full mt-3" onClick={reset}>
              Nueva validación
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      {!result && (
        <Card className="border-dashed border-slate-300 bg-white">
          <CardContent className="py-5 px-5 space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Formas de búsqueda</p>
            <div className="space-y-2 text-sm text-slate-600">
              <p>• <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs">AB123CD</span> — buscar por patente</p>
              <p>• <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs">abc1</span> — últimos caracteres del ID</p>
              <p>• <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs">tkt-1234567-abc1</span> — ID completo del ticket</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function InfoCell({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={12} className="text-slate-400" />
        <p className="text-xs text-slate-400">{label}</p>
      </div>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}
