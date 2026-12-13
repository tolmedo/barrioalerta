# Guion de la demo

Son 13 minutos y quedan 2 de margen para llegar a 15. Cada patrón se explica en el momento en que aparece en pantalla. La columna "Quién" la completa el grupo.

| Tiempo | Quién | Acción exacta | Qué se dice (concepto) | Respaldo si falla |
|---|---|---|---|---|
| 0:00–1:00 | | Slide del problema y los cuatro actores (vecino, operador, cuadrilla, admin) | Alcance del sistema | — |
| 1:00–3:00 | | Slides de capas, módulos y persistencia | Arquitectura en capas, aplicación multimódulo, modelo de dominio rico, una sola base PostgreSQL | — |
| 3:00–4:30 | | Login rápido **Vecina Ana** → **Reportar un problema** → **Luminaria**, marcar en el mapa, foto de `demo/fotos/` → queda *Reportado* | Reportar en 3 pasos; el incidente nace en *Reportado* | Seguir con #101 |
| 4:30–5:30 | | Login **Operadora Carla** → bandeja → abrir el reporte de Ana → **Validar** | **State**: solo se ofrecen las acciones que admite el estado | Mostrar #101, ya validado |
| 5:30–7:00 | | Abrir **#102** → Asignar cuadrilla → columnas Por cercanía (Norte) y Por menor carga (Luminarias) → elegir Luminarias → Confirmar | **Strategy**; Strategy no es State: el algoritmo lo elige el operador | Mostrar #103, ya asignado a Luminarias |
| 7:00–8:30 | | Login **Vecino Bruno** → campana: "fue asignado a la cuadrilla Luminarias" → Login **Admin** → bandeja "Notificaciones simuladas": el email a Bruno | **Observer**, **Facade**, **Adapter**, **Simple Factory** | — |
| 8:30–10:00 | | Login **Luminarias** → Mis tareas → #102 → **Iniciar trabajo** → **Resolver con foto** (`luminaria-ok.jpg`) → historial (quién, qué, cuándo) | **State** + auditoría | Mostrar #104, ya resuelto con foto |
| 10:00–11:30 | | Login **Admin** → panel de demo: reloj a las 10:00 → **Controlar SLA ahora** (escala #111) → **+48 h** (escala #110 y otros) → bandeja con los avisos | `Reloj` inyectado, reloj de demo, control de SLA | Mostrar #111 escalado |
| 11:30–12:30 | | Slide de tests: 153, de ellos 80 son la tabla de transiciones | Cada flecha del diagrama de estados es un test | — |
| 12:30–13:00 | | Cierre | — | — |
| 13:00–15:00 | Todos | Margen | — | — |

Si un paso falla no se reintenta: se sigue con el incidente de respaldo, que ya está en el estado siguiente.

## Antes de empezar

- Correr `npm run seed` en `backend` el mismo día: el reloj de demo arranca hoy a las 10:00 y el seed arma los incidentes a partir de esa hora.
- Levantar el backend en modo demo (`npm run demo`) y el frontend (`npm run dev`).
- Tener internet: el mapa la necesita.
- Tener `luminaria-ok.jpg` y la foto del reporte de Ana en `demo/fotos/`.

## Datos que tiene que garantizar el seed

- `#101`: Bache, Av. Medrano 950, *Validado*, 2 adhesiones.
- `#102`: Luminaria de Bruno, *Validado*. Es el que se asigna en la demo.
- `#103`: Luminaria, *Asignado* a Luminarias (respaldo de la asignación).
- `#104`: Luminaria, *Resuelto* con foto (respaldo de resolver).
- `#110`: Bache, *Validado* hoy a las 10:00 con SLA de 48 h.
- `#111`: Bache, ya vencido.
- Cuadrillas con cargas 4 / 1 / 2 (Norte, Luminarias, Sur), para que **las dos estrategias de asignación propongan cuadrillas distintas** para #102.
