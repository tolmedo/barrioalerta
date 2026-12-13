import { useState } from 'react'
import { Stack, Typography } from '@mui/material'
import { EnviosSimulados } from './EnviosSimulados'
import { PanelDemo } from './PanelDemo'

export function PanelAdmin() {
  // Al escalar se avisa a los vecinos: la bandeja se vuelve a pedir después de cada acción del panel.
  const [version, setVersion] = useState(0)

  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        Admin
      </Typography>
      <PanelDemo onAccion={() => setVersion((v) => v + 1)} />
      <EnviosSimulados version={version} />
    </Stack>
  )
}
