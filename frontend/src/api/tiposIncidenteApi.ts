import apiClient from './apiClient'

export interface TipoIncidente {
  id: number
  nombre: string
  slaHoras: number
}

export const getTiposIncidente = async (): Promise<TipoIncidente[]> => {
  const response = await apiClient.get<TipoIncidente[]>('/tipos-incidente')
  return response.data
}
