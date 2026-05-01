import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, Shield, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { useUsersStore } from '@/store/useUsersStore'
import { useZonesStore } from '@/store/useZonesStore'
import { useTicketsStore } from '@/store/useTicketsStore'
import type { Inspector } from '@/types'

interface InspForm {
  name: string
  badge: string
  email: string
  assignedZoneId: string
}

const EMPTY: InspForm = { name: '', badge: '', email: '', assignedZoneId: '' }

function toForm(i: Inspector): InspForm {
  return { name: i.name, badge: i.badge, email: i.email, assignedZoneId: i.assignedZoneId }
}

export default function UsersPage() {
  const { inspectors, addInspector, updateInspector, deleteInspector } = useUsersStore()
  const { zones } = useZonesStore()
  const { addAuditLog } = useTicketsStore()

  const [dialog, setDialog] = useState<'none' | 'create' | 'edit' | 'delete'>('none')
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState<InspForm>(EMPTY)

  function openCreate() { setForm({ ...EMPTY, assignedZoneId: zones[0]?.id ?? '' }); setDialog('create') }
  function openEdit(i: Inspector) { setEditId(i.id); setForm(toForm(i)); setDialog('edit') }
  function openDelete(id: string) { setDeleteId(id); setDialog('delete') }

  function handleSave() {
    if (dialog === 'create') {
      const id = `insp-${Date.now()}`
      addInspector({ id, ...form })
      addAuditLog({ id: `aud-${Date.now()}`, action: 'user_created', actor: 'Admin Municipal',
        description: `Inspector "${form.name}" (${form.badge}) creado`, timestamp: new Date().toISOString() })
    } else if (dialog === 'edit' && editId) {
      updateInspector(editId, form)
      addAuditLog({ id: `aud-${Date.now()}`, action: 'user_updated', actor: 'Admin Municipal',
        description: `Inspector "${form.name}" actualizado`, timestamp: new Date().toISOString(),
        metadata: { inspectorId: editId } })
    }
    setDialog('none')
  }

  function handleDelete() {
    if (!deleteId) return
    const insp = inspectors.find(i => i.id === deleteId)
    deleteInspector(deleteId)
    addAuditLog({ id: `aud-${Date.now()}`, action: 'user_deleted', actor: 'Admin Municipal',
      description: `Inspector "${insp?.name}" eliminado`, timestamp: new Date().toISOString() })
    setDialog('none')
  }

  const isValid = form.name.trim() && form.badge.trim() && form.email.trim() && form.assignedZoneId

  return (
    <div className="p-6 space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Usuarios</h1>
          <p className="text-sm text-slate-500">{inspectors.length} inspectores registrados</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus size={16} /> Nuevo inspector
        </Button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Inspector</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Credencial</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Zona</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inspectors.length === 0 && (
              <tr><td colSpan={5} className="py-2">
                <EmptyState icon={Shield} title="Sin inspectores" description="Agregá el primer inspector para comenzar." />
              </td></tr>
            )}
            {inspectors.map((insp, i) => {
              const zone = zones.find(z => z.id === insp.assignedZoneId)
              return (
                <motion.tr key={insp.id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                        <Shield size={14} className="text-amber-600" />
                      </div>
                      <span className="font-semibold text-slate-800">{insp.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Badge variant="outline" className="font-mono">{insp.badge}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                    <div className="flex items-center gap-1.5">
                      <Mail size={12} className="text-slate-400" />
                      {insp.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {zone ? (
                      <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: zone.color }} />
                        <span className="text-slate-600">{zone.name}</span>
                      </div>
                    ) : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(insp)}>
                        <Pencil size={14} />
                      </Button>
                      <Button size="sm" variant="ghost"
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDelete(insp.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit dialog */}
      <Dialog open={dialog === 'create' || dialog === 'edit'} onOpenChange={o => !o && setDialog('none')}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{dialog === 'create' ? 'Nuevo inspector' : 'Editar inspector'}</DialogTitle>
            <DialogDescription>Datos del agente de tránsito.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nombre completo</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej: Carlos Mendoza" />
            </div>
            <div className="space-y-1.5">
              <Label>Credencial</Label>
              <Input value={form.badge} onChange={e => setForm(f => ({ ...f, badge: e.target.value }))} placeholder="INS-004" />
            </div>
            <div className="space-y-1.5">
              <Label>Email institucional</Label>
              <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="nombre@municipalidad.gob.ar" />
            </div>
            <div className="space-y-1.5">
              <Label>Zona asignada</Label>
              <Select value={form.assignedZoneId} onValueChange={v => setForm(f => ({ ...f, assignedZoneId: v }))}>
                <SelectTrigger><SelectValue placeholder="Seleccioná una zona" /></SelectTrigger>
                <SelectContent>
                  {zones.map(z => (
                    <SelectItem key={z.id} value={z.id}>{z.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog('none')}>Cancelar</Button>
            <Button onClick={handleSave} disabled={!isValid}>
              {dialog === 'create' ? 'Crear' : 'Guardar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={dialog === 'delete'} onOpenChange={o => !o && setDialog('none')}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar inspector</DialogTitle>
            <DialogDescription>
              ¿Confirmás la eliminación de <strong>{inspectors.find(i => i.id === deleteId)?.name}</strong>?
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
