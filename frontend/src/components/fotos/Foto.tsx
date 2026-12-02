import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import { urlDeFoto } from '../../api/fotosApi'

/** Muestra una foto guardada; si el archivo no está (por ejemplo, el seed sin fotos), lo avisa. */
export function Foto({ rutaFoto, descripcion }: { rutaFoto: string; descripcion: string }) {
  const [falta, setFalta] = useState(false)

  if (falta) {
    return (
      <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 2, color: 'text.secondary' }}>
        <Typography variant="body2">Foto no disponible ({rutaFoto})</Typography>
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={urlDeFoto(rutaFoto)}
      alt={descripcion}
      onError={() => setFalta(true)}
      sx={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 2, display: 'block' }}
    />
  )
}
