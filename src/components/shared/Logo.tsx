import { ParkingSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ className, size = 'md' }: LogoProps) {
  const sizes = {
    sm: { icon: 18, text: 'text-lg' },
    md: { icon: 22, text: 'text-xl' },
    lg: { icon: 28, text: 'text-2xl' },
  }
  const s = sizes[size]

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center justify-center rounded-lg bg-blue-600 p-1.5">
        <ParkingSquare size={s.icon} className="text-white" strokeWidth={2.5} />
      </div>
      <span className={cn('font-bold tracking-tight text-slate-900', s.text)}>
        ATOM <span className="text-blue-600">Parking</span>
      </span>
    </div>
  )
}
