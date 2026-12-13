import * as notificacionRepo from '../repositories/notificacionRepository.js';
import * as usuarioRepo from '../repositories/usuarioRepository.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/AppError.js';
import type { Incidente } from '../models/Incidente.js';
import { Notificacion } from '../models/Notificacion.js';
import { Permiso, TipoCanal } from '../models/Permiso.js';
import type { Vecino } from '../models/Vecino.js';
import { validarId } from '../utils/validacionesUtils.js';
import { crearCanal } from './canales/fabricaDeCanales.js';

const CANTIDAD_EN_LA_CAMPANA = 20;
const CANTIDAD_EN_LA_BANDEJA = 100;

// ─── Facade ──────────────────────────────────────────────────────────────────

/**
 * Único punto de entrada para avisarle algo a un vecino. Quien lo llama no sabe de canales: la
 * in-app se envía siempre y, además, el canal preferido del vecino si es otro. Si un canal falla,
 * los demás se envían igual.
 */
export const notificar = async (vecino: Vecino, incidente: Incidente, mensaje: string, ahora: Date) => {
  const tipos = new Set([TipoCanal.IN_APP, vecino.canalPreferido]);
  for (const tipo of tipos) {
    try {
      const notificacion = new Notificacion(vecino.usuario, tipo, mensaje, incidente.id!, ahora);
      crearCanal(tipo).enviar(notificacion);
      await notificacionRepo.save(notificacion);
    } catch (error) {
      console.error(`No se pudo notificar a ${vecino.usuario.username} por ${tipo}:`, error);
    }
  }
};

// ─── Consultas de la API ─────────────────────────────────────────────────────

const _buscarUsuario = async (username: string) => {
  const usuario = await usuarioRepo.getByUsername(username);
  if (!usuario) throw new NotFoundError(`No existe el usuario ${username}`);
  return usuario;
};

const formatear = (notificacion: Notificacion) => ({
  id: notificacion.id,
  canal: notificacion.canal,
  destinatario: notificacion.destinatario.username,
  mensaje: notificacion.mensaje,
  incidenteId: notificacion.incidenteId,
  fecha: notificacion.fecha.toISOString(),
  leida: notificacion.leida,
});

/** Lo que muestra la campana: las últimas in-app del usuario y cuántas no leyó. */
export const getMias = async (username: string) => {
  const usuario = await _buscarUsuario(username);
  const [notificaciones, noLeidas] = await Promise.all([
    notificacionRepo.getInAppDe(usuario, CANTIDAD_EN_LA_CAMPANA),
    notificacionRepo.contarNoLeidasDe(usuario),
  ]);
  return { noLeidas, notificaciones: notificaciones.map(formatear) };
};

const _exigirLeidaTrue = (datos: { leida?: unknown }) => {
  if (datos.leida !== true) throw new BadRequestError('Solo se puede marcar como leída: { "leida": true }');
};

export const marcarLeida = async (id: unknown, datos: { leida?: unknown }, username: string) => {
  _exigirLeidaTrue(datos);
  const usuario = await _buscarUsuario(username);
  const notificacion = await notificacionRepo.getById(validarId(id, 'El id'));
  // Las de otra persona se informan como inexistentes, para no revelar que existen.
  if (!notificacion?.esPara(usuario)) throw new NotFoundError('Notificación no encontrada');
  notificacion.marcarLeida();
  return formatear(await notificacionRepo.save(notificacion));
};

export const marcarTodasLeidas = async (datos: { leida?: unknown }, username: string) => {
  _exigirLeidaTrue(datos);
  await notificacionRepo.marcarTodasLeidas(await _buscarUsuario(username));
  return getMias(username);
};

/** Bandeja del admin con lo enviado por email, SMS y WhatsApp simulados. */
export const getSimuladas = async (username: string) => {
  const usuario = await _buscarUsuario(username);
  if (!usuario.tenesPermiso(Permiso.ADMINISTRAR_CONFIGURACION)) {
    throw new ForbiddenError('Tu rol no puede ver los envíos simulados');
  }
  return (await notificacionRepo.getSimuladas(CANTIDAD_EN_LA_BANDEJA)).map(formatear);
};
