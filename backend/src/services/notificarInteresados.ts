import type { EstadoIncidenteCambiado, EventoDominio } from '../models/EventosIncidente.js';
import type { Incidente } from '../models/Incidente.js';
import type { Vecino } from '../models/Vecino.js';
import { notificar } from './notificacionService.js';

/** Quien reportó y quienes se sumaron, sin repetir. */
const interesados = (incidente: Incidente): Vecino[] => {
  const vecinos = [incidente.reportante, ...incidente.adhesiones.map((adhesion) => adhesion.vecino)];
  return vecinos.filter((vecino, i) => vecinos.findIndex((otro) => otro.usuario.esIgualA(vecino.usuario)) === i);
};

const describir = (incidente: Incidente) => `El reclamo #${incidente.id} (${incidente.tipo.nombre})`;

/** El texto de cada cambio de estado; `null` si ese cambio no se avisa. */
const mensajeDeCambio = (evento: EstadoIncidenteCambiado): string | null => {
  const { incidente, estadoAnterior, estadoNuevo } = evento;
  const reclamo = describir(incidente);
  const motivo = incidente.historial.at(-1)?.motivo;

  switch (estadoNuevo) {
    case 'VALIDADO':
      return estadoAnterior === 'RESUELTO'
        ? `${reclamo} se reabrió: ${motivo}.`
        : `${reclamo} fue validado por el municipio.`;
    case 'RECHAZADO':
      return `${reclamo} fue rechazado: ${motivo}.`;
    case 'DUPLICADO':
      return `${reclamo} se unificó con el reclamo #${incidente.original?.id}, que ya estaba cargado.`;
    case 'ASIGNADO':
      return `${reclamo} fue asignado a la cuadrilla ${incidente.cuadrillaAsignada?.nombre}.`;
    case 'EN_CURSO':
      return `La cuadrilla ${incidente.cuadrillaAsignada?.nombre} empezó a trabajar en el reclamo #${incidente.id} (${incidente.tipo.nombre}).`;
    case 'RESUELTO':
      return `${reclamo} fue resuelto. Confirmalo o reabrilo dentro de los 7 días.`;
    case 'CERRADO':
      return `${reclamo} quedó cerrado. ¡Gracias por avisar!`;
    default:
      return null;
  }
};

/**
 * Suscriptor de los eventos del incidente: avisa a los vecinos interesados en cada cambio de
 * estado (salvo a quien hizo el cambio) y a quien reportó cuando el reclamo se escala.
 */
export const notificarInteresados = async (evento: EventoDominio) => {
  if (evento.tipo === 'EstadoIncidenteCambiado') {
    const mensaje = mensajeDeCambio(evento);
    if (!mensaje) return;
    for (const vecino of interesados(evento.incidente).filter((vecino) => !vecino.usuario.esIgualA(evento.actor))) {
      await notificar(vecino, evento.incidente, mensaje, evento.ocurridoEn);
    }
  }
  if (evento.tipo === 'IncidenteEscalado') {
    const mensaje = `${describir(evento.incidente)} superó su plazo de atención y se priorizó.`;
    await notificar(evento.incidente.reportante, evento.incidente, mensaje, evento.ocurridoEn);
  }
};
