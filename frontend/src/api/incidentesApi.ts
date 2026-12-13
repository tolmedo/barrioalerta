import apiClient from './apiClient'
import type { NombreEstado } from '../styles/tema'
import type { TipoIncidente } from './tiposIncidenteApi'

export type Accion =
  | 'VALIDAR'
  | 'RECHAZAR'
  | 'MARCAR_DUPLICADO'
  | 'ASIGNAR'
  | 'INICIAR_TRABAJO'
  | 'RESOLVER'
  | 'REABRIR'
  | 'CERRAR'

export interface Ubicacion {
  latitud: number
  longitud: number
  direccion: string
  barrio: string
}

export interface CambioDeEstado {
  estadoAnterior: NombreEstado | null
  estadoNuevo: NombreEstado
  actor: string
  fecha: string
  motivo: string | null
}

export interface Evidencia {
  rutaFoto: string
  nota: string | null
  autor: string
  fecha: string
}

export interface Incidente {
  id: number
  tipo: TipoIncidente
  descripcion: string
  ubicacion: Ubicacion
  reportante: { id: number; nombre: string; username: string }
  estado: NombreEstado
  accionesPermitidas: Accion[]
  cuadrillaAsignada: { id: number; nombre: string } | null
  originalId: number | null
  fechaReporte: string
  vencimientoSla: string
  nivelEscalamiento: number
  cantidadAdhesiones: number
  historial: CambioDeEstado[]
  evidencias: Evidencia[]
}

export interface FiltrosIncidentes {
  estado?: NombreEstado
  reportanteId?: number
  cuadrillaId?: number
}

export interface DatosReporte {
  tipoIncidenteId: number
  descripcion: string
  latitud: number
  longitud: number
  direccion: string
  barrio: string
  rutaFoto?: string
}

export interface DatosCambioDeEstado {
  accion: Accion
  motivo?: string
  cuadrillaId?: number
  originalId?: number
  evidencia?: { rutaFoto: string; nota?: string }
}

export const getIncidentes = async (filtros: FiltrosIncidentes = {}): Promise<Incidente[]> => {
  const response = await apiClient.get<Incidente[]>('/incidentes', { params: filtros })
  return response.data
}

export const getIncidente = async (id: number): Promise<Incidente> => {
  const response = await apiClient.get<Incidente>(`/incidentes/${id}`)
  return response.data
}

export const reportarIncidente = async (datos: DatosReporte): Promise<Incidente> => {
  const response = await apiClient.post<Incidente>('/incidentes', datos)
  return response.data
}

export const cambiarEstado = async (id: number, datos: DatosCambioDeEstado): Promise<Incidente> => {
  const response = await apiClient.post<Incidente>(`/incidentes/${id}/cambios-de-estado`, datos)
  return response.data
}

export type NombreEstrategia = 'cercania' | 'menor-carga'

export interface PropuestaAsignacion {
  cuadrilla: { id: number; nombre: string }
  score: number
  justificacion: string
}

export const getPropuestasAsignacion = async (id: number, estrategia: NombreEstrategia): Promise<PropuestaAsignacion[]> => {
  const response = await apiClient.get<{ propuestas: PropuestaAsignacion[] }>(`/incidentes/${id}/propuestas-asignacion`, {
    params: { estrategia },
  })
  return response.data.propuestas
}
