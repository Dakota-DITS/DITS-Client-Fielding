import { MapContainer, Marker, Popup, TileLayer, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect } from 'react'
import { SALEM_CENTER } from '../data/salem'
import type { Prospect } from '../types'
import { formatDistance } from '../lib/geo'
import 'leaflet/dist/leaflet.css'

const markerIcon = L.divIcon({
  className: 'dits-marker',
  html: `<span class="dits-marker__dot"></span>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

const hqIcon = L.divIcon({
  className: 'dits-marker dits-marker--hq',
  html: `<span class="dits-marker__hq">HQ</span>`,
  iconSize: [36, 24],
  iconAnchor: [18, 12],
})

function FitBounds({ prospects }: { prospects: Prospect[] }) {
  const map = useMap()
  useEffect(() => {
    if (prospects.length === 0) {
      map.setView([SALEM_CENTER.lat, SALEM_CENTER.lon], 11)
      return
    }
    const bounds = L.latLngBounds([
      [SALEM_CENTER.lat, SALEM_CENTER.lon],
      ...prospects.map((p) => [p.lat, p.lon] as [number, number]),
    ])
    map.fitBounds(bounds.pad(0.15))
  }, [map, prospects])
  return null
}

interface ProspectMapProps {
  prospects: Prospect[]
  radiusMiles: number
  selectedId?: string | null
  onSelect: (id: string) => void
}

export function ProspectMap({
  prospects,
  radiusMiles,
  selectedId,
  onSelect,
}: ProspectMapProps) {
  return (
    <MapContainer
      center={[SALEM_CENTER.lat, SALEM_CENTER.lon]}
      zoom={11}
      className="prospect-map"
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <Circle
        center={[SALEM_CENTER.lat, SALEM_CENTER.lon]}
        radius={radiusMiles * 1609.344}
        pathOptions={{
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.08,
          weight: 1.5,
        }}
      />
      <Marker position={[SALEM_CENTER.lat, SALEM_CENTER.lon]} icon={hqIcon}>
        <Popup>
          <strong>DEWOLFE IT SERVICES</strong>
          <br />
          Salem, OR HQ
        </Popup>
      </Marker>
      {prospects.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lon]}
          icon={markerIcon}
          opacity={selectedId && selectedId !== p.id ? 0.45 : 1}
          eventHandlers={{ click: () => onSelect(p.id) }}
        >
          <Popup>
            <strong>{p.name}</strong>
            <br />
            Score {p.score} · {formatDistance(p.distanceMiles)}
          </Popup>
        </Marker>
      ))}
      <FitBounds prospects={prospects} />
    </MapContainer>
  )
}
