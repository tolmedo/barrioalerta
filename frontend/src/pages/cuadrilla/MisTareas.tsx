import { Alert, Stack, Typography } from '@mui/material'
import { ListaIncidentes } from '../../components/incidentes/ListaIncidentes'
import { useAuth } from '../../context/AuthContext'
import { useCuadrillas } from '../../hooks/useCatalogos'
import { useIncidentes } from '../../hooks/useIncidentes'
import type { NombreEstado } from '../../styles/tema'

const PENDIENTES: readonly NombreEstado[] = ['ASIGNADO', 'EN_CURSO']

/** Los incidentes asignados a la cuadrilla del usuario: primero lo pendiente y después lo ya resuelto. */
export function MisTareas() {
  const { usuario } = useAuth()
  const { cuadrillas, cargando: cargandoCuadrillas, error: errorCuadrillas } = useCuadrillas()
  const cuadrilla = cuadrillas.find((c) => usuario && c.miembros.includes(usuario.username))
  const { incidentes, cargando, error } = useIncidentes(cuadrilla ? { cuadrillaId: cuadrilla.id } : null)

  if (!cargandoCuadrillas && !errorCuadrillas && !cuadrilla) {
    return <Alert severity="warning">Tu usuario no forma parte de ninguna cuadrilla.</Alert>
  }

  const pendientes = incidentes.filter((incidente) => PENDIENTES.includes(incidente.estado))
  const terminadas = incidentes.filter((incidente) => !PENDIENTES.includes(incidente.estado))

  return (
    <Stack spacing={3} component="section" aria-labelledby="titulo-tareas">
      <Typography id="titulo-tareas" variant="h5" component="h1">
        Mis tareas{cuadrilla && ` · Cuadrilla ${cuadrilla.nombre}`}
      </Typography>
      <Stack spacing={1}>
        <Typography variant="h6" component="h2">
          Pendientes
        </Typography>
        <ListaIncidentes
          incidentes={pendientes}
          cargando={cargando}
          error={errorCuadrillas || error}
          rutaBase="/cuadrilla"
          vacio="No hay tareas pendientes."
        />
      </Stack>
      {terminadas.length > 0 && (
        <Stack spacing={1}>
          <Typography variant="h6" component="h2">
            Resueltas
          </Typography>
          <ListaIncidentes incidentes={terminadas} cargando={false} error="" rutaBase="/cuadrilla" vacio="" />
        </Stack>
      )}
    </Stack>
  )
}
