import type { Notificacion } from '../../models/Notificacion.js';
import { TipoCanal } from '../../models/Permiso.js';
import { ApiWhatsAppSimulada, GatewaySmsSimulado, ServidorDeCorreoSimulado } from './proveedoresSimulados.js';

/**
 * Interfaz común de los canales. Cada canal es un Adapter: traduce una Notificacion a la
 * interfaz de su proveedor. Pasar a un proveedor real es escribir otro adapter, sin tocar al resto.
 */
export interface CanalNotificacion {
  readonly tipo: TipoCanal;
  enviar(notificacion: Notificacion): void;
}

/** La notificación in-app no pasa por un proveedor: guardarla ya es entregarla a la campana. */
export class CanalInApp implements CanalNotificacion {
  readonly tipo = TipoCanal.IN_APP;

  enviar(_notificacion: Notificacion): void {}
}

export class CanalEmail implements CanalNotificacion {
  readonly tipo = TipoCanal.EMAIL;

  constructor(private readonly servidor = new ServidorDeCorreoSimulado()) {}

  enviar(notificacion: Notificacion): void {
    this.servidor.enviarCorreo({
      para: `${notificacion.destinatario.username}@barrioalerta.demo`,
      asunto: `Novedades de tu reclamo #${notificacion.incidenteId}`,
      cuerpo: notificacion.mensaje,
    });
  }
}

export class CanalSms implements CanalNotificacion {
  readonly tipo = TipoCanal.SMS;

  constructor(private readonly gateway = new GatewaySmsSimulado()) {}

  enviar(notificacion: Notificacion): void {
    this.gateway.enviarSms(notificacion.destinatario.username, notificacion.mensaje);
  }
}

export class CanalWhatsApp implements CanalNotificacion {
  readonly tipo = TipoCanal.WHATSAPP;

  constructor(private readonly api = new ApiWhatsAppSimulada()) {}

  enviar(notificacion: Notificacion): void {
    this.api.enviarMensaje({
      destinatario: notificacion.destinatario.username,
      plantilla: 'novedad_reclamo',
      parametros: [String(notificacion.incidenteId), notificacion.mensaje],
    });
  }
}
