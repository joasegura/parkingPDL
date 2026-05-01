import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, Clock, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import { useZonesStore } from '@/store/useZonesStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatCurrency } from '@/lib/format'
import type { Zone, DayOfWeek } from '@/types'

const ALL_DAYS: { key: DayOfWeek; label: string }[] = [
  { key: 'mon', label: 'Lu' }, { key: 'tue', label: 'Ma' }, { key: 'wed', label: 'Mi' },
  { key: 'thu', label: 'Ju' }, { key: 'fri', label: 'Vi' }, { key: 'sat', label: 'Sá' },
  { key: 'sun', label: 'Do' },
]

const ZONE_COLORS = ['#1d4ed8','#7c3aed','#0891b2','#059669','#d97706','#dc2626','#0f172a']

interface ZoneForm {
  name: string
  ratePerHour: string
  openTime: string
  closeTime: string
  activeDays: DayOfWeek[]
  color: string
  totalSpots: string
}

const EMPTY_FORM: ZoneForm = {
  name: '', ratePerHour: '', openTime: '08:00', closeTime: '20:00',
  activeDays: ['mon','tue','wed','thu','fri','sat'], color: '#1d4ed8', totalSpots: '100',
}

function toForm(z: Zone): ZoneForm {
  return { ...z, ratePerHour: String(z.ratePerHour), totalSpots: String(z.totalSpots) }
}

export default function ZonesPage() {
  const { zones, addZone, updateZone, deleteZone } = useZonesStore()
  const { addAuditLog } = useTicketsStore()

  const [dialog, setDialog] = useState<'none' | 'create' | 'edit' | 'delete'>('none')
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState<ZoneForm>(EMPTY_FORM)

  function openCreate() { setForm(EMPTY_FORM); setDialog('create') }

  function openEdit(z: Zone) { setEditId(z.id); setForm(toForm(z)); setDialog('edit') }

  function openDelete(id: string) { setDeleteId(id); setDialog('delete') }

  function handleSave() {
    const data: Omit<Zone, 'id'> = {
      name: form.name.trim(),
      ratePerHour: Number(form.ratePerHour),
      openTime: form.openTime,
      closeTime: form.closeTime,
      activeDays: form.activeDays,
      color: form.color,
      totalSpots: Number(form.totalSpots),
    }
    if (dialog === 'create') {
      const id = `zone-${Date.now()}`
      addZone({ id, ...data })
      addAuditLog({ id: `aud-${Date.now()}`, action: 'zone_created', actor: 'Admin Municipal',
        description: `Zona "${data.name}" creada`, timestamp: new Date().toISOString() })
    } else if (dialog === 'edit' && editId) {
      updateZone(editId, data)
      addAuditLog({ id: `aud-${Date.now()}`, action: 'zone_updated', actor: 'Admin Municipal',
        description: `Zona "${data.name}" actualizada`, timestamp: new Date().toISOString(),
        metadata: { zoneId: editId } })
    }
    setDialog('none')
  }

  function handleDelete() {
    if (!deleteId) return
    const z = zones.find(z => z.id === deleteId)
    deleteZone(deleteId)
    addAuditLog({ id: `aud-${Date.now()}`, action: 'zone_deleted', actor: 'Admin Municipal',
      description: `Zona "${z?.name}" eliminada`, timestamp: new Date().toISOString() })
    setDialog('none')
  }

  function toggleDay(day: DayOfWeek) {
    setForm(f => ({
      ...f,
      activeDays: f.activeDays.includes(day)
        ? f.activeDays.filter(d => d !== day)
        : [...f.activeDays, day],
    }))
  }

  const isValid = form.name.trim() && Number(form.ratePerHour) > 0 && Number(form.totalSpots) > 0

  return (
    <div className="p-6 space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Zonas</h1>
          <p className="text-sm text-slate-500">{zones.length} zonas configuradas</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus size={16} /> Nueva zona
        </Button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Zona</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Tarifa</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Horario</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Días</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Lugares</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {zones.length === 0 && (
              <tr><td colSpan={6} className="py-2">
                <EmptyState icon={MapPin} title="Sin zonas" description="Creá la primera zona para comenzar." />
              </td></tr>
            )}
            {zones.map((z, i) => (
              <motion.tr
                key={z.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: z.color }} />
                    <span className="font-semibold text-slate-800">{z.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(z.ratePerHour)}/h</td>
                <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                  <div className="flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" />
                    {z.openTime} – {z.closeTime}
                  </div>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <div className="flex gap-0.5">
                    {ALL_DAYS.map(d => (
                      <span key={d.key}
                        className={`text-xs px-1 py-0.5 rounded font-medium ${
                          z.activeDays.includes(d.key)
                            ? 'bg-blue-100 text-blue-700'
                            : 'text-slate-300'
                        }`}
                      >{d.label}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{z.totalSpots}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(z)}>
                      <Pencil size={14} />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => openDelete(z.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit dialog */}
      <Dialog open={dialog === 'create' || dialog === 'edit'} onOpenChange={o => !o && setDialog('none')}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{dialog === 'create' ? 'Nueva zona' : 'Editar zona'}</DialogTitle>
            <DialogDescription>Completá los datos de la zona de estacionamiento.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Nombre">
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej: Zona Norte" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tarifa ($/hora)">
                <Input type="number" value={form.ratePerHour} onChange={e => setForm(f => ({ ...f, ratePerHour: e.target.value }))} placeholder="800" />
              </Field>
              <Field label="Lugares">
                <Input type="number" value={form.totalSpots} onChange={e => setForm(f => ({ ...f, totalSpots: e.target.value }))} placeholder="100" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Apertura">
                <Input type="time" value={form.openTime} onChange={e => setForm(f => ({ ...f, openTime: e.target.value }))} />
              </Field>
              <Field label="Cierre">
                <Input type="time" value={form.closeTime} onChange={e => setForm(f => ({ ...f, closeTime: e.target.value }))} />
              </Field>
            </div>
            <Field label="Días activos">
              <div className="flex gap-1.5 flex-wrap">
                {ALL_DAYS.map(d => (
                  <button key={d.key} type="button"
                    onClick={() => toggleDay(d.key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      form.activeDays.includes(d.key)
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >{d.label}</button>
                ))}
              </div>
            </Field>
            <Field label="Color identificador">
              <div className="flex gap-2">
                {ZONE_COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                    className={`h-7 w-7 rounded-full border-2 transition-all cursor-pointer ${form.color === c ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog('none')}>Cancelar</Button>
            <Button onClick={handleSave} disabled={!isValid}>
              {dialog === 'create' ? 'Crear zona' : 'Guardar cambios'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={dialog === 'delete'} onOpenChange={o => !o && setDialog('none')}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar zona</DialogTitle>
            <DialogDescription>
              ¿Confirmás la eliminación de la zona <strong>{zones.find(z => z.id === deleteId)?.name}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog('none')}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Eliminar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{label}</Label>
      {children}
    </div>
  )
}
