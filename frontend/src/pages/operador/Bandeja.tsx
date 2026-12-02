import { useSearchParams } from 'react-router-dom'
import { Box, Stack, Tab, Tabs, Typography } from '@mui/material'
import { ListaIncidentes } from '../../components/incidentes/ListaIncidentes'
import { useIncidentes } from '../../hooks/useIncidentes'
import type { NombreEstado } from '../../styles/tema'
import { ESTADOS, ETIQUETA_ESTADO } from '../../utils/incidentes'

const FILTROS = {}

/** Una pestaña por estado, con la cantidad de cada uno. El estado elegido queda en la URL (?estado=). */
export function Bandeja() {
  const [parametros, setParametros] = useSearchParams()
  const { incidentes, cargando, error } = useIncidentes(FILTROS)

  const estadoElegido = (ESTADOS.find((estado) => estado === parametros.get('estado')) ?? 'REPORTADO') as NombreEstado
  const cantidad = (estado: NombreEstado) => incidentes.filter((incidente) => incidente.estado === estado).length

  return (
    <Stack spacing={2} component="section" aria-labelledby="titulo-bandeja">
      <Typography id="titulo-bandeja" variant="h5" component="h1">
        Bandeja de incidentes
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={estadoElegido}
          onChange={(_e, estado: NombreEstado) => setParametros({ estado }, { replace: true })}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Estados"
        >
          {ESTADOS.map((estado) => (
            <Tab key={estado} value={estado} label={cargando ? ETIQUETA_ESTADO[estado] : `${ETIQUETA_ESTADO[estado]} (${cantidad(estado)})`} />
          ))}
        </Tabs>
      </Box>
      <ListaIncidentes
        incidentes={incidentes.filter((incidente) => incidente.estado === estadoElegido)}
        cargando={cargando}
        error={error}
        rutaBase="/operador"
        vacio={`No hay incidentes en estado ${ETIQUETA_ESTADO[estadoElegido]}.`}
      />
    </Stack>
  )
}
