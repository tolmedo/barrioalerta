import * as usuarioRepo from '../repositories/usuarioRepository.js';
import { BadRequestError, ConflictError, ForbiddenError } from '../errors/AppError.js';
import { Permiso } from '../models/Permiso.js';
import { obtenerReloj } from '../utils/reloj.js';
import { RelojDeDemo } from '../utils/relojDeDemo.js';
import { controlarSla } from './slaService.js';

const MAXIMO_DE_HORAS = 24 * 30;

const exigirPermisoDeDemo = async (username: string) => {
  const usuario = await usuarioRepo.getByUsername(username);
  if (!usuario?.tenesPermiso(Permiso.OPERAR_DEMO)) {
    throw new ForbiddenError('Tu rol no puede operar la demo');
  }
};

/** Hora que usa el sistema y si es el reloj de demo (que solo avanza a pedido). */
export const getReloj = () => {
  const reloj = obtenerReloj();
  return { ahora: reloj.ahora().toISOString(), modoDemo: reloj instanceof RelojDeDemo };
};

/** Adelanta el reloj de demo y, con la hora nueva, controla los SLA. */
export const avanzarReloj = async (horas: unknown, username: string) => {
  await exigirPermisoDeDemo(username);

  const reloj = obtenerReloj();
  if (!(reloj instanceof RelojDeDemo)) {
    throw new ConflictError('El reloj solo se puede adelantar con el servidor en modo demo');
  }
  if (typeof horas !== 'number' || !Number.isInteger(horas) || horas < 1 || horas > MAXIMO_DE_HORAS) {
    throw new BadRequestError(`horas debe ser un número entero entre 1 y ${MAXIMO_DE_HORAS}`);
  }

  reloj.avanzarHoras(horas);
  return { ...getReloj(), escalados: await controlarSla(reloj.ahora()) };
};

/** Controla los SLA a la hora actual, sin adelantar el reloj. */
export const controlarSlaAhora = async (username: string) => {
  await exigirPermisoDeDemo(username);
  return { ...getReloj(), escalados: await controlarSla(obtenerReloj().ahora()) };
};
