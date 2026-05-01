import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Clock, CreditCard, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useZonesStore } from '@/store/useZonesStore'
import { useUsersStore } from '@/store/useUsersStore'
import { calculateCost, DURATION_OPTIONS } from '@/lib/pricing'
import { formatCurrency, normalizePlate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Zone } from '@/types'

const DEMO_CITIZEN_ID = 'cit-01'

interface FlowState { plate: string }

export default function ParkingFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as FlowState | null

  const { zones } = useZonesStore()
  const { citizens } = useUsersStore()
  const citizen = citizens.find(c => c.id === DEMO_CITIZEN_ID)!

  const [plate, setPlate] = useState(locationState?.plate ?? '')
  const [selectedZone, setSelectedZone] = useState<Zone | null>(zones[0] ?? null)
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [customDuration, setCustomDuration] = useState(false)
  const [customMinutes, setCustomMinutes] = useState(60)

  const effectiveDuration = customDuration ? customMinutes : durationMinutes
  const cost = selectedZone ? calculateCost(selectedZone, effectiveDuration) : 0
  const plateClean = normalizePlate(plate)
  const isValid = plateClean.length >= 6 && selectedZone !== null && effectiveDuration >= 30

  const plateMatches = citizen.vehicles.filter(v =>
    plate.length > 0 && v.plate.toLowerCase().includes(plate.toLowerCase())
  )

  function handlePay() {
    if (!isValid || !selectedZone) return
    navigate('/citizen/payment', {
      state: { plate: plateClean, zone: selectedZone, durationMinutes: effectiveDuration, amount: cost },
    })
  }

  return (
    <div className="mx-auto max-w-md px-4 py-5 space-y-6">
      {/* Back */}
      <button onClick={() => navigate('/citizen')}
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
        <ArrowLeft size={16} /> Volver
      </button>

      <motion.h1 className="text-xl font-bold text-slate-900"
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        Nuevo estacionamiento
      </motion.h1>

      {/* ── Plate ── */}
      <motion.div className="space-y-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          <CreditCard size={13} /> Patente
        </label>
        <Input
          value={plate}
          onChange={e => setPlate(e.target.value.toUpperCase())}
          placeholder="Ej: AB123CD"
          className="text-center text-2xl font-mono font-bold tracking-[0.25em] uppercase h-16 rounded-2xl border-2 focus-visible:border-blue-500"
          maxLength={8}
        />
        {/* Autocomplete */}
        {plateMatches.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden">
            {plateMatches.map(v => (
              <button key={v.plate} onClick={() => setPlate(v.plate)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-50 transition-colors text-left border-b last:border-0 border-slate-100">
                <span className="font-mono font-bold text-slate-900 tracking-widest">{v.plate}</span>
                <span className="text-slate-400 text-xs">{v.brand} {v.model}</span>
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Zone ── */}
      <motion.div className="space-y-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          <MapPin size={13} /> Zona
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {zones.map(zone => {
            const active = selectedZone?.id === zone.id
            return (
              <button key={zone.id} onClick={() => setSelectedZone(zone)}
                className={cn(
                  'relative rounded-2xl border-2 p-4 text-left transition-all duration-150 cursor-pointer overflow-hidden',
                  active ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                {active && (
                  <div className="absolute top-2 right-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                  </div>
                )}
                <div className="h-2 w-2 rounded-full mb-2" style={{ backgroundColor: zone.color }} />
                <p className="font-semibold text-slate-800 text-sm">{zone.name}</p>
                <p className="text-lg font-bold mt-0.5" style={{ color: active ? '#2563eb' : '#0f172a' }}>
                  {formatCurrency(zone.ratePerHour)}<span className="text-xs font-normal text-slate-400">/h</span>
                </p>
                <p className="text-xs text-slate-400">{zone.openTime}–{zone.closeTime}</p>
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* ── Duration ── */}
      <motion.div className="space-y-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          <Clock size={13} /> Duración
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DURATION_OPTIONS.map(opt => {
            const active = !customDuration && durationMinutes === opt.value
            return (
              <button key={opt.value}
                onClick={() => { setCustomDuration(false); setDurationMinutes(opt.value) }}
                className={cn(
                  'rounded-xl border-2 py-3 text-sm font-semibold transition-all cursor-pointer',
                  active ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                )}>
                {opt.label}
              </button>
            )
          })}
        </div>
        <button
          onClick={() => setCustomDuration(!customDuration)}
          className={cn(
            'w-full rounded-xl border-2 py-2.5 text-sm font-medium transition-all cursor-pointer',
            customDuration ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-dashed border-slate-300 text-slate-500 hover:border-slate-400'
          )}>
          Personalizado
        </button>
        {customDuration && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-center gap-3">
            <Input type="number" min={30} max={480} step={15} value={customMinutes}
              onChange={e => setCustomMinutes(Math.max(30, Number(e.target.value)))}
              className="h-11 rounded-xl text-center font-semibold" />
            <span className="text-sm text-slate-500 shrink-0">minutos</span>
          </motion.div>
        )}
      </motion.div>

      {/* ── Cost summary ── */}
      {selectedZone && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.18 }}>
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-4 flex items-center justify-between text-white shadow-[0_4px_14px_0_rgb(37_99_235/0.30)]">
            <div>
              <p className="text-blue-100 text-xs font-medium">{selectedZone.name} · {effectiveDuration} min</p>
              <p className="text-white text-sm font-medium mt-0.5">Total a pagar</p>
            </div>
            <p className="text-3xl font-bold tabular-nums">{formatCurrency(cost)}</p>
          </div>
        </motion.div>
      )}

      {/* ── Pay button ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.22 }}>
        <Button size="xl" className="w-full rounded-2xl gap-2 shadow-[0_4px_14px_0_rgb(37_99_235/0.30)]"
          disabled={!isValid} onClick={handlePay}>
          Pagar y estacionar <ChevronRight size={20} />
        </Button>
        {plate.length > 0 && plateClean.length < 6 && (
          <p className="mt-2 text-center text-xs text-red-500">Patente inválida (mín. 6 caracteres)</p>
        )}
      </motion.div>
    </div>
  )
}
