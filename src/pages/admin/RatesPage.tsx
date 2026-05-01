import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Check, X, Clock, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { useZonesStore } from '@/store/useZonesStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatCurrency } from '@/lib/format'

export default function RatesPage() {
  const { zones, updateZone } = useZonesStore()
  const { addAuditLog } = useTicketsStore()
  const [editing, setEditing] = useState<string | null>(null)
  const [inputVal, setInputVal] = useState('')

  function startEdit(zoneId: string, current: number) {
    setEditing(zoneId)
    setInputVal(String(current))
  }

  function save(zoneId: string) {
    const newRate = Number(inputVal)
    if (!newRate || newRate <= 0) return
    const zone = zones.find(z => z.id === zoneId)
    updateZone(zoneId, { ratePerHour: newRate })
    addAuditLog({
      id: `aud-${Date.now()}`,
      action: 'zone_updated',
      actor: 'Admin Municipal',
      description: `Tarifa de "${zone?.name}" actualizada a ${formatCurrency(newRate)}/h`,
      timestamp: new Date().toISOString(),
      metadata: { zoneId, newRate },
    })
    setEditing(null)
  }

  function cancel() { setEditing(null) }

  return (
    <div className="p-6 space-y-5 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Tarifas</h1>
        <p className="text-sm text-slate-500">Editá la tarifa por hora de cada zona.</p>
      </div>

      <div className="space-y-3">
        {zones.map((z, i) => (
          <motion.div
            key={z.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="py-4 px-5 flex items-center gap-4">
                {/* Color dot + name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="h-10 w-10 rounded-xl shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: z.color + '20', border: `2px solid ${z.color}` }}>
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: z.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{z.name}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {z.openTime}–{z.closeTime}
                      </span>
                      <span>{z.totalSpots} lugares</span>
                    </div>
                  </div>
                </div>

                {/* Rate — editable inline */}
                {editing === z.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500 shrink-0">$</span>
                    <Input
                      type="number"
                      value={inputVal}
                      onChange={e => setInputVal(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') save(z.id); if (e.key === 'Escape') cancel() }}
                      className="w-28 h-9 text-right"
                      autoFocus
                    />
                    <span className="text-xs text-slate-400 shrink-0">/hora</span>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600 hover:bg-green-50"
                      onClick={() => save(z.id)}>
                      <Check size={15} />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-500 hover:bg-red-50"
                      onClick={cancel}>
                      <X size={15} />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-900">{formatCurrency(z.ratePerHour)}</p>
                      <p className="text-xs text-slate-400">por hora</p>
                    </div>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600"
                      onClick={() => startEdit(z.id, z.ratePerHour)}>
                      <Pencil size={14} />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick comparison */}
      <Card className="border-blue-100 bg-blue-50">
        <CardContent className="py-4 px-5">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign size={16} className="text-blue-600" />
            <p className="text-sm font-semibold text-blue-800">Resumen de tarifas</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {zones.map(z => (
              <div key={z.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                <span className="text-slate-600">{z.name}</span>
                <span className="font-semibold text-slate-900">{formatCurrency(z.ratePerHour)}/h</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
