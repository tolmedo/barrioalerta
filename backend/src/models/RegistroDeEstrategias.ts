import type { EstrategiaAsignacion } from './EstrategiaAsignacion.js';

/**
 * Simple Factory: devuelve la estrategia por su nombre. Las estrategias se registran al crearlo,
 * así que agregar una nueva no modifica esta clase ni las otras estrategias.
 */
export class RegistroDeEstrategias {
  private readonly estrategias: ReadonlyMap<string, EstrategiaAsignacion>;

  constructor(estrategias: readonly EstrategiaAsignacion[]) {
    this.estrategias = new Map(estrategias.map((estrategia) => [estrategia.nombre, estrategia]));
  }

  /** `undefined` si no hay ninguna con ese nombre. */
  obtener(nombre: string): EstrategiaAsignacion | undefined {
    return this.estrategias.get(nombre);
  }

  disponibles(): string[] {
    return [...this.estrategias.keys()];
  }
}
