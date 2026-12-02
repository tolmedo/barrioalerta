import { Box, Chip } from '@mui/material'
import { coloresDeEstado, type NombreEstado } from '../../styles/tema'
import { ETIQUETA_ESTADO } from '../../utils/incidentes'

/** El color va en el punto; el nombre del estado siempre se lee como texto. */
export function EstadoChip({ estado }: { estado: NombreEstado }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      label={ETIQUETA_ESTADO[estado]}
      icon={<Box component="span" aria-hidden sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: coloresDeEstado[estado], ml: 1 }} />}
      sx={{ borderColor: coloresDeEstado[estado], fontWeight: 500 }}
    />
  )
}
