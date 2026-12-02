import { useRef } from 'react'
import { Box, Button } from '@mui/material'
import MyLocationIcon from '@mui/icons-material/MyLocation'
import type { Map as MapaLeaflet } from 'leaflet'
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import { UTN_MEDRANO } from './MapaBarrio'

export type Punto = [number, number]

interface Props {
  posicion: Punto | null
  /** Si viene, el mapa permite elegir el punto con un clic (o con el botón, desde el teclado). */
  onElegir?: (punto: Punto) => void
  etiqueta: string
  altura?: number
}

function ElegirConClic({ onElegir }: { onElegir: (punto: Punto) => void }) {
  useMapEvents({ click: (evento) => onElegir([evento.latlng.lat, evento.latlng.lng]) })
  return null
}

export function MapaUbicacion({ posicion, onElegir, etiqueta, altura = 320 }: Props) {
  const mapa = useRef<MapaLeaflet | null>(null)

  const marcarCentro = () => {
    const centro = mapa.current?.getCenter()
    if (centro && onElegir) onElegir([centro.lat, centro.lng])
  }

  return (
    <Box>
      <Box role="region" aria-label={etiqueta} sx={{ height: altura, borderRadius: 2, overflow: 'hidden' }}>
        {/* Solo lectura: la rueda del mouse desplaza la página en vez de alejar el mapa. */}
        <MapContainer
          ref={mapa}
          center={posicion ?? UTN_MEDRANO}
          zoom={16}
          scrollWheelZoom={!!onElegir}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {onElegir && <ElegirConClic onElegir={onElegir} />}
          {posicion && <CircleMarker center={posicion} radius={12} pathOptions={{ color: '#ef6c00', weight: 3, fillOpacity: 0.5 }} />}
        </MapContainer>
      </Box>
      {onElegir && (
        <Button size="small" startIcon={<MyLocationIcon />} onClick={marcarCentro} sx={{ mt: 1 }}>
          Marcar el centro del mapa
        </Button>
      )}
    </Box>
  )
}
