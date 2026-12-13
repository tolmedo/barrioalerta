# Diagrama de clases — Módulo Notificaciones

**Estado:** implementado (`backend/src/models/Notificacion.ts` y `backend/src/services/`). Este módulo depende de Incidentes, porque escucha sus eventos. Incidentes **no** lo conoce.

```mermaid
classDiagram
direction LR

class PublicadorDeEventos {
  <<Observer · sujeto>>
  +suscribir(suscriptor)
  +publicar(eventos: EventoDominio[])
}
class notificarInteresados {
  <<Observer · suscriptor>>
  +notificarInteresados(evento: EventoDominio)
}
class ServicioNotificaciones {
  <<Facade · notificacionService>>
  +notificar(vecino, incidente, mensaje, ahora)
}
class Notificacion {
  -id: number
  -destinatario: Usuario
  -canal: TipoCanal
  -mensaje: string
  -incidenteId: number
  -fecha: Date
  -leida: boolean
  +marcarLeida()
  +esPara(usuario: Usuario) boolean
}
class CanalNotificacion {
  <<interface>>
  +tipo: TipoCanal
  +enviar(notificacion: Notificacion)
}
class CanalInApp
class CanalEmail {
  <<Adapter>>
}
class CanalSms {
  <<Adapter>>
}
class CanalWhatsApp {
  <<Adapter>>
}
class ServidorDeCorreoSimulado {
  +enviarCorreo(para, asunto, cuerpo)
}
class GatewaySmsSimulado {
  +enviarSms(destino, texto)
}
class ApiWhatsAppSimulada {
  +enviarMensaje(destinatario, plantilla, parametros)
}
class FabricaDeCanales {
  <<Simple Factory>>
  +crearCanal(tipo: TipoCanal) CanalNotificacion
}
class RepositorioNotificaciones {
  <<PostgreSQL (ORM)>>
  +save(notificacion: Notificacion)
  +getInAppDe(usuario: Usuario) Notificacion[]
  +getSimuladas() Notificacion[]
}

PublicadorDeEventos o-- notificarInteresados : suscriptores
notificarInteresados --> ServicioNotificaciones
ServicioNotificaciones --> FabricaDeCanales
ServicioNotificaciones --> RepositorioNotificaciones
ServicioNotificaciones ..> Notificacion : crea
FabricaDeCanales ..> CanalNotificacion : crea
CanalNotificacion <|.. CanalInApp
CanalNotificacion <|.. CanalEmail
CanalNotificacion <|.. CanalSms
CanalNotificacion <|.. CanalWhatsApp
CanalEmail --> ServidorDeCorreoSimulado
CanalSms --> GatewaySmsSimulado
CanalWhatsApp --> ApiWhatsAppSimulada
```

## Decisiones

- **Observer → suscripción a eventos**. El incidente acumula eventos y el servicio los publica recién después de guardarlo. `notificarInteresados` se suscribe en `app.ts`. Si un suscriptor o un canal falla, se registra el error y la operación del usuario no se revierte.
- **A quién se avisa**: en cada cambio de estado, a quien reportó y a quienes se sumaron, salvo a quien hizo el cambio. Cuando el reclamo se escala, a quien lo reportó.
- **Facade**: `notificar` es el único punto de entrada. Quien lo llama no sabe de canales.
- **Adapter**: cada canal traduce una `Notificacion` a la interfaz de su proveedor simulado, que es distinta en cada uno. Para pasar a un proveedor real alcanza con otro adapter.
- **Simple Factory**: `crearCanal` es el único lugar que sabe qué clase atiende cada canal.
- **Persistencia en PostgreSQL**: una fila por canal en la tabla `notificacion` ([der.md](der.md)). Las in-app son las de la campana; las de email, SMS y WhatsApp forman la bandeja de envíos simulados del admin.
- In-app siempre se envía; además se usa el canal preferido del vecino si es distinto.
