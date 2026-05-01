import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, QrCode, CheckCircle, AlertCircle, HelpCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { useTicketsStore } from '@/store/useTicketsStore'
import { normalizePlate, formatDateTime, formatCurrency, formatDuration } from '@/lib/format'

type PlateStatus = 'active' | 'expired' | 'not_found'

interface VerifyResult {
  status: PlateStatus
  plate: string
  zoneName?: string
  endTime?: string
  amount?: number
  durationMinutes?: number
}

const STATUS_CONFIG: Record<PlateStatus, {
  icon: typeof CheckCircle
  color: string
  bg: string
  border: string
  label: string
  description: string
}> = {
  active: {
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-300',
    label: 'Tiempo activo',
    description: 'El vehículo tiene tiempo de estacionamiento vigente.',
  },
  expired: {
    icon: AlertCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-300',
    label: 'Tiempo vencido',
    description: 'El estacionamiento venció. El vehículo puede ser multado.',
  },
  not_found: {
    icon: HelpCircle,
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    label: 'Sin registro',
    description: 'No se encontró ningún ticket para esta patente.',
  },
}

export default function VerifyPlate() {
  const { tickets } = useTicketsStore()

  const [plate, setPlate] = useState('')
  const [result, setResult] = useState<VerifyResult | null>(null)
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [scannedPlate, setScannedPlate] = useState('')

  function verify(inputPlate: string) {
    const clean = normalizePlate(inputPlate)
    if (!clean) return

    const now = Date.now()
    // Find most recent ticket for this plate
    const matching = tickets
      .filter((t) => t.plate === clean)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

    const latest = matching[0]

    if (!latest) {
      setResult({ status: 'not_found', plate: clean })
      return
    }

    const endMs = new Date(latest.endTime).getTime()
    const isActive = latest.status === 'active' && endMs > now

    setResult({
      status: isActive ? 'active' : 'expired',
      plate: clean,
      zoneName: latest.zoneName,
      endTime: latest.endTime,
      amount: latest.amount,
      durationMinutes: latest.durationMinutes,
    })
  }

  function handleSearch() {
    verify(plate)
  }

  function handleQrScan() {
    // Simulate scanning an existing plate from a QR
    const activePlates = tickets
      .filter((t) => t.status === 'active' && new Date(t.endTime).getTime() > Date.now())
      .map((t) => t.plate)
    const mock = activePlates[0] ?? 'AB123CD'
    setScannedPlate(mock)
    setQrDialogOpen(true)
  }

  function acceptQrScan() {
    setPlate(scannedPlate)
    verify(scannedPlate)
    setQrDialogOpen(false)
  }

  const timeLeftSeconds = result?.endTime
    ? Math.max(0, Math.floor((new Date(result.endTime).getTime() - Date.now()) / 1000))
    : null

  const timeLeftMin = timeLeftSeconds !== null ? Math.floor(timeLeftSeconds / 60) : null

  return (
    <div className="mx-auto max-w-md px-4 py-5 space-y-5">
      <h1 className="text-lg font-bold text-slate-900">Verificar patente</h1>

      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ingresá la patente..."
            className="pl-9 font-mono uppercase tracking-widest text-lg h-12"
            maxLength={8}
          />
        </div>
        <Button size="lg" onClick={handleSearch} className="h-12 px-4">
          <Search size={18} />
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={handleQrScan}
          className="h-12 px-4 border-slate-300"
          title="Escanear QR"
        >
          <QrCode size={18} />
        </Button>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.plate + result.status}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {(() => {
              const cfg = STATUS_CONFIG[result.status]
              const Icon = cfg.icon
              return (
                <Card className={`border-2 ${cfg.border} ${cfg.bg}`}>
                  <CardContent className="py-5 px-5 space-y-4">
                    {/* Status indicator */}
                    <div className="flex items-center gap-3">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${cfg.bg} border ${cfg.border}`}>
                        <Icon size={28} className={cfg.color} />
                      </div>
                      <div>
                        <p className={`text-lg font-bold ${cfg.color}`}>{cfg.label}</p>
                        <p className="font-mono font-bold text-slate-900 text-xl">{result.plate}</p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600">{cfg.description}</p>

                    {/* Extra info for found tickets */}
                    {result.status !== 'not_found' && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        {result.zoneName && (
                          <InfoBox label="Zona" value={result.zoneName} />
                        )}
                        {result.durationMinutes && (
                          <InfoBox label="Duración" value={formatDuration(result.durationMinutes)} />
                        )}
                        {result.amount && (
                          <InfoBox label="Monto" value={formatCurrency(result.amount)} />
                        )}
                        {result.endTime && (
                          <InfoBox
                            label={result.status === 'active' ? 'Vence' : 'Venció'}
                            value={formatDateTime(result.endTime)}
                          />
                        )}
                      </div>
                    )}

                    {/* Time left indicator for active tickets */}
                    {result.status === 'active' && timeLeftMin !== null && (
                      <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
                        timeLeftMin <= 10 ? 'bg-amber-100 border border-amber-200' : 'bg-green-100 border border-green-200'
                      }`}>
                        <Clock size={15} className={timeLeftMin <= 10 ? 'text-amber-600' : 'text-green-600'} />
                        <span className={`text-sm font-semibold ${timeLeftMin <= 10 ? 'text-amber-700' : 'text-green-700'}`}>
                          {timeLeftMin <= 10
                            ? `Quedan ${timeLeftMin} minutos`
                            : `${timeLeftMin} min restantes`}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt when no result yet */}
      {!result && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 gap-3 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Search size={28} className="text-slate-400" />
          </div>
          <p className="text-slate-500 text-sm">Ingresá una patente para verificar su estado</p>
        </motion.div>
      )}

      {/* Reset button */}
      {result && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => { setResult(null); setPlate('') }}
        >
          Nueva verificación
        </Button>
      )}

      {/* QR scan mock dialog */}
      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent className="max-w-xs">
          <DialogHeader>
            <DialogTitle>Escanear QR</DialogTitle>
            <DialogDescription>Se detectó la siguiente patente en el QR del ticket.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-3">
            {/* Mock camera viewfinder */}
            <div className="relative flex h-40 w-40 items-center justify-center rounded-xl bg-slate-900">
              <div className="absolute inset-3 rounded border-2 border-dashed border-white/40" />
              <div className="absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-amber-400 rounded-tl" />
              <div className="absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-amber-400 rounded-tr" />
              <div className="absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-amber-400 rounded-bl" />
              <div className="absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-amber-400 rounded-br" />
              <p className="font-mono text-white font-bold text-lg">{scannedPlate}</p>
            </div>
            <p className="text-sm text-slate-600">Patente detectada: <span className="font-mono font-bold text-slate-900">{scannedPlate}</span></p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setQrDialogOpen(false)}>Cancelar</Button>
            <Button className="flex-1 bg-amber-500 hover:bg-amber-600" onClick={acceptQrScan}>Verificar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/70 border border-white px-3 py-2">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}
