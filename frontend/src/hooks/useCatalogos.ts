import { getCuadrillas } from '../api/cuadrillasApi'
import { getTiposIncidente } from '../api/tiposIncidenteApi'
import { useConsulta } from './useConsulta'

export const useTiposIncidente = () => {
  const { datos, cargando, error } = useConsulta(getTiposIncidente, 'tipos', 'No se pudieron cargar los tipos de incidente.')
  return { tipos: datos ?? [], cargando, error }
}

export const useCuadrillas = () => {
  const { datos, cargando, error } = useConsulta(getCuadrillas, 'cuadrillas', 'No se pudieron cargar las cuadrillas.')
  return { cuadrillas: datos ?? [], cargando, error }
}
