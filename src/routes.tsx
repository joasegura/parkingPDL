import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/useAuthStore'
import { useUsersStore } from '@/store/useUsersStore'
import { Header } from '@/components/shared/Header'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { PageTransition } from '@/components/shared/PageTransition'
import { CitizenLayout } from '@/components/citizen/CitizenLayout'
import { InspectorLayout } from '@/components/inspector/InspectorLayout'
import { AdminLayout } from '@/components/admin/AdminLayout'

// ── Lazy page imports ──────────────────────────────────────────────────────────
const CitizenHome    = lazy(() => import('@/pages/citizen/CitizenHome'))
const ParkingFlow    = lazy(() => import('@/pages/citizen/ParkingFlow'))
const PaymentScreen  = lazy(() => import('@/pages/citizen/PaymentScreen'))
const ActiveTicket   = lazy(() => import('@/pages/citizen/ActiveTicket'))
const HistoryPage    = lazy(() => import('@/pages/citizen/HistoryPage'))

const InspectorHome  = lazy(() => import('@/pages/inspector/InspectorHome'))
const RegisterOp     = lazy(() => import('@/pages/inspector/RegisterOp'))
const VerifyPlate    = lazy(() => import('@/pages/inspector/VerifyPlate'))
const ShiftHistory   = lazy(() => import('@/pages/inspector/ShiftHistory'))

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))
const ZonesPage      = lazy(() => import('@/pages/admin/ZonesPage'))
const RatesPage      = lazy(() => import('@/pages/admin/RatesPage'))
const UsersPage      = lazy(() => import('@/pages/admin/UsersPage'))
const ReportsPage    = lazy(() => import('@/pages/admin/ReportsPage'))
const AuditPage      = lazy(() => import('@/pages/admin/AuditPage'))
const ValidatePage   = lazy(() => import('@/pages/admin/ValidatePage'))

// ── Guards ────────────────────────────────────────────────────────────────────

function ShiftGuard({ children }: { children: React.ReactNode }) {
  const { activeShift } = useUsersStore()
  if (!activeShift) return <Navigate to="/inspector" replace />
  return <>{children}</>
}

// ── Suspense wrapper ──────────────────────────────────────────────────────────

function Page({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PageTransition>{children}</PageTransition>
    </Suspense>
  )
}

// ── Routes ────────────────────────────────────────────────────────────────────

export function AppRoutes() {
  const { role } = useAuthStore()
  const location = useLocation()

  const defaultPath =
    role === 'admin' ? '/admin' :
    role === 'inspector' ? '/inspector' :
    '/citizen'

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Navigate to={defaultPath} replace />} />

            {/* ── Citizen — bottom nav screens ── */}
            <Route path="/citizen" element={<CitizenLayout />}>
              <Route index          element={<Page><CitizenHome /></Page>} />
              <Route path="history" element={<Page><HistoryPage /></Page>} />
            </Route>

            {/* ── Citizen — full-screen flows (no bottom nav) ── */}
            <Route path="/citizen/park"       element={<Page><ParkingFlow /></Page>} />
            <Route path="/citizen/payment"    element={<Page><PaymentScreen /></Page>} />
            <Route path="/citizen/ticket/:id" element={<Page><ActiveTicket /></Page>} />

            {/* ── Inspector — no shift ── */}
            <Route path="/inspector" element={<Page><InspectorHome /></Page>} />

            {/* ── Inspector — shift active ── */}
            <Route
              path="/inspector"
              element={<ShiftGuard><InspectorLayout /></ShiftGuard>}
            >
              <Route path="register" element={<Page><RegisterOp /></Page>} />
              <Route path="verify"   element={<Page><VerifyPlate /></Page>} />
              <Route path="history"  element={<Page><ShiftHistory /></Page>} />
            </Route>

            {/* ── Admin ── */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index          element={<Page><AdminDashboard /></Page>} />
              <Route path="zones"   element={<Page><ZonesPage /></Page>} />
              <Route path="rates"   element={<Page><RatesPage /></Page>} />
              <Route path="users"   element={<Page><UsersPage /></Page>} />
              <Route path="reports" element={<Page><ReportsPage /></Page>} />
              <Route path="audit"   element={<Page><AuditPage /></Page>} />
              <Route path="validate"element={<Page><ValidatePage /></Page>} />
            </Route>

            <Route path="*" element={<Navigate to={defaultPath} replace />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  )
}
