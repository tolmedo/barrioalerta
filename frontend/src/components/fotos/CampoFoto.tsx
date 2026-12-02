import { useEffect, useState } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'

interface Props {
  archivo: File | null
  onCambiar: (archivo: File | null) => void
  etiqueta: string
}

/** Elige una foto (en el celular abre la cámara) y la previsualiza. La subida la hace quien la usa. */
export function CampoFoto({ archivo, onCambiar, etiqueta }: Props) {
  const [vistaPrevia, setVistaPrevia] = useState('')

  useEffect(() => {
    if (!archivo) return setVistaPrevia('')
    const url = URL.createObjectURL(archivo)
    setVistaPrevia(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
        <Button component="label" variant="outlined" startIcon={<PhotoCameraIcon />}>
          {archivo ? 'Cambiar foto' : etiqueta}
          <input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => onCambiar(e.target.files?.[0] ?? null)}
          />
        </Button>
        {archivo && (
          <Button color="inherit" onClick={() => onCambiar(null)}>
            Quitar
          </Button>
        )}
      </Stack>
      {archivo && (
        <Typography variant="caption" color="text.secondary">
          {archivo.name}
        </Typography>
      )}
      {vistaPrevia && (
        <Box component="img" src={vistaPrevia} alt="Vista previa de la foto elegida" sx={{ maxWidth: '100%', maxHeight: 220, borderRadius: 2, alignSelf: 'flex-start' }} />
      )}
    </Stack>
  )
}
