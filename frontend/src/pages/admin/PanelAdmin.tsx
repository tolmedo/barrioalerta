import { Stack, Typography } from '@mui/material'
import { EnConstruccion } from '../../components/layout/EnConstruccion'
import { PanelDemo } from './PanelDemo'

export function PanelAdmin() {
  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        Admin
      </Typography>
      <PanelDemo />
      <EnConstruccion titulo="Próximamente" pantallas={['Notificaciones simuladas']} />
    </Stack>
  )
}
