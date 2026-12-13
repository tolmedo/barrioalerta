import apiClient from './apiClient'

export interface Reloj {
  ahora: string
  modoDemo: boolean
}

export interface ResultadoControlSla extends Reloj {
  escalados: { id: number; nivel: number }[]
}

export const getReloj = async (): Promise<Reloj> => {
  const response = await apiClient.get<Reloj>('/demo/reloj')
  return response.data
}

export const avanzarReloj = async (horas: number): Promise<ResultadoControlSla> => {
  const response = await apiClient.post<ResultadoControlSla>('/demo/reloj/avances', { horas })
  return response.data
}

export const controlarSla = async (): Promise<ResultadoControlSla> => {
  const response = await apiClient.post<ResultadoControlSla>('/demo/controles-sla')
  return response.data
}
