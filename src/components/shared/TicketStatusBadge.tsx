import { Badge } from '@/components/ui/badge'
import type { TicketStatus } from '@/types'

const CONFIG: Record<TicketStatus, { label: string; variant: 'success' | 'destructive' | 'secondary' | 'warning' }> = {
  active: { label: 'Activo', variant: 'success' },
  expired: { label: 'Vencido', variant: 'destructive' },
  paid: { label: 'Pagado', variant: 'secondary' },
  cancelled: { label: 'Cancelado', variant: 'warning' },
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { label, variant } = CONFIG[status]
  return <Badge variant={variant}>{label}</Badge>
}
