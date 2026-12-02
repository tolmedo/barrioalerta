import { Link as RouterLink } from 'react-router-dom'
import { Button, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { ListaIncidentes } from '../../components/incidentes/ListaIncidentes'
import { useAuth } from '../../context/AuthContext'
import { useIncidentes } from '../../hooks/useIncidentes'

export function MisReportes() {
  const { usuario } = useAuth()
  const { incidentes, cargando, error } = useIncidentes(usuario?.vecino ? { reportanteId: usuario.vecino.id } : null)

  return (
    <Stack spacing={2} component="section" aria-labelledby="titulo-mis-reportes">
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }} useFlexGap>
        <Typography id="titulo-mis-reportes" variant="h5" component="h1">
          Mis reportes
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/vecino/reportar">
          Reportar un problema
        </Button>
      </Stack>
      <ListaIncidentes
        incidentes={[...incidentes].reverse()}
        cargando={cargando}
        error={error}
        rutaBase="/vecino"
        vacio="Todavía no reportaste ningún problema."
      />
    </Stack>
  )
}
