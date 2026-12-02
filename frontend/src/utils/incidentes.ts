import type { Accion, Incidente } from '../api/incidentesApi'
import type { UsuarioSesion } from '../api/usuariosApi'
import type { NombreEstado } from '../styles/tema'

export const ETIQUETA_ESTADO: Readonly<Record<NombreEstado, string>> = {
  REPORTADO: 'Reportado',
  VALIDADO: 'Validado',
  ASIGNADO: 'Asignado',
  EN_CURSO: 'En curso',
  RESUELTO: 'Resuelto',
  CERRADO: 'Cerrado',
  RECHAZADO: 'Rechazado',
  DUPLICADO: 'Duplicado',
}

/** Orden de las pestañas de la bandeja: primero lo que espera al operador. */
export const ESTADOS: readonly NombreEstado[] = [
  'REPORTADO',
  'VALIDADO',
  'ASIGNADO',
  'EN_CURSO',
  'RESUELTO',
  'CERRADO',
  'RECHAZADO',
  'DUPLICADO',
]

export const ETIQUETA_ACCION: Readonly<Record<Accion, string>> = {
  VALIDAR: 'Validar',
  RECHAZAR: 'Rechazar',
  MARCAR_DUPLICADO: 'Marcar duplicado',
  ASIGNAR: 'Asignar cuadrilla',
  INICIAR_TRABAJO: 'Iniciar trabajo',
  RESOLVER: 'Resolver con foto',
  REABRIR: 'Reabrir',
  CERRAR: 'Confirmar solución',
}

/** El mismo permiso que pide el backend para cada acción; acá solo decide qué botones mostrar. */
const PERMISO_POR_ACCION: Readonly<Record<Accion, string>> = {
  VALIDAR: 'GESTIONAR_INCIDENTES',
  RECHAZAR: 'GESTIONAR_INCIDENTES',
  MARCAR_DUPLICADO: 'GESTIONAR_INCIDENTES',
  ASIGNAR: 'ASIGNAR_CUADRILLAS',
  INICIAR_TRABAJO: 'EJECUTAR_TRABAJOS',
  RESOLVER: 'EJECUTAR_TRABAJOS',
  REABRIR: 'REPORTAR_INCIDENTE',
  CERRAR: 'REPORTAR_INCIDENTE',
}

const ACCIONES_DEL_REPORTANTE: readonly Accion[] = ['REABRIR', 'CERRAR']

/** Acciones que el estado admite y que este usuario puede hacer. */
export const accionesDelUsuario = (incidente: Incidente, usuario: UsuarioSesion): Accion[] =>
  incidente.accionesPermitidas.filter(
    (accion) =>
      usuario.permisos.includes(PERMISO_POR_ACCION[accion]) &&
      (!ACCIONES_DEL_REPORTANTE.includes(accion) || incidente.reportante.id === usuario.vecino?.id),
  )

const formato = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' })

export const formatearFecha = (fecha: string) => formato.format(new Date(fecha))
