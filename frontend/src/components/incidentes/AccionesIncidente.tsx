import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { cambiarEstado, type Accion, type DatosCambioDeEstado, type Incidente } from '../../api/incidentesApi'
import { subirFoto } from '../../api/fotosApi'
import { useAuth } from '../../context/AuthContext'
import { useCuadrillas } from '../../hooks/useCatalogos'
import { useIncidentes } from '../../hooks/useIncidentes'
import { usePeticion } from '../../hooks/usePeticion'
import { accionesDelUsuario, ETIQUETA_ACCION, ETIQUETA_ESTADO } from '../../utils/incidentes'
import { CampoFoto } from '../fotos/CampoFoto'
import { PropuestasAsignacion } from './PropuestasAsignacion'

interface Props {
  incidente: Incidente
  onCambio: (actualizado: Incidente, mensaje: string) => void
}

/** Estas se confirman con un clic; el resto abre un diálogo para pedir el dato que falta. */
const DIRECTAS: readonly Accion[] = ['VALIDAR', 'INICIAR_TRABAJO', 'CERRAR']
const CON_MOTIVO: readonly Accion[] = ['RECHAZAR', 'REABRIR']
const NEGATIVAS: readonly Accion[] = ['RECHAZAR', 'MARCAR_DUPLICADO', 'REABRIR']

const MENSAJE: Readonly<Record<Accion, string>> = {
  VALIDAR: 'Incidente validado.',
  RECHAZAR: 'Incidente rechazado.',
  MARCAR_DUPLICADO: 'Incidente marcado como duplicado.',
  ASIGNAR: 'Cuadrilla asignada.',
  INICIAR_TRABAJO: 'Trabajo iniciado.',
  RESOLVER: 'Incidente resuelto.',
  REABRIR: 'Incidente reabierto.',
  CERRAR: '¡Gracias! El incidente quedó cerrado.',
}

/** Muestra solo las acciones que el estado admite y que el rol del usuario puede hacer. */
export function AccionesIncidente({ incidente, onCambio }: Props) {
  const { usuario } = useAuth()
  const { cargando, error, setError, ejecutar } = usePeticion()
  const [abierta, setAbierta] = useState<Accion | null>(null)

  const acciones = usuario ? accionesDelUsuario(incidente, usuario) : []
  if (acciones.length === 0) return null

  const etiqueta = (accion: Accion) =>
    accion === 'ASIGNAR' && incidente.cuadrillaAsignada ? 'Reasignar cuadrilla' : ETIQUETA_ACCION[accion]

  const aplicar = async (datos: DatosCambioDeEstado, foto?: File | null) => {
    const actualizado = await ejecutar(async () => {
      const evidencia = foto ? { rutaFoto: await subirFoto(foto), nota: datos.evidencia?.nota } : undefined
      return cambiarEstado(incidente.id, { ...datos, evidencia })
    }, 'No se pudo cambiar el estado.')
    if (actualizado) {
      setAbierta(null)
      onCambio(actualizado, MENSAJE[datos.accion])
    }
  }

  const elegir = (accion: Accion) => {
    setError('')
    if (DIRECTAS.includes(accion)) aplicar({ accion })
    else setAbierta(accion)
  }

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {acciones.map((accion) => (
          <Button
            key={accion}
            variant={NEGATIVAS.includes(accion) ? 'outlined' : 'contained'}
            color={NEGATIVAS.includes(accion) ? 'inherit' : 'primary'}
            disabled={cargando}
            onClick={() => elegir(accion)}
          >
            {etiqueta(accion)}
          </Button>
        ))}
      </Stack>
      <div aria-live="assertive">{!abierta && error && <Alert severity="error">{error}</Alert>}</div>

      {abierta && (
        <DialogoAccion
          accion={abierta}
          incidente={incidente}
          cargando={cargando}
          error={error}
          onCerrar={() => setAbierta(null)}
          onConfirmar={aplicar}
        />
      )}
    </Stack>
  )
}

interface PropsDialogo {
  accion: Accion
  incidente: Incidente
  cargando: boolean
  error: string
  onCerrar: () => void
  onConfirmar: (datos: DatosCambioDeEstado, foto?: File | null) => void
}

