import type { Cuadrilla } from './Cuadrilla.js';
import { type ContextoAsignacion, type EstrategiaAsignacion, PropuestaAsignacion } from './EstrategiaAsignacion.js';
import type { Incidente } from './Incidente.js';

const MAXIMO_DE_PROPUESTAS = 3;

const describirCarga = (carga: number) =>
  carga === 0 ? 'Sin incidentes activos' : carga === 1 ? '1 incidente activo' : `${carga} incidentes activos`;

/** Propone primero la cuadrilla con menos incidentes activos (asignados o en curso). */
export class AsignacionPorMenorCarga implements EstrategiaAsignacion {
  readonly nombre = 'menor-carga';

  proponer(incidente: Incidente, cuadrillas: readonly Cuadrilla[], contexto: ContextoAsignacion): PropuestaAsignacion[] {
    return cuadrillas
      .filter((cuadrilla) => cuadrilla.puedeAtender(incidente.tipo))
      .map((cuadrilla) => {
        const carga = contexto.cargaDe(cuadrilla);
        return new PropuestaAsignacion(cuadrilla, 1 / (1 + carga), describirCarga(carga));
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, MAXIMO_DE_PROPUESTAS);
  }
}
