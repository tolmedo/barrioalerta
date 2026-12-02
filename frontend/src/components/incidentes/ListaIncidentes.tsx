import { Link as RouterLink } from 'react-router-dom'
import { Alert, Card, CardActionArea, CardContent, Chip, Skeleton, Stack, Typography } from '@mui/material'
import type { Incidente } from '../../api/incidentesApi'
import { formatearFecha } from '../../utils/incidentes'
import { EstadoChip } from './EstadoChip'

interface Props {
  incidentes: Incidente[]
  cargando: boolean
  error: string
  /** Ruta de la sección; el detalle queda en `${rutaBase}/incidentes/:id`. */
  rutaBase: string
  vacio: string
}

export function ListaIncidentes({ incidentes, cargando, error, rutaBase, vacio }: Props) {
  if (cargando) {
    return (
      <Stack spacing={1}>
        {[1, 2, 3].map((n) => <Skeleton key={n} variant="rounded" height={88} />)}
      </Stack>
    )
  }
  if (error) return <Alert severity="error">{error}</Alert>
  if (incidentes.length === 0) return <Alert severity="info">{vacio}</Alert>

  return (
    <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {incidentes.map((incidente) => (
        <Card component="li" key={incidente.id} variant="outlined">
          <CardActionArea component={RouterLink} to={`${rutaBase}/incidentes/${incidente.id}`}>
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }} useFlexGap>
                <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600 }}>
                  #{incidente.id} · {incidente.tipo.nombre}
                </Typography>
                <EstadoChip estado={incidente.estado} />
                {incidente.nivelEscalamiento > 0 && <Chip size="small" color="error" label="SLA vencido" />}
              </Stack>
              <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {incidente.descripcion}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {incidente.ubicacion.direccion || 'Sin dirección'} · {formatearFecha(incidente.fechaReporte)}
                {incidente.cuadrillaAsignada && ` · Cuadrilla ${incidente.cuadrillaAsignada.nombre}`}
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Stack>
  )
}
