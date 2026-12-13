import type { TipoCanal } from './Permiso.js';
import type { Usuario } from './Usuario.js';

/**
 * Un aviso enviado a una persona por un canal. Se guarda una por canal: la in-app es la que ve la
 * campana; las de email, SMS y WhatsApp quedan en la bandeja de envíos simulados.
 */
export class Notificacion {
  private _leida: boolean;

  constructor(
    readonly destinatario: Usuario,
    readonly canal: TipoCanal,
    readonly mensaje: string,
    readonly incidenteId: number,
    readonly fecha: Date,
    leida = false,
    readonly id?: number,
  ) {
    if (!mensaje.trim()) {
      throw new Error('Una notificación necesita un mensaje');
    }
    this._leida = leida;
  }

  get leida(): boolean {
    return this._leida;
  }

  marcarLeida(): void {
    this._leida = true;
  }

  esPara(usuario: Usuario): boolean {
    return this.destinatario.esIgualA(usuario);
  }
}
