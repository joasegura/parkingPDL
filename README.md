# ATOM Parking — Prototipo Visual

Sistema de estacionamiento medido inteligente para municipios.
Prototipo 100% frontend — sin backend, sin base de datos, sin pagos reales.

---

## Requisitos

- Node.js 18 o superior
- npm 9 o superior

## Instalación y ejecución

```bash
# Instalar dependencias (solo la primera vez)
npm install

# Levantar el servidor de desarrollo
npm run dev
```

Abrí [http://localhost:5173](http://localhost:5173) en el navegador.

```bash
# Build de producción
npm run build

# Preview del build
npm run preview
```

---

## Cómo usar el prototipo en una demo

### Cambiar de rol

En el **header** superior hay un selector con tres roles:

| Rol | Color | Descripción |
|---|---|---|
| Ciudadano | Verde | Vista mobile-first — estacionar, pagar, ver ticket activo |
| Inspector | Amarillo | Vista mobile-first — registrar cobros, verificar patentes |
| Administrador | Azul | Vista desktop — dashboard, KPIs, gráficos, CRUDs |

Hacé click en cualquier rol para cambiar de vista instantáneamente, sin login.

---

### Flujo Ciudadano (demo recomendada)

1. Seleccioná rol **Ciudadano**
2. Tocá **"Estacionar ahora"** o elegí un vehículo de "Mis vehículos"
3. Seleccioná zona y duración → revisá el costo total
4. Tocá **"Pagar y estacionar"** → pantalla mock de Mercado Pago
5. Confirmá el pago → spinner 2 segundos → ticket digital con QR
6. Tocá **"Ver ticket activo"** → countdown en tiempo real
7. Probá **"Extender 30 min"** o **"Finalizar ahora"**
8. Volvé al inicio → sección "Historial" para ver tickets pasados

### Flujo Inspector (demo recomendada)

1. Seleccioná rol **Inspector**
2. Elegí zona → tocá **"Iniciar turno"**
3. En la tab **Registrar**: ingresá una patente → elegí duración
4. Tocá **"Cobrar EFECTIVO"** → confirmación → ticket emitido
5. Tocá **"Generar QR Mercado Pago"** → QR mock para el ciudadano
6. En la tab **Verificar**: buscá una patente (ej: `AB123CD`) o el botón **"Escanear QR"**
7. En la tab **Historial**: revisá recaudación del turno por método de pago
8. Tocá **"Finalizar turno"** en el header

### Flujo Admin (demo recomendada)

1. Seleccioná rol **Administrador**
2. **Dashboard**: KPIs en tiempo real, gráfico de 7 días, torta de métodos de pago, últimas operaciones
3. **Zonas**: creá, editá o eliminá una zona (los cambios persisten con F5)
4. **Tarifas**: editá inline la tarifa de cualquier zona
5. **Usuarios**: agregá un inspector, editalo, eliminalo
6. **Reportes**: filtrá por fecha/zona/inspector → **"Exportar CSV"** descarga un archivo real
7. **Auditoría**: revisá el log de todas las acciones
8. **Validar Ticket**: buscá por patente (ej: `AB123CD`) o últimos chars del ID

---

## Datos de demo precargados

### Zonas
| Zona | Tarifa |
|---|---|
| Centro | $800/h |
| Microcentro | $600/h |
| Zona Comercial | $500/h |
| Zona Hospital | $400/h |

### Vehículos ciudadano demo (Ana García)
- `AB123CD` — VW Gol Blanco
- `XY456EF` — Renault Sandero Gris

### Inspectores
- Carlos Mendoza (INS-001) — Centro
- Laura Giménez (INS-002) — Microcentro
- Roberto Díaz (INS-003) — Zona Comercial

---

## Persistencia

El estado (tickets, zonas, turnos, etc.) se guarda en `localStorage`.
Para **resetear a los datos iniciales**, abrí DevTools → Application → Local Storage → eliminá las claves `atom-*`.

---

## Stack tecnológico

- React 19 + Vite 8 + TypeScript 6
- Tailwind CSS v4
- Zustand (estado global con persistencia)
- React Router v7
- Recharts (gráficos)
- Radix UI (componentes accesibles)
- Framer Motion (animaciones)
- qrcode.react (generación de QR)
- lucide-react (iconografía)

---

*ATOM Parking — Prototipo demostrativo. Ningún dato es real, ningún pago se procesa.*
