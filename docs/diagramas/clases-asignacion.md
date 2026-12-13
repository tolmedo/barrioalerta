# Diagrama de clases — Módulo Asignación

**Estado:**
- **Implementado** (en `backend/src/models` y `backend/src/services/asignacionService.ts`): todas las clases del diagrama.

```mermaid
classDiagram
direction LR

class EstrategiaAsignacion {
  <<interface>>
  +proponer(incidente, cuadrillas, contexto) PropuestaAsignacion[]
  +nombre: string
}
class AsignacionPorCercania {
  +proponer(incidente, cuadrillas, contexto) PropuestaAsignacion[]
}
class AsignacionPorMenorCarga {
  +proponer(incidente, cuadrillas, contexto) PropuestaAsignacion[]
}
class PropuestaAsignacion {
  cuadrilla: Cuadrilla
  score: number
  justificacion: string
}
class ContextoAsignacion {
  -incidentesActivosPorCuadrilla: Map~string, number~
  +cargaDe(cuadrilla: Cuadrilla) number
}
class RegistroDeEstrategias {
  <<Simple Factory>>
  +obtener(nombre: string) EstrategiaAsignacion
  +disponibles() string[]
}
class AsignacionService {
  <<servicio de aplicación>>
  +getPropuestas(incidenteId, nombreEstrategia, username)
}
class Incidente {
  <<módulo incidentes>>
}
class Cuadrilla {
  <<módulo incidentes>>
}

EstrategiaAsignacion <|.. AsignacionPorCercania
EstrategiaAsignacion <|.. AsignacionPorMenorCarga
EstrategiaAsignacion ..> PropuestaAsignacion : crea
EstrategiaAsignacion ..> ContextoAsignacion
EstrategiaAsignacion ..> Incidente
PropuestaAsignacion --> Cuadrilla
RegistroDeEstrategias o-- "2..*" EstrategiaAsignacion
AsignacionService --> RegistroDeEstrategias
```

## Reglas de las implementaciones

- **Solo** se proponen cuadrillas con `cuadrilla.puedeAtender(incidente.tipo)`.
- Se devuelven como máximo 3 propuestas, ordenadas por `score` descendente, con `score` en [0, 1] y una `justificacion` legible (por ejemplo, "A 420 m de la base").
- `AsignacionPorCercania`: `score = 1 − min(distancia / 5000 m, 1)` usando `Ubicacion.distanciaMetrosA`.
- `AsignacionPorMenorCarga`: `score = 1 / (1 + carga)` con `contexto.cargaDe(cuadrilla)`.
- Las estrategias se crean en `asignacionService.ts` y `RegistroDeEstrategias` las indexa por `nombre`. Agregar una nueva no modifica clases existentes.
- **State ≠ Strategy:** el incidente no elige su estrategia. La elige el operador en la UI.
