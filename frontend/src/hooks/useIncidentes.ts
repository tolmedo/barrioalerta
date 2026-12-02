import { getIncidente, getIncidentes, type FiltrosIncidentes } from '../api/incidentesApi'
import { useConsulta } from './useConsulta'

/** Sin `filtros` no pide nada: sirve para esperar un dato que todavía no llegó (la cuadrilla del usuario). */
export const useIncidentes = (filtros: FiltrosIncidentes | null) => {
  const { datos, cargando, error, recargar } = useConsulta(
    () => (filtros ? getIncidentes(filtros) : Promise.resolve([])),
    JSON.stringify(filtros),
    'No se pudieron cargar los incidentes.',
  )
  return { incidentes: datos ?? [], cargando: cargando || !filtros, error, recargar }
}

export const useIncidente = (id: number) => {
  const { datos, setDatos, cargando, error } = useConsulta(
    () => getIncidente(id),
    String(id),
    'No se pudo cargar el incidente.',
  )
  return { incidente: datos, setIncidente: setDatos, cargando, error }
}
