import apiClient from './apiClient'
import type { Ubicacion } from './incidentesApi'
import type { TipoIncidente } from './tiposIncidenteApi'

export interface Cuadrilla {
  id: number
  nombre: string
  base: Ubicacion
  especialidades: TipoIncidente[]
  miembros: string[]
}

export const getCuadrillas = async (): Promise<Cuadrilla[]> => {
  const response = await apiClient.get<Cuadrilla[]>('/cuadrillas')
  return response.data
}