function DialogoAccion({ accion, incidente, cargando, error, onCerrar, onConfirmar }: PropsDialogo) {
  const [motivo, setMotivo] = useState('')
  const [elegido, setElegido] = useState('')
  const [foto, setFoto] = useState<File | null>(null)

  const listo = CON_MOTIVO.includes(accion) ? motivo.trim() !== '' : accion === 'RESOLVER' ? !!foto : elegido !== ''

  const confirmar = () => {
    if (CON_MOTIVO.includes(accion)) onConfirmar({ accion, motivo: motivo.trim() })
    if (accion === 'ASIGNAR') onConfirmar({ accion, cuadrillaId: Number(elegido) })
    if (accion === 'MARCAR_DUPLICADO') onConfirmar({ accion, originalId: Number(elegido) })
    if (accion === 'RESOLVER') onConfirmar({ accion, evidencia: { rutaFoto: '', nota: motivo.trim() || undefined } }, foto)
  }

  return (
    <Dialog open onClose={cargando ? undefined : onCerrar} fullWidth maxWidth={accion === 'ASIGNAR' ? 'md' : 'sm'} aria-labelledby="titulo-dialogo">
      <DialogTitle id="titulo-dialogo">
        {ETIQUETA_ACCION[accion]} · #{incidente.id}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {CON_MOTIVO.includes(accion) && (
            <TextField
              label={accion === 'RECHAZAR' ? 'Motivo del rechazo' : '¿Por qué no quedó resuelto?'}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              multiline
              minRows={2}
              required
              autoFocus
            />
          )}
          {accion === 'ASIGNAR' && (
            <>
              <PropuestasAsignacion incidente={incidente} valor={elegido} onCambiar={setElegido} />
              <ElegirCuadrilla incidente={incidente} valor={elegido} onCambiar={setElegido} />
            </>
          )}
          {accion === 'MARCAR_DUPLICADO' && <ElegirOriginal incidente={incidente} valor={elegido} onCambiar={setElegido} />}
          {accion === 'RESOLVER' && (
            <>
              <CampoFoto archivo={foto} onCambiar={setFoto} etiqueta="Sacar o elegir foto" />
              <TextField label="Nota (opcional)" value={motivo} onChange={(e) => setMotivo(e.target.value)} multiline minRows={2} />
            </>
          )}
          <div aria-live="assertive">{error && <Alert severity="error">{error}</Alert>}</div>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onCerrar} disabled={cargando}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={confirmar} disabled={!listo || cargando}>
          {cargando ? 'Guardando…' : 'Confirmar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

interface PropsElegir {
  incidente: Incidente
  valor: string
  onCambiar: (valor: string) => void
}

/** También se puede elegir a mano, entre las cuadrillas con la especialidad del tipo. */
function ElegirCuadrilla({ incidente, valor, onCambiar }: PropsElegir) {
  const { cuadrillas, cargando, error } = useCuadrillas()
  const aptas = cuadrillas.filter((c) => c.especialidades.some((tipo) => tipo.id === incidente.tipo.id))

  if (error) return <Alert severity="error">{error}</Alert>
  return (
    <TextField select label="O elegir a mano" value={valor} onChange={(e) => onCambiar(e.target.value)} disabled={cargando} required>
      {aptas.map((c) => (
        <MenuItem key={c.id} value={String(c.id)} disabled={c.id === incidente.cuadrillaAsignada?.id}>
          {c.nombre} · {c.base.direccion}
        </MenuItem>
      ))}
    </TextField>
  )
}

const FILTROS_TODOS = {}
const NO_ORIGINALES = ['RECHAZADO', 'DUPLICADO']

/** El original tiene que ser del mismo tipo y seguir vigente. */
function ElegirOriginal({ incidente, valor, onCambiar }: PropsElegir) {
  const { incidentes, cargando, error } = useIncidentes(FILTROS_TODOS)
  const candidatos = incidentes.filter(
    (otro) => otro.id !== incidente.id && otro.tipo.id === incidente.tipo.id && !NO_ORIGINALES.includes(otro.estado),
  )

  if (error) return <Alert severity="error">{error}</Alert>
  return (
    <TextField
      select
      label="Incidente original"
      value={valor}
      onChange={(e) => onCambiar(e.target.value)}
      disabled={cargando}
      required
      helperText={!cargando && candidatos.length === 0 ? `No hay otros incidentes de ${incidente.tipo.nombre} vigentes.` : ' '}
    >
      {candidatos.map((otro) => (
        <MenuItem key={otro.id} value={String(otro.id)}>
          #{otro.id} · {otro.ubicacion.direccion || 'Sin dirección'} · {ETIQUETA_ESTADO[otro.estado]}
        </MenuItem>
      ))}
    </TextField>
  )
}
