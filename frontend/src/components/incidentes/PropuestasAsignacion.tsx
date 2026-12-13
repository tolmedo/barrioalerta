import { Alert, Box, Card, CardActionArea, CardContent, Chip, Skeleton, Stack, Typography } from '@mui/material'
import { getPropuestasAsignacion, type Incidente, type NombreEstrategia } from '../../api/incidentesApi'
import { useConsulta } from '../../hooks/useConsulta'

const ESTRATEGIAS: readonly { nombre: NombreEstrategia; titulo: string }[] = [
  { nombre: 'cercania', titulo: 'Por cercanía' },
  { nombre: 'menor-carga', titulo: 'Por menor carga' },
]

interface Props {
  incidente: Incidente
  valor: string
  onCambiar: (valor: string) => void
}

/** Las propuestas de las dos estrategias lado a lado. Elegir una propuesta elige su cuadrilla. */
export function PropuestasAsignacion({ incidente, valor, onCambiar }: Props) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
      {ESTRATEGIAS.map((estrategia) => (
        <ColumnaEstrategia key={estrategia.nombre} {...estrategia} incidente={incidente} valor={valor} onCambiar={onCambiar} />
      ))}
    </Box>
  )
}

function ColumnaEstrategia({ nombre, titulo, incidente, valor, onCambiar }: Props & { nombre: NombreEstrategia; titulo: string }) {
  const { datos, cargando, error } = useConsulta(
    () => getPropuestasAsignacion(incidente.id, nombre),
    `${incidente.id}-${nombre}`,
    'No se pudieron calcular las propuestas.',
  )

  return (
    <Stack spacing={1} component="section" aria-label={titulo}>
      <Typography variant="subtitle2">{titulo}</Typography>
      {cargando && <Skeleton variant="rounded" height={72} />}
      {error && <Alert severity="error">{error}</Alert>}
      {datos?.length === 0 && <Typography color="text.secondary">Ninguna cuadrilla atiende este tipo.</Typography>}
      {datos?.map((propuesta, posicion) => {
        const id = String(propuesta.cuadrilla.id)
        const actual = propuesta.cuadrilla.id === incidente.cuadrillaAsignada?.id
        return (
          <Card key={id} variant="outlined" sx={{ borderColor: valor === id ? 'primary.main' : undefined, borderWidth: valor === id ? 2 : 1 }}>
            <CardActionArea onClick={() => onCambiar(id)} disabled={actual} aria-pressed={valor === id}>
              <CardContent sx={{ py: 1.5 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography sx={{ fontWeight: 600, flexGrow: 1 }}>{propuesta.cuadrilla.nombre}</Typography>
                  {posicion === 0 && <Chip label="Mejor" size="small" color="primary" />}
                  {actual && <Chip label="Asignada" size="small" />}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {propuesta.justificacion} · puntaje {propuesta.score.toFixed(2)}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        )
      })}
    </Stack>
  )
}
