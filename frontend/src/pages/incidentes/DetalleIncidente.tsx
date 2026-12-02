import { useState } from 'react'
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Skeleton,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import type { Incidente } from '../../api/incidentesApi'
import { Foto } from '../../components/fotos/Foto'
import { AccionesIncidente } from '../../components/incidentes/AccionesIncidente'
import { EstadoChip } from '../../components/incidentes/EstadoChip'
import { Historial } from '../../components/incidentes/Historial'
import { MapaUbicacion } from '../../components/mapa/MapaUbicacion'
import { useIncidente } from '../../hooks/useIncidentes'
import { formatearFecha } from '../../utils/incidentes'

interface Props {
  /** Sección desde la que se entra: a dónde vuelve el botón "Volver". */
  rutaBase: string
}

export function DetalleIncidente({ rutaBase }: Props) {
  const { id } = useParams()
  const location = useLocation()
  const { incidente, setIncidente, cargando, error } = useIncidente(Number(id))
  const [mensaje, setMensaje] = useState<string>((location.state as { mensaje?: string } | null)?.mensaje ?? '')

  const alCambiar = (actualizado: Incidente, texto: string) => {
    setIncidente(actualizado)
    setMensaje(texto)
  }

  return (
    <Stack spacing={2}>
      <Box>
        <Button component={RouterLink} to={rutaBase} startIcon={<ArrowBackIcon />} color="inherit">
          Volver
        </Button>
      </Box>

      {cargando && !incidente && <Skeleton variant="rounded" height={320} />}
      {error && <Alert severity="error">{error}</Alert>}

      {incidente && (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card component="section" aria-labelledby="titulo-detalle">
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <Typography id="titulo-detalle" variant="h5" component="h1">
                      #{incidente.id} · {incidente.tipo.nombre}
                    </Typography>
                    <EstadoChip estado={incidente.estado} />
                    {incidente.nivelEscalamiento > 0 && <Chip size="small" color="error" label="SLA vencido" />}
                  </Stack>

                  <Typography>{incidente.descripcion}</Typography>

                  <Box
                    component="dl"
                    sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 0.5, '& dt': { color: 'text.secondary' }, '& dd': { m: 0 } }}
                  >
                    <dt>Lugar</dt>
                    <dd>{[incidente.ubicacion.direccion, incidente.ubicacion.barrio].filter(Boolean).join(', ') || 'Sin dirección'}</dd>
                    <dt>Reportó</dt>
                    <dd>{incidente.reportante.nombre} · {formatearFecha(incidente.fechaReporte)}</dd>
                    <dt>Vence el plazo</dt>
                    <dd>{formatearFecha(incidente.vencimientoSla)} ({incidente.tipo.slaHoras} h)</dd>
                    <dt>Cuadrilla</dt>
                    <dd>{incidente.cuadrillaAsignada?.nombre ?? 'Sin asignar'}</dd>
                    <dt>Adhesiones</dt>
                    <dd>{incidente.cantidadAdhesiones}</dd>
                    {incidente.originalId && (
                      <>
                        <dt>Duplicado de</dt>
                        <dd>
                          <RouterLink to={`${rutaBase}/incidentes/${incidente.originalId}`}>#{incidente.originalId}</RouterLink>
                        </dd>
                      </>
                    )}
                  </Box>

                  <AccionesIncidente incidente={incidente} onCambio={alCambiar} />

                  <MapaUbicacion
                    posicion={[incidente.ubicacion.latitud, incidente.ubicacion.longitud]}
                    etiqueta={`Ubicación del incidente #${incidente.id}`}
                    altura={240}
                  />

                  {incidente.evidencias.length > 0 && (
                    <Stack spacing={1}>
                      <Typography component="h2" variant="h6">
                        Fotos
                      </Typography>
                      {incidente.evidencias.map((evidencia) => (
                        <Box key={evidencia.rutaFoto}>
                          <Foto rutaFoto={evidencia.rutaFoto} descripcion={`Foto de ${evidencia.autor} del incidente #${incidente.id}`} />
                          <Typography variant="caption" color="text.secondary">
                            {evidencia.autor} · {formatearFecha(evidencia.fecha)}
                            {evidencia.nota && ` · ${evidencia.nota}`}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Card component="section" aria-labelledby="titulo-historial">
              <CardContent>
                <Typography id="titulo-historial" component="h2" variant="h6" gutterBottom>
                  Historial
                </Typography>
                <Historial historial={incidente.historial} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Snackbar
        open={mensaje !== ''}
        autoHideDuration={5000}
        onClose={() => setMensaje('')}
        message={mensaje}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Stack>
  )
}
