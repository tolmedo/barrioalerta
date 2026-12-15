import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { reportarIncidente } from '../../api/incidentesApi'
import { subirFoto } from '../../api/fotosApi'
import { CampoFoto } from '../../components/fotos/CampoFoto'
import { MapaUbicacion, type Punto } from '../../components/mapa/MapaUbicacion'
import { useAuth } from '../../context/AuthContext'
import { useTiposIncidente } from '../../hooks/useCatalogos'
import { usePeticion } from '../../hooks/usePeticion'
import { BARRIOS } from '../../utils/barrios'

const PASOS = ['Qué pasa', 'Dónde', 'Foto y envío']

const barrioInicial = (barrio?: string): string | null =>
  BARRIOS.find((b) => b === barrio) ?? null

/** Reportar en 3 pasos. Cada paso pide lo mínimo y el último muestra un resumen antes de enviar. */
export function Reportar() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const { tipos, error: errorTipos } = useTiposIncidente()
  const { cargando, error, setError, ejecutar } = usePeticion()

  const [paso, setPaso] = useState(0)
  const [tipoId, setTipoId] = useState<number | null>(null)
  const [descripcion, setDescripcion] = useState('')
  const [punto, setPunto] = useState<Punto | null>(null)
  const [direccion, setDireccion] = useState('')
  const [barrio, setBarrio] = useState<string | null>(barrioInicial(usuario?.vecino?.barrio))
  const [foto, setFoto] = useState<File | null>(null)

  const tipo = tipos.find((t) => t.id === tipoId)
  const pasoCompleto = [!!tipoId && descripcion.trim().length > 0, !!punto && !!barrio, true][paso]

  const enviar = async () => {
    if (!tipoId || !punto || !barrio) return
    const reportado = await ejecutar(async () => {
      const rutaFoto = foto ? await subirFoto(foto) : undefined
      return reportarIncidente({
        tipoIncidenteId: tipoId,
        descripcion: descripcion.trim(),
        latitud: punto[0],
        longitud: punto[1],
        direccion: direccion.trim(),
        barrio,
        rutaFoto,
      })
    }, 'No se pudo enviar el reporte.')
    if (reportado) {
      navigate(`/vecino/incidentes/${reportado.id}`, {
        replace: true,
        state: { mensaje: `Reporte #${reportado.id} enviado. Te avisamos cuando cambie de estado.` },
      })
    }
  }

  const avanzar = () => {
    setError('')
    if (paso < PASOS.length - 1) setPaso(paso + 1)
    else enviar()
  }

  return (
    <Card component="section" aria-labelledby="titulo-reportar">
      <CardContent>
        <Typography id="titulo-reportar" variant="h5" component="h1" gutterBottom>
          Reportar un problema
        </Typography>

        <Stepper activeStep={paso} alternativeLabel sx={{ my: 2 }}>
          {PASOS.map((nombre) => (
            <Step key={nombre}>
              <StepLabel>{nombre}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
          Paso {paso + 1} de {PASOS.length}: {PASOS[paso]}
        </Typography>

        {paso === 0 && (
          <Stack spacing={2}>
            {errorTipos && <Alert severity="error">{errorTipos}</Alert>}
            <Box>
              <Typography id="etiqueta-tipo" gutterBottom>
                Tipo de problema
              </Typography>
              <ToggleButtonGroup
                aria-labelledby="etiqueta-tipo"
                exclusive
                value={tipoId}
                onChange={(_e, valor: number | null) => valor !== null && setTipoId(valor)}
                sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { border: 1, borderColor: 'divider', borderRadius: 2 } }}
              >
                {tipos.map((t) => (
                  <ToggleButton key={t.id} value={t.id} sx={{ textTransform: 'none' }}>
                    {t.nombre}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
            <TextField
              label="Contanos qué pasa"
              placeholder="Ej.: la luminaria de la esquina está apagada hace una semana"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              multiline
              minRows={3}
              required
              slotProps={{ htmlInput: { maxLength: 500 } }}
              helperText={`${descripcion.length}/500`}
            />
          </Stack>
        )}

        {paso === 1 && (
          <Stack spacing={2}>
            <Typography color="text.secondary">Tocá el mapa en el lugar del problema.</Typography>
            <MapaUbicacion posicion={punto} onElegir={setPunto} etiqueta="Mapa para marcar la ubicación del problema" />
            <Typography variant="body2" aria-live="polite">
              {punto ? 'Ubicación marcada.' : 'Todavía no marcaste la ubicación.'}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Dirección o referencia"
                placeholder="Ej.: Bulnes y Díaz Vélez"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                sx={{ flexGrow: 1 }}
              />
              <Autocomplete
                options={BARRIOS}
                value={barrio}
                onChange={(_e, valor) => setBarrio(valor)}
                noOptionsText="No hay un barrio con ese nombre"
                sx={{ minWidth: 220 }}
                renderInput={(params) => <TextField {...params} label="Barrio" required />}
              />
            </Stack>
          </Stack>
        )}

        {paso === 2 && (
          <Stack spacing={2}>
            <CampoFoto archivo={foto} onCambiar={setFoto} etiqueta="Agregar foto (opcional)" />
            <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 0.5, '& dt': { color: 'text.secondary' }, '& dd': { m: 0 } }}>
              <dt>Tipo</dt>
              <dd>{tipo?.nombre}</dd>
              <dt>Descripción</dt>
              <dd>{descripcion}</dd>
              <dt>Lugar</dt>
              <dd>{[direccion, barrio].filter(Boolean).join(', ')}</dd>
              <dt>Plazo de atención</dt>
              <dd>{tipo?.slaHoras} h</dd>
            </Box>
          </Stack>
        )}

        <Box aria-live="assertive" sx={{ mt: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
        </Box>

        <Stack direction="row" spacing={1} sx={{ mt: 3, justifyContent: 'space-between' }}>
          {paso === 0 ? (
            <Button component={RouterLink} to="/vecino" color="inherit">
              Cancelar
            </Button>
          ) : (
            <Button onClick={() => setPaso(paso - 1)} color="inherit" disabled={cargando}>
              Atrás
            </Button>
          )}
          <Button variant="contained" onClick={avanzar} disabled={!pasoCompleto || cargando}>
            {paso < PASOS.length - 1 ? 'Siguiente' : cargando ? 'Enviando…' : 'Enviar reporte'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
