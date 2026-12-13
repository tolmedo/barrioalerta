import { Alert, Card, CardContent, Chip, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import { getEnviosSimulados, type TipoCanal } from '../../api/notificacionesApi'
import { useConsulta } from '../../hooks/useConsulta'
import { formatearFecha } from '../../utils/incidentes'

const ETIQUETA_CANAL: Readonly<Record<TipoCanal, string>> = {
  IN_APP: 'In-app',
  EMAIL: 'Email',
  SMS: 'SMS',
  WHATSAPP: 'WhatsApp',
}

interface Props {
  /** Cambia cuando el panel de demo hace algo que puede generar envíos, para volver a pedirlos. */
  version: number
}

/** Lo que se "envió" por email, SMS y WhatsApp. Los canales son simulados: nada sale del servidor. */
export function EnviosSimulados({ version }: Props) {
  const { datos, cargando, error } = useConsulta(getEnviosSimulados, `envios-${version}`, 'No se pudieron cargar los envíos.')

  return (
    <Card component="section" aria-labelledby="titulo-envios">
      <CardContent>
        <Stack spacing={2}>
          <Typography id="titulo-envios" variant="h6" component="h2">
            Notificaciones simuladas
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {!cargando && datos?.length === 0 && <Typography color="text.secondary">Todavía no se envió nada.</Typography>}
          {!!datos?.length && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Canal</TableCell>
                  <TableCell>Para</TableCell>
                  <TableCell>Mensaje</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {datos.map((envio) => (
                  <TableRow key={envio.id}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatearFecha(envio.fecha)}</TableCell>
                    <TableCell>
                      <Chip size="small" label={ETIQUETA_CANAL[envio.canal]} />
                    </TableCell>
                    <TableCell>{envio.destinatario}</TableCell>
                    <TableCell>{envio.mensaje}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}
