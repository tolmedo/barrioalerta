import { Not } from 'typeorm';
import { AppDataSource } from '../db/connection.js';
import { type NotificacionFila, NotificacionSchema } from '../db/schemas/NotificacionSchema.js';
import { Notificacion } from '../models/Notificacion.js';
import { TipoCanal } from '../models/Permiso.js';
import type { Usuario } from '../models/Usuario.js';
import { exigirId } from '../utils/persistenciaUtils.js';
import { aUsuario, RELACIONES_USUARIO } from './usuarioRepository.js';

const repo = () => AppDataSource.getRepository(NotificacionSchema);

const RELACIONES = { destinatario: RELACIONES_USUARIO } as const;
const MAS_NUEVAS_PRIMERO = { fecha: 'DESC', id: 'DESC' } as const;

const aNotificacion = (fila: NotificacionFila) =>
  new Notificacion(aUsuario(fila.destinatario), fila.canal as TipoCanal, fila.mensaje, fila.incidenteId, fila.fecha, fila.leida, fila.id);

export const save = async (notificacion: Notificacion) => {
  const { id } = await repo().save({
    id: notificacion.id,
    canal: notificacion.canal,
    mensaje: notificacion.mensaje,
    incidenteId: notificacion.incidenteId,
    fecha: notificacion.fecha,
    leida: notificacion.leida,
    destinatario: { id: exigirId(notificacion.destinatario, `El usuario ${notificacion.destinatario.username}`) },
  });
  return (await getById(id))!;
};

export const getById = async (id: number) => {
  const fila = await repo().findOne({ where: { id }, relations: RELACIONES });
  return fila ? aNotificacion(fila) : null;
};

/** Las in-app de un usuario, que son las que muestra la campana. */
export const getInAppDe = async (usuario: Usuario, cantidad: number) =>
  (
    await repo().find({
      where: { destinatario: { id: exigirId(usuario, 'El usuario') }, canal: TipoCanal.IN_APP },
      relations: RELACIONES,
      order: MAS_NUEVAS_PRIMERO,
      take: cantidad,
    })
  ).map(aNotificacion);

export const contarNoLeidasDe = (usuario: Usuario) =>
  repo().countBy({ destinatario: { id: exigirId(usuario, 'El usuario') }, canal: TipoCanal.IN_APP, leida: false });

export const marcarTodasLeidas = async (usuario: Usuario) => {
  await repo().update({ destinatario: { id: exigirId(usuario, 'El usuario') }, leida: false }, { leida: true });
};

/** Lo enviado por email, SMS y WhatsApp simulados. */
export const getSimuladas = async (cantidad: number) =>
  (await repo().find({ where: { canal: Not(TipoCanal.IN_APP) }, relations: RELACIONES, order: MAS_NUEVAS_PRIMERO, take: cantidad })).map(
    aNotificacion,
  );
