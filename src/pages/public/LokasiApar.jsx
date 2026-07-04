import React, { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { buildingService } from '../../services/api'
import L from 'leaflet'

const buildingIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

function MapController({ building }) {
  const map = useMap()

  useEffect(() => {
    if (building && building.latitude && building.longitude) {
      map.flyTo([building.latitude, building.longitude], 18, { duration: 1 })
    }
  }, [building, map])

  return null
}

function LokasiApar() {
  const [buildings, setBuildings] = useState([])
  const [apars, setApars] = useState([])
  const [selectedBuilding, setSelectedBuilding] = useState(null)
  const [selectedBuildingData, setSelectedBuildingData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    buildingService.getAll()
      .then((res) => setBuildings(res.data.data || []))
      .finally(() => setLoading(false))
  }, [])

  const handleBuildingClick = useCallback(async (b) => {
    setSelectedBuilding(b.id)
    setSelectedBuildingData(b)
    setLoading(true)
    try {
      const res = await buildingService.getApars(b.id)
      setApars(res.data.data || [])
    } catch (err) {
      setApars([])
    } finally {
      setLoading(false)
    }
  }, [])

  const statusColor = {
    ACTIVE: 'bg-green-100 text-green-800',
    DAMAGED: 'bg-red-100 text-red-800',
    EXPIRED: 'bg-gray-100 text-gray-800',
    IN_MAINTENANCE: 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Lokasi APAR</h1>
        <p className="text-gray-500 mt-1">Klik gedung untuk melihat titik APAR di peta.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {buildings.map((b) => (
          <button
            key={b.id}
            onClick={() => handleBuildingClick(b)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedBuilding === b.id
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div className="card p-1 overflow-hidden rounded-xl">
        <div className="h-[400px] md:h-[500px] w-full">
          <MapContainer
            center={[-6.9829, 110.408]}
            zoom={16}
            className="h-full w-full"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapController building={selectedBuildingData} />

            {selectedBuildingData && selectedBuildingData.latitude && selectedBuildingData.longitude && (
              <Marker position={[selectedBuildingData.latitude, selectedBuildingData.longitude]} icon={buildingIcon}>
                <Popup>
                  <div className="min-w-[200px]">
                    <p className="font-bold text-gray-900 mb-1">{selectedBuildingData.name}</p>
                    <p className="text-sm text-gray-600">{selectedBuildingData.address || 'Alamat tidak tersedia'}</p>
                    {selectedBuildingData.floors && (
                      <p className="text-sm text-gray-500 mt-1">{selectedBuildingData.floors.length} lantai</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )}

            {apars.map((a) => {
              const lat = a.location?.latitude || a.latitude
              const lng = a.location?.longitude || a.longitude
              if (!lat || !lng) return null
              return (
                <Marker key={a.id} position={[lat, lng]}>
                  <Popup>
                    <div className="min-w-[200px]">
                      <p className="font-bold text-gray-900 mb-1">{a.code}</p>
                      <p className="text-sm text-gray-600">
                        Status: <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[a.status] || 'bg-gray-100'}`}>{a.status}</span>
                      </p>
                      <p className="text-sm text-gray-600 mt-1">Lokasi: {a.location?.pointName || '-'}</p>
                      <p className="text-sm text-gray-600">Tipe: {a.type?.replace(/_/g, ' ')}</p>
                      {a.expiredDate && <p className="text-sm text-gray-600">Kadaluarsa: {a.expiredDate}</p>}
                      <Link
                        to={`/apar/${a.code}`}
                        className="mt-2 inline-block text-primary-600 text-sm font-medium hover:text-primary-700"
                      >
                        Lihat Detail &rarr;
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>
      </div>

      {selectedBuilding && apars.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Daftar APAR</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {apars.map((a) => (
              <Link to={`/apar/${a.code}`} key={a.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{a.code}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[a.status] || 'bg-gray-100'}`}>
                    {a.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{a.type?.replace(/_/g, '')} | {a.location?.pointName || '-'}</p>
                {a.expiredDate && <p className="text-xs text-gray-400 mt-1">Kadaluarsa: {a.expiredDate}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}

      {selectedBuilding && apars.length === 0 && !loading && (
        <div className="mt-8 text-center py-12 text-gray-500">
          Tidak ada APAR di gedung ini.
        </div>
      )}
    </div>
  )
}

export default LokasiApar
