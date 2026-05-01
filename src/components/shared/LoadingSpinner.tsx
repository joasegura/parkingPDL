import { motion } from 'framer-motion'
import { ParkingSquare } from 'lucide-react'

export function LoadingSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700"
        >
          <ParkingSquare size={24} className="text-white" />
        </motion.div>
        <p className="text-sm text-slate-400 font-medium">Cargando...</p>
      </div>
    </div>
  )
}
