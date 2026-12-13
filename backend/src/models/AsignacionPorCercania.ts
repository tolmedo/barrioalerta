import type { Cuadrilla } from './Cuadrilla.js';
import { type ContextoAsignacion, type EstrategiaAsignacion, PropuestaAsignacion } from './EstrategiaAsignacion.js';
import type { Incidente } from './Incidente.js';

/** A partir de esta distancia el puntaje es 0. */
const DISTANCIA_MAXIMA_METROS = 5000;
const MAXIMO_DE_PROPUESTAS = 3;

const formatearDistancia = (metros: number) =>
  metros < 1000 ? `${Math.round(metros)} m` : `${(metros / 1000).toFixed(1).replace('.', ',')} km`;

/** Propone primero la cuadrilla cuya base está más cerca del incidente. */
export class AsignacionPorCercania implements EstrategiaAsignacion {
  readonly nombre = 'cercania';

  proponer(incidente: Incidente, cuadrillas: readonly Cuadrilla[], _contexto: ContextoAsignacion): PropuestaAsignacion[] {
    return cuadrillas
      .filter((cuadrilla) => cuadrilla.puedeAtender(incidente.tipo))
      .map((cuadrilla) => {
        const distancia = cuadrilla.base.distanciaMetrosA(incidente.ubicacion);
        const score = 1 - Math.min(distancia / DISTANCIA_MAXIMA_METROS, 1);
        return new PropuestaAsignacion(cuadrilla, score, `A ${formatearDistancia(distancia)} de la base`);
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, MAXIMO_DE_PROPUESTAS);
  }
}
