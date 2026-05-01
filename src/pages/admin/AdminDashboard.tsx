import { motion } from 'framer-motion'
import {
  TrendingUp, TicketCheck, UserCheck, CalendarDays, ArrowUpRight,
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from 'recharts'
import { TicketStatusBadge } from '@/components/shared/TicketStatusBadge'
import { useTicketsStore } from '@/store/useTicketsStore'
import { useUsersStore } from '@/store/useUsersStore'
import { useZonesStore } from '@/store/useZonesStore'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { revenueOnDay, lastNDays, shortDayLabel } from '@/lib/stats'

const PAYMENT_COLORS = { app: '#2563eb', qr: '#7c3aed', cash: '#16a34a' }
const PAYMENT_LABELS = { app: 'App', qr: 'QR', cash: 'Efectivo' }

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({
  icon: Icon, label, value, sub, accent, delay = 0,
}: {
  icon: typeof TrendingUp
  label: string
  value: string
  sub?: string
  accent: { icon: string; border: string; glow: string }
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`relative overflow-hidden rounded-2xl bg-white border border-slate-200 px-5 py-4 shadow-sm hover:shadow-md transition-shadow border-l-4 ${accent.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.icon}`}>
          <Icon size={19} className="text-white" />
        </div>
      </div>
      {/* Decorative glow blob */}
      <div className={`absolute -top-6 -right-6 h-20 w-20 rounded-full opacity-10 ${accent.glow}`} />
    </motion.div>
  )
}

// ── Chart tooltip ─────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value: number; name?: string; fill?: string }[]; label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-slate-600 mb-1.5">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-bold" style={{ color: p.fill ?? '#2563eb' }}>
          {p.name ? `${p.name}: ` : ''}{formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function ChartCard({ title, children, delay = 0, className = '' }: {
  title: string; children: React.ReactNode; delay?: number; className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden ${className}`}
    >
      <div className="px-5 pt-4 pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </motion.div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { tickets } = useTicketsStore()
  const { activeShift } = useUsersStore()
  const { zones } = useZonesStore()

  const today = new Date()
  const revenueToday = revenueOnDay(tickets, today)

  const activeTickets = tickets.filter(
    t => t.status === 'active' && new Date(t.endTime).getTime() > Date.now()
  ).length

  const inspectorsOnShift = activeShift ? 1 : 0

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const revenueMonth = tickets
    .filter(t => new Date(t.startTime) >= monthStart && (t.status === 'paid' || t.status === 'active'))
    .reduce((acc, t) => acc + t.amount, 0)

  const lineData = lastNDays(7).map(d => ({
    day: shortDayLabel(d),
    Recaudación: revenueOnDay(tickets, d),
  }))

  const methodTotals = tickets
    .filter(t => t.status === 'paid' || t.status === 'active')
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.paymentMethod] = (acc[t.paymentMethod] ?? 0) + t.amount
      return acc
    }, {})

  const pieData = Object.entries(methodTotals).map(([key, value]) => ({
    name: PAYMENT_LABELS[key as keyof typeof PAYMENT_LABELS] ?? key,
    value,
    color: PAYMENT_COLORS[key as keyof typeof PAYMENT_COLORS] ?? '#94a3b8',
  }))

  const barData = zones.map(z => ({
    zone: z.name,
    Recaudación: tickets
      .filter(t => t.zoneId === z.id && (t.status === 'paid' || t.status === 'active'))
      .reduce((acc, t) => acc + t.amount, 0),
    fill: z.color,
  }))

  const lastOps = [...tickets]
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 10)

  return (
    <div className="p-5 lg:p-6 space-y-5 max-w-7xl mx-auto">

      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-0.5 capitalize">
          {today.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          icon={TrendingUp}
          label="Recaudación hoy"
          value={formatCurrency(revenueToday)}
          sub="tickets activos + pagados"
          accent={{ icon: 'bg-blue-600', border: 'border-l-blue-500', glow: 'bg-blue-500' }}
          delay={0.05}
        />
        <KpiCard
          icon={TicketCheck}
          label="Tickets activos"
          value={String(activeTickets)}
          sub="en este momento"
          accent={{ icon: 'bg-emerald-600', border: 'border-l-emerald-500', glow: 'bg-emerald-500' }}
          delay={0.1}
        />
        <KpiCard
          icon={UserCheck}
          label="Inspectores"
          value={String(inspectorsOnShift)}
          sub={inspectorsOnShift > 0 ? 'turno activo' : 'sin turno activo'}
          accent={{ icon: 'bg-amber-500', border: 'border-l-amber-400', glow: 'bg-amber-400' }}
          delay={0.15}
        />
        <KpiCard
          icon={CalendarDays}
          label="Mes actual"
          value={formatCurrency(revenueMonth)}
          sub={today.toLocaleDateString('es-AR', { month: 'long' })}
          accent={{ icon: 'bg-violet-600', border: 'border-l-violet-500', glow: 'bg-violet-500' }}
          delay={0.2}
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard
          title="Recaudación — últimos 7 días"
          delay={0.25}
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={lineData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                width={38}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="Recaudación"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ fill: '#2563eb', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#1d4ed8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por método de pago" delay={0.3}>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%" cy="42%"
                innerRadius={52} outerRadius={78}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={v => formatCurrency(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }} />
              <Legend
                iconType="circle" iconSize={8}
                formatter={v => <span style={{ fontSize: 12, color: '#64748b' }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Recaudación por zona" delay={0.35}>
          <ResponsiveContainer width="100%" height={195}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="zone" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                width={38}
              />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="Recaudación" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Last operations */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="px-5 pt-4 pb-2 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">Últimas operaciones</h3>
            <ArrowUpRight size={14} className="text-slate-300" />
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-50">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-400 uppercase tracking-wide text-[10px]">Patente</th>
                  <th className="px-2 py-2.5 text-left font-semibold text-slate-400 uppercase tracking-wide text-[10px] hidden sm:table-cell">Zona</th>
                  <th className="px-2 py-2.5 text-left font-semibold text-slate-400 uppercase tracking-wide text-[10px]">Hora</th>
                  <th className="px-2 py-2.5 text-right font-semibold text-slate-400 uppercase tracking-wide text-[10px]">Monto</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-400 uppercase tracking-wide text-[10px]">Estado</th>
                </tr>
              </thead>
              <tbody>
                {lastOps.map((t, i) => (
                  <tr key={t.id} className={`border-b border-slate-50 transition-colors hover:bg-slate-50/70 ${i % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-800 tracking-wider">{t.plate}</td>
                    <td className="px-2 py-2.5 text-slate-400 hidden sm:table-cell">{t.zoneName}</td>
                    <td className="px-2 py-2.5 text-slate-400">{formatDateTime(t.startTime)}</td>
                    <td className="px-2 py-2.5 text-right font-bold text-slate-700">{formatCurrency(t.amount)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <TicketStatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
