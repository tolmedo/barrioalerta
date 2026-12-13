import { TipoCanal } from '../../models/Permiso.js';
import { CanalEmail, CanalInApp, type CanalNotificacion, CanalSms, CanalWhatsApp } from './CanalNotificacion.js';

/** Simple Factory: el único lugar que sabe qué clase atiende cada tipo de canal. */
export const crearCanal = (tipo: TipoCanal): CanalNotificacion => {
  switch (tipo) {
    case TipoCanal.IN_APP:
      return new CanalInApp();
    case TipoCanal.EMAIL:
      return new CanalEmail();
    case TipoCanal.SMS:
      return new CanalSms();
    case TipoCanal.WHATSAPP:
      return new CanalWhatsApp();
  }
};
