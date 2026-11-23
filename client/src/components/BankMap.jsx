import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const pin = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  })

const youIcon = L.divIcon({
  className: "",
  html: `<div style="background:#2563eb;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 6px rgba(37,99,235,.25)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

const stockColor = (n) => (n === 0 ? "#9ca3af" : n < 5 ? "#eab308" : "#16a34a")

function Fit({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) map.setView(points[0], 13)
    else map.fitBounds(points, { padding: [40, 40] })
  }, [JSON.stringify(points)])
  return null
}

export default function BankMap({ banks, userPos, group }) {
  const points = banks.map((b) => b.coords)
  if (userPos) points.push(userPos)

  return (
    <div className="mt-4 rounded-2xl overflow-hidden shadow border border-gray-100">
      <MapContainer center={[30.34, 76.39]} zoom={7} style={{ height: "520px", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Fit points={points} />

        {userPos && (
          <Marker position={userPos} icon={youIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {banks.map((b) => {
          const units = group ? b.stock[group] : null
          const color = units === null ? "#dc2626" : stockColor(units)
          return (
            <Marker key={b.id} position={b.coords} icon={pin(color)}>
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <b>{b.name}</b>
                  <div>{b.city}</div>
                  {units !== null && <div>{group}: <b>{units}</b> units</div>}
                  {b.distance != null && <div>{b.distance.toFixed(1)} km away</div>}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${b.coords[0]},${b.coords[1]}`}
                    target="_blank" rel="noreferrer"
                    style={{ color: "#dc2626", fontWeight: 600 }}
                  >
                    Get directions →
                  </a>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}