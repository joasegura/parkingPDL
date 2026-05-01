import { Logo } from './Logo'
import { RoleSwitcher } from './RoleSwitcher'
import { useAuthStore } from '@/store/useAuthStore'

const ROLE_CONFIG: Record<string, { label: string; dot: string; pill: string }> = {
  citizen:   { label: 'Ciudadano',     dot: 'bg-emerald-400', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200'  },
  inspector: { label: 'Inspector',     dot: 'bg-amber-400',   pill: 'bg-amber-50 text-amber-700 border-amber-200'        },
  admin:     { label: 'Administrador', dot: 'bg-blue-400',    pill: 'bg-blue-50 text-blue-700 border-blue-200'           },
}

export function Header() {
  const { role } = useAuthStore()
  const cfg = ROLE_CONFIG[role]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 gap-3">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.pill}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
        </div>
        <RoleSwitcher />
      </div>
    </header>
  )
}
