import { Box, Stack, Typography } from '@mui/material'
import type { CambioDeEstado } from '../../api/incidentesApi'
import { coloresDeEstado } from '../../styles/tema'
import { ETIQUETA_ESTADO, formatearFecha } from '../../utils/incidentes'

/** Línea de tiempo: quién, qué, cuándo y por qué. */
export function Historial({ historial }: { historial: CambioDeEstado[] }) {
  return (
    <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {historial.map((cambio, indice) => (
        <Stack component="li" key={indice} direction="row" spacing={2}>
          <Stack sx={{ alignItems: 'center' }}>
            <Box aria-hidden sx={{ width: 12, height: 12, mt: 0.75, borderRadius: '50%', bgcolor: coloresDeEstado[cambio.estadoNuevo] }} />
            {indice < historial.length - 1 && <Box aria-hidden sx={{ width: 2, flexGrow: 1, bgcolor: 'divider' }} />}
          </Stack>
          <Box sx={{ pb: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>{ETIQUETA_ESTADO[cambio.estadoNuevo]}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatearFecha(cambio.fecha)} · {cambio.actor}
            </Typography>
            {cambio.motivo && <Typography variant="body2">“{cambio.motivo}”</Typography>}
          </Box>
        </Stack>
      ))}
    </Box>
  )
}
