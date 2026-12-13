/**
 * Proveedores externos simulados. Cada uno tiene su propia interfaz, como la tendría el servicio
 * real (un servidor de correo, un gateway de SMS, la API de WhatsApp). No envían nada: lo dejan
 * en la consola del servidor. Lo enviado se ve en la bandeja de envíos simulados del admin.
 */
export class ServidorDeCorreoSimulado {
  enviarCorreo(correo: { para: string; asunto: string; cuerpo: string }): void {
    console.log(`[email simulado] Para: ${correo.para} · ${correo.asunto} · ${correo.cuerpo}`);
  }
}

export class GatewaySmsSimulado {
  enviarSms(destino: string, texto: string): void {
    console.log(`[SMS simulado] A: ${destino} · ${texto}`);
  }
}

export class ApiWhatsAppSimulada {
  enviarMensaje(mensaje: { destinatario: string; plantilla: string; parametros: string[] }): void {
    console.log(`[WhatsApp simulado] A: ${mensaje.destinatario} · ${mensaje.plantilla}: ${mensaje.parametros.join(' ')}`);
  }
}
