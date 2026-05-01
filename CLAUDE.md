# ATOM Parking — CLAUDE.md

## Qué es este proyecto
Prototipo visual navegable de un sistema de estacionamiento medido inteligente
para municipios. Sin backend, sin base de datos. Todo corre en el navegador
con datos mock en memoria/localStorage.

## Stack
- React 19 + Vite + TypeScript (strict)
- TailwindCSS v4 (via @tailwindcss/vite)
- Componentes UI: shadcn-style, Radix UI primitives, escritos a mano en src/components/ui/
- Estado global: Zustand con persist middleware → localStorage
- Router: react-router-dom v7
- Gráficos: recharts
- Iconos: lucide-react
- QR: qrcode.react
- Animaciones: framer-motion (solo donde aporta valor visual)

## Comandos clave
```bash
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # build de producción en /dist
npm run preview  # preview del build
```

## Estructura de carpetas
```
src/
├── components/
│   ├── ui/          # Primitivos (Button, Card, Input, Dialog, Select, Badge…)
│   ├── shared/      # Header, Logo, RoleSwitcher, EmptyState, TicketStatusBadge
│   ├── citizen/     # Componentes específicos del ciudadano
│   ├── inspector/   # Componentes específicos del inspector
│   └── admin/       # Componentes específicos del administrador
├── pages/
│   ├── citizen/     # CitizenHome, ParkingFlow, PaymentScreen, ActiveTicket, History
│   ├── inspector/   # InspectorHome, RegisterOp, VerifyPlate, ShiftHistory
│   └── admin/       # Dashboard, Zones, Rates, Users, Reports, Audit, ValidateTicket
├── store/           # useAuthStore, useTicketsStore, useZonesStore, useUsersStore
├── mocks/           # seedData.ts — datos iniciales
├── lib/             # pricing.ts, format.ts, qr.ts, utils.ts (cn helper)
├── types/           # index.ts — todas las interfaces/tipos
└── routes.tsx       # AppRoutes: redirecciona según rol activo
```

## Roles y navegación
El selector de rol (RoleSwitcher en el header) cambia el rol activo en
`useAuthStore`. Las rutas principales son `/citizen`, `/inspector`, `/admin`.

## Convenciones
- Alias `@/` → `src/`
- Exports con nombre en components, default export en pages
- Tipos en `src/types/index.ts`
- Usar `cn()` de `src/lib/utils.ts` para combinar clases Tailwind
- Sin comentarios obvios; solo comentar lógica no trivial
- TypeScript estricto: sin `any`
- Moneda: AR$ formateada con `formatCurrency()` de `src/lib/format.ts`
