import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Download, Filter, BarChart2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Cell,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { TicketStatusBadge } from '@/components/shared/TicketStatusBadge'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useZonesStore } from '@/store/useZonesStore'
import { useUsersStore } from '@/store/useUsersStore'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { revenueOnDay, shortDayLabel } from '@/lib/stats'

function toDateInputValue(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export default function ReportsPage() {
  const { tickets } = useTicketsStore()
  const { zones } = useZonesStore()
  const { inspectors } = useUsersStore()

  const today = new Date()
  const sevenAgo = new Date(today)
  sevenAgo.setDate(today.getDate() - 6)

  const [fromDate, setFromDate] = useState(toDateInputValue(sevenAgo))
  const [toDate, setToDate] = useState(toDateInputValue(today))
  const [zoneFilter, setZoneFilter] = useState('all')
  const [inspectorFilter, setInspectorFilter] = useState('all')

  const filtered = useMemo(() => {
    const from = new Date(fromDate + 'T00:00:00')
    const to = new Date(toDate + 'T23:59:59')
    return tickets.filter(t => {
      const d = new Date(t.startTime)
      if (d < from || d > to) return false
      if (zoneFilter !== 'all' && t.zoneId !== zoneFilter) return false
      if (inspectorFilter !== 'all' && t.inspectorId !== inspectorFilter) return false
      return true
    })
  }, [tickets, fromDate, toDate, zoneFilter, inspectorFilter])

  const totalRevenue = filtered.filter(t => t.status === 'paid' || t.status === 'active').reduce((a, t) => a + t.amount, 0)
  const totalTickets = filtered.length
  const avgAmount = totalTickets > 0 ? Math.round(totalRevenue / totalTickets) : 0

  // Line chart for filtered range
  const from = new Date(fromDate + 'T00:00:00')
  const to = new Date(toDate + 'T23:59:59')
  const daysDiff = Math.min(30, Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  const chartDays = Array.from({ length: daysDiff }, (_, i) => {
    const d = new Date(from)
    d.setDate(from.getDate() + i)
    return d
  })
  const lineData = chartDays.map(d => ({
    day: shortDayLabel(d),
    Recaudación: revenueOnDay(filtered, d),
  }))

  // By zone bar chart
  const byZone = zones.map(z => ({
    zone: z.name,
    Tickets: filtered.filter(t => t.zoneId === z.id).length,
    fill: z.color,
  }))

  // Export CSV
  function exportCSV() {
    const headers = ['ID','Patente','Zona','Inicio','Fin','Duración (min)','Monto','Estado','Método','Inspector']
    const rows = filtered.map(t => [
      t.id, t.plate, t.zoneName,
      new Date(t.startTime).toLocaleString('es-AR'),
      new Date(t.endTime).toLocaleString('es-AR'),
      t.durationMinutes, t.amount, t.status, t.paymentMethod,
      t.inspectorName ?? '',
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atom-parking-reporte-${fromDate}-${toDate}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reportes</h1>
          <p className="text-sm text-slate-500">{filtered.length} registros en el período seleccionado</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="gap-2">
          <Download size={16} /> Exportar CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4 px-5">
          <div className="flex items-center gap-2 mb-3">
            <Filter size={15} className="text-slate-500" />
            <span className="text-sm font-semibold text-slate-700">Filtros</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Desde</Label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hasta</Label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Zona</Label>
              <Select value={zoneFilter} onValueChange={setZoneFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las zonas</SelectItem>
                  {zones.map(z => <SelectItem key={z.id} value={z.id}>{z.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Inspector</Label>
              <Select value={inspectorFilter} onValueChange={setInspectorFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {inspectors.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-4 px-5 text-center">
            <p className="text-xs text-slate-500 mb-1">Recaudación total</p>
            <p className="text-2xl font-bold text-blue-700">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 px-5 text-center">
            <p className="text-xs text-slate-500 mb-1">Total tickets</p>
            <p className="text-2xl font-bold text-slate-900">{totalTickets}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 px-5 text-center">
            <p className="text-xs text-slate-500 mb-1">Ticket promedio</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(avgAmount)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-700">Recaudación diaria</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lineData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `$${(v/1000).toFixed(0)}k`} width={36} />
                <Tooltip formatter={v => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="Recaudación" stroke="#1d4ed8" strokeWidth={2.5}
                  dot={{ fill: '#1d4ed8', r: 3, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-700">Tickets por zona</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byZone} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="zone" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="Tickets" radius={[4, 4, 0, 0]}>
                  {byZone.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-slate-700 flex items-center gap-2">
            <BarChart2 size={16} className="text-blue-600" />
            Detalle de operaciones ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                {['Patente','Zona','Inicio','Duración','Monto','Estado','Método'].map(h => (
                  <th key={h} className="pb-2 text-left font-semibold text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map((t, i) => (
                <motion.tr key={t.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.01 }}
                  className="border-b border-slate-50 hover:bg-slate-50"
                >
                  <td className="py-2 font-mono font-bold text-slate-800">{t.plate}</td>
                  <td className="py-2 text-slate-600">{t.zoneName}</td>
                  <td className="py-2 text-slate-500">{formatDateTime(t.startTime)}</td>
                  <td className="py-2 text-slate-500">{t.durationMinutes} min</td>
                  <td className="py-2 font-semibold text-slate-800">{formatCurrency(t.amount)}</td>
                  <td className="py-2"><TicketStatusBadge status={t.status} /></td>
                  <td className="py-2 text-slate-500 capitalize">{t.paymentMethod}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 50 && (
            <p className="mt-3 text-center text-xs text-slate-400">Mostrando 50 de {filtered.length}. Exportá el CSV para ver todos.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
