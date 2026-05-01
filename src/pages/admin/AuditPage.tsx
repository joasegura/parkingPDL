import { motion } from 'framer-motion'
import {
  LogIn, LogOut, TicketCheck, DollarSign,
  MapPin, Users, PlayCircle, StopCircle, AlertCircle,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useTicketsStore } from '@/store/useTicketsStore'
import { formatDateTime } from '@/lib/format'
import type { AuditAction } from '@/types'

const ACTION_CONFIG: Record<AuditAction, { icon: typeof LogIn; color: string; bg: string; label: string }> = {
  login:            { icon: LogIn,      color: 'text-blue-600',   bg: 'bg-blue-100',   label: 'Login'           },
  logout:           { icon: LogOut,     color: 'text-slate-600',  bg: 'bg-slate-100',  label: 'Logout'          },
  ticket_created:   { icon: TicketCheck,color: 'text-green-600',  bg: 'bg-green-100',  label: 'Ticket creado'   },
  ticket_paid:      { icon: DollarSign, color: 'text-green-700',  bg: 'bg-green-100',  label: 'Ticket pagado'   },
  ticket_cancelled: { icon: AlertCircle,color: 'text-amber-600',  bg: 'bg-amber-100',  label: 'Ticket cancelado'},
  zone_created:     { icon: MapPin,     color: 'text-blue-600',   bg: 'bg-blue-100',   label: 'Zona creada'     },
  zone_updated:     { icon: MapPin,     color: 'text-violet-600', bg: 'bg-violet-100', label: 'Zona editada'    },
  zone_deleted:     { icon: MapPin,     color: 'text-red-600',    bg: 'bg-red-100',    label: 'Zona eliminada'  },
  user_created:     { icon: Users,      color: 'text-blue-600',   bg: 'bg-blue-100',   label: 'Usuario creado'  },
  user_updated:     { icon: Users,      color: 'text-violet-600', bg: 'bg-violet-100', label: 'Usuario editado' },
  user_deleted:     { icon: Users,      color: 'text-red-600',    bg: 'bg-red-100',    label: 'Usuario eliminado'},
  shift_started:    { icon: PlayCircle, color: 'text-amber-600',  bg: 'bg-amber-100',  label: 'Turno iniciado'  },
  shift_ended:      { icon: StopCircle, color: 'text-slate-600',  bg: 'bg-slate-100',  label: 'Turno finalizado'},
}

export default function AuditPage() {
  const { auditLogs } = useTicketsStore()
  const sorted = [...auditLogs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  return (
    <div className="p-6 space-y-5 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Auditoría</h1>
        <p className="text-sm text-slate-500">{sorted.length} eventos registrados</p>
      </div>

      <div className="space-y-2">
        {sorted.map((log, i) => {
          const cfg = ACTION_CONFIG[log.action] ?? ACTION_CONFIG.login
          const Icon = cfg.icon
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.5) }}
            >
              <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="py-3 px-4 flex items-start gap-3">
                  <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
                    <Icon size={15} className={cfg.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs shrink-0">{cfg.label}</Badge>
                      <span className="text-xs text-slate-500 font-medium">{log.actor}</span>
                    </div>
                    <p className="text-sm text-slate-700 mt-0.5">{log.description}</p>
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-2">
                        {Object.entries(log.metadata).map(([k, v]) => (
                          <span key={k} className="text-xs text-slate-400 font-mono">
                            {k}: {String(v)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-slate-400 whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </span>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
