import * as cuadrillaRepo from '../repositories/cuadrillaRepository.js';
import * as incidenteRepo from '../repositories/incidenteRepository.js';
import * as usuarioRepo from '../repositories/usuarioRepository.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/AppError.js';
import { AsignacionPorCercania } from '../models/AsignacionPorCercania.js';
import { AsignacionPorMenorCarga } from '../models/AsignacionPorMenorCarga.js';
import { ContextoAsignacion } from '../models/EstrategiaAsignacion.js';
import type { NombreEstado } from '../models/EstadoIncidente.js';
import { Permiso } from '../models/Permiso.js';
import { RegistroDeEstrategias } from '../models/RegistroDeEstrategias.js';
import { validarId } from '../utils/validacionesUtils.js';

/** Para sumar un criterio nuevo alcanza con agregar su clase a esta lista. */
const registro = new RegistroDeEstrategias([new AsignacionPorCercania(), new AsignacionPorMenorCarga()]);

/** Los incidentes que ocupan a una cuadrilla: ya asignados y todavía sin resolver. */
const ESTADOS_ACTIVOS: readonly NombreEstado[] = ['ASIGNADO', 'EN_CURSO'];

/** Propuestas de una estrategia para un incidente. Las pide el operador antes de asignar. */
export const getPropuestas = async (id: unknown, nombreEstrategia: unknown, username: string) => {
  const estrategia = typeof nombreEstrategia === 'string' ? registro.obtener(nombreEstrategia) : undefined;
  if (!estrategia) {
    throw new BadRequestError(`La estrategia debe ser una de: ${registro.disponibles().join(', ')}`);
  }

  const usuario = await usuarioRepo.getByUsername(username);
  if (!usuario?.tenesPermiso(Permiso.ASIGNAR_CUADRILLAS)) {
    throw new ForbiddenError('Tu rol no puede asignar cuadrillas');
  }

  const incidente = await incidenteRepo.getById(validarId(id, 'El id'));
  if (!incidente) throw new NotFoundError('Incidente no encontrado');

  const contexto = new ContextoAsignacion(await incidenteRepo.contarPorCuadrilla(ESTADOS_ACTIVOS));
  const propuestas = estrategia.proponer(incidente, await cuadrillaRepo.getAll(), contexto);

  return {
    estrategia: estrategia.nombre,
    propuestas: propuestas.map((propuesta) => ({
      cuadrilla: { id: propuesta.cuadrilla.id, nombre: propuesta.cuadrilla.nombre },
      score: Math.round(propuesta.score * 100) / 100,
      justificacion: propuesta.justificacion,
    })),
  };
};
