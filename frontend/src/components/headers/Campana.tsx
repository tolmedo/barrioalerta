import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Badge, Button, Divider, IconButton, ListItemText, Menu, MenuItem, Typography } from '@mui/material'
import NotificationsIcon from '@mui/icons-material/Notifications'
import { getMisNotificaciones, marcarLeida, marcarTodasLeidas, type Campana as DatosCampana, type Notificacion } from '../../api/notificacionesApi'
import { formatearFecha } from '../../utils/incidentes'

/** Notificaciones in-app del vecino. Se vuelven a pedir al cambiar de pantalla. */
export function Campana() {
  const [datos, setDatos] = useState<DatosCampana>({ noLeidas: 0, notificaciones: [] })
  const [ancla, setAncla] = useState<HTMLElement | null>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    getMisNotificaciones().then(setDatos).catch(() => {})
  }, [pathname])

  const abrir = async (notificacion: Notificacion) => {
    setAncla(null)
    if (!notificacion.leida) {
      await marcarLeida(notificacion.id).catch(() => {})
      setDatos((actual) => ({
        noLeidas: Math.max(actual.noLeidas - 1, 0),
        notificaciones: actual.notificaciones.map((n) => (n.id === notificacion.id ? { ...n, leida: true } : n)),
      }))
    }
    navigate(`/vecino/incidentes/${notificacion.incidenteId}`)
  }

  const leerTodas = async () => {
    const actualizada = await marcarTodasLeidas().catch(() => null)
    if (actualizada) setDatos(actualizada)
  }

  const etiqueta = datos.noLeidas === 1 ? '1 notificación sin leer' : `${datos.noLeidas} notificaciones sin leer`

  return (
    <>
      <IconButton color="inherit" aria-label={`Notificaciones: ${etiqueta}`} onClick={(e) => setAncla(e.currentTarget)}>
        <Badge badgeContent={datos.noLeidas} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu anchorEl={ancla} open={!!ancla} onClose={() => setAncla(null)} slotProps={{ paper: { sx: { width: 360, maxWidth: '90vw' } } }}>
        <Typography variant="subtitle2" sx={{ px: 2, py: 1 }}>
          Notificaciones
        </Typography>
        <Divider />
        {datos.notificaciones.length === 0 && (
          <Typography color="text.secondary" sx={{ px: 2, py: 1.5 }}>
            No tenés notificaciones.
          </Typography>
        )}
        {datos.notificaciones.map((notificacion) => (
          <MenuItem key={notificacion.id} onClick={() => abrir(notificacion)} sx={{ whiteSpace: 'normal', alignItems: 'flex-start' }}>
            <ListItemText
              primary={notificacion.mensaje}
              secondary={formatearFecha(notificacion.fecha)}
              slotProps={{ primary: { sx: { fontWeight: notificacion.leida ? 400 : 700 } } }}
            />
          </MenuItem>
        ))}
        {datos.noLeidas > 0 && [
          <Divider key="divisor" />,
          <Button key="todas" onClick={leerTodas} sx={{ mx: 1 }}>
            Marcar todas como leídas
          </Button>,
        ]}
      </Menu>
    </>
  )
}
