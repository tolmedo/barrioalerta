import apiClient from './apiClient'

export type TipoCanal = 'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP'

export interface Notificacion {
  id: number
  canal: TipoCanal
  destinatario: string
  mensaje: string
  incidenteId: number
  fecha: string
  leida: boolean
}

export interface Campana {
  noLeidas: number
  notificaciones: Notificacion[]
}

export const getMisNotificaciones = async (): Promise<Campana> => {
  const response = await apiClient.get<Campana>('/notificaciones')
  return response.data
}

export const marcarLeida = async (id: number): Promise<Notificacion> => {
  const response = await apiClient.patch<Notificacion>(`/notificaciones/${id}`, { leida: true })
  return response.data
}

export const marcarTodasLeidas = async (): Promise<Campana> => {
  const response = await apiClient.patch<Campana>('/notificaciones', { leida: true })
  return response.data
}

export const getEnviosSimulados = async (): Promise<Notificacion[]> => {
  const response = await apiClient.get<Notificacion[]>('/notificaciones/simuladas')
  return response.data
}
