import { motion } from 'framer-motion'
import { Banknote, QrCode, History, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/EmptyState'
import { TicketStatusBadge } from '@/components/shared/TicketStatusBadge'
import { useUsersStore } from '@/store/useUsersStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatCurrency, formatTime, formatDuration } from '@/lib/format'

export default function ShiftHistory() {
  const { activeShift } = useUsersStore()
  const { tickets } = useTicketsStore()

  const shiftTickets = tickets
    .filter((t) => activeShift?.tickets.includes(t.id))
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

  const totalCash = activeShift?.totalCash ?? 0
  const totalQr = activeShift?.totalQr ?? 0
  const total = totalCash + totalQr

  return (
    <div className="mx-auto max-w-md px-4 py-5 space-y-5">
      <h1 className="text-lg font-bold text-slate-900">Historial del turno</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="py-3 px-3 text-center">
            <TrendingUp size={18} className="text-amber-600 mx-auto mb-1" />
            <p className="text-xs text-amber-600 font-medium">Total</p>
            <p className="text-sm font-bold text-amber-800">{formatCurrency(total)}</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="py-3 px-3 text-center">
            <Banknote size={18} className="text-green-600 mx-auto mb-1" />
            <p className="text-xs text-green-600 font-medium">Efectivo</p>
            <p className="text-sm font-bold text-green-800">{formatCurrency(totalCash)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="py-3 px-3 text-center">
            <QrCode size={18} className="text-blue-600 mx-auto mb-1" />
            <p className="text-xs text-blue-600 font-medium">QR</p>
            <p className="text-sm font-bold text-blue-800">{formatCurrency(totalQr)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Ticket count */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">Operaciones en este turno</p>
        <Badge variant="secondary" className="font-semibold">{shiftTickets.length}</Badge>
      </div>

      {/* List */}
      {shiftTickets.length === 0 ? (
        <EmptyState
          icon={History}
          title="Sin operaciones aún"
          description="Las operaciones que registres en este turno aparecerán aquí."
        />
      ) : (
        <div className="space-y-2">
          {shiftTickets.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardContent className="py-3 px-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        t.paymentMethod === 'cash' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        {t.paymentMethod === 'cash'
                          ? <Banknote size={16} className="text-green-600" />
                          : <QrCode size={16} className="text-blue-600" />
                        }
                      </div>
                      <div>
                        <p className="font-mono font-bold text-slate-900 text-sm">{t.plate}</p>
                        <p className="text-xs text-slate-500">{t.zoneName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-800 text-sm">{formatCurrency(t.amount)}</p>
                      <TicketStatusBadge status={t.status} />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-2">
                    <span>{formatTime(t.startTime)} → {formatTime(t.endTime)}</span>
                    <span>{formatDuration(t.durationMinutes)}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Grand total footer */}
      {shiftTickets.length > 0 && (
        <Card className="border-amber-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-600">Recaudación total del turno</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Efectivo ({shiftTickets.filter(t => t.paymentMethod === 'cash').length} op.)</span>
              <span className="font-semibold text-green-700">{formatCurrency(totalCash)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">QR ({shiftTickets.filter(t => t.paymentMethod === 'qr').length} op.)</span>
              <span className="font-semibold text-blue-700">{formatCurrency(totalQr)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-slate-200 pt-2 mt-1">
              <span className="text-slate-800">Total</span>
              <span className="text-amber-700">{formatCurrency(total)}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
