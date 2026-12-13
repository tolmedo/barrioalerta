import { useState } from 'react'
import { Alert, Button, Card, CardContent, Chip, List, ListItem, ListItemText, Stack, Typography } from '@mui/material'
import { avanzarReloj, controlarSla, getReloj, type ResultadoControlSla } from '../../api/demoApi'
import { useConsulta } from '../../hooks/useConsulta'
import { usePeticion } from '../../hooks/usePeticion'
import { formatearFecha } from '../../utils/incidentes'

const HORAS_POR_AVANCE = 48

/** Reloj de demo: muestra la hora del sistema, la adelanta y controla los SLA con la hora nueva. */
interface Props {
  onAccion: () => void
}

export function PanelDemo({ onAccion }: Props) {
  const { datos: reloj, setDatos: setReloj, error: errorReloj } = useConsulta(getReloj, 'reloj', 'No se pudo leer el reloj.')
  const { cargando, error, ejecutar } = usePeticion()
  const [resultado, setResultado] = useState<ResultadoControlSla | null>(null)

  const correr = async (llamada: () => Promise<ResultadoControlSla>) => {
    const respuesta = await ejecutar(llamada, 'No se pudo controlar el SLA.')
    if (respuesta) {
      setResultado(respuesta)
      setReloj({ ahora: respuesta.ahora, modoDemo: respuesta.modoDemo })
      onAccion()
    }
  }

  return (
    <Card component="section" aria-labelledby="titulo-demo">
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography id="titulo-demo" variant="h6" component="h2" sx={{ flexGrow: 1 }}>
              Panel de demo
            </Typography>
            {reloj && <Chip size="small" label={reloj.modoDemo ? 'Reloj de demo' : 'Reloj del sistema'} color={reloj.modoDemo ? 'primary' : 'default'} />}
          </Stack>

          {errorReloj && <Alert severity="error">{errorReloj}</Alert>}
          {reloj && (
            <div>
              <Typography color="text.secondary">Hora del sistema</Typography>
              <Typography variant="h4" component="p" aria-live="polite">
                {formatearFecha(reloj.ahora)}
              </Typography>
            </div>
          )}
          {reloj && !reloj.modoDemo && (
            <Alert severity="info">El servidor no está en modo demo: el reloj no se puede adelantar.</Alert>
          )}

          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Button variant="contained" disabled={cargando || !reloj?.modoDemo} onClick={() => correr(() => avanzarReloj(HORAS_POR_AVANCE))}>
              +{HORAS_POR_AVANCE} h
            </Button>
            <Button variant="outlined" disabled={cargando} onClick={() => correr(controlarSla)}>
              Controlar SLA ahora
            </Button>
          </Stack>

          <div aria-live="assertive">{error && <Alert severity="error">{error}</Alert>}</div>
          {resultado && (
            <div aria-live="polite">
              {resultado.escalados.length === 0 ? (
                <Alert severity="success">Ningún incidente con el SLA vencido.</Alert>
              ) : (
                <Alert severity="warning">
                  {resultado.escalados.length === 1 ? 'Se escaló 1 incidente:' : `Se escalaron ${resultado.escalados.length} incidentes:`}
                  <List dense disablePadding>
                    {resultado.escalados.map((escalado) => (
                      <ListItem key={escalado.id} disableGutters>
                        <ListItemText primary={`#${escalado.id} · nivel ${escalado.nivel}`} />
                      </ListItem>
                    ))}
                  </List>
                </Alert>
              )}
            </div>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}
