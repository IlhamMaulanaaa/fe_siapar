import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { aparService } from '../../services/api'

function DetailApar() {
  const { code } = useParams()
  const [apar, setApar] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    aparService.getByCode(code)
      .then((res) => setApar(res.data.data))
      .catch(() => setApar(null))
      .finally(() => setLoading(false))
  }, [code])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!apar) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-700 mb-4">APAR Tidak Ditemukan</h1>
        <p className="text-gray-500 mb-6">Kode APAR "{code}" tidak ditemukan.</p>
        <Link to="/lokasi-apar" className="btn-primary inline-block">Cari APAR Lain</Link>
      </div>
    )
  }

  const statusColor = {
    ACTIVE: 'bg-green-100 text-green-800',
    DAMAGED: 'bg-red-100 text-red-800',
    EXPIRED: 'bg-gray-100 text-gray-800',
    IN_MAINTENANCE: 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/lokasi-apar" className="text-primary-600 hover:text-primary-700 text-sm font-medium mb-4 inline-block">
        &larr; Kembali ke Peta Lokasi
      </Link>

      <div className="card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{apar.code}</h1>
            <p className="text-gray-500 mt-1">{apar.type?.replace(/_/g, ' ')}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[apar.status] || 'bg-gray-100 text-gray-800'}`}>
            {apar.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-3">Informasi APAR</h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Kode</dt>
                <dd className="text-sm font-medium">{apar.code}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Tipe</dt>
                <dd className="text-sm font-medium">{apar.type?.replace(/_/g, ' ')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Kapasitas</dt>
                <dd className="text-sm font-medium">{apar.capacityKg ? `${apar.capacityKg} kg` : '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Status</dt>
                <dd className="text-sm font-medium capitalize">{apar.status?.toLowerCase()}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-3">Lokasi & Jadwal</h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Gedung</dt>
                <dd className="text-sm font-medium">{apar.location?.floor?.building?.name || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Lantai</dt>
                <dd className="text-sm font-medium">{apar.location?.floor?.floorName || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Titik</dt>
                <dd className="text-sm font-medium">{apar.location?.pointName || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Tanggal Kadaluarsa</dt>
                <dd className="text-sm font-medium">{apar.expiredDate || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 text-sm">Terakhir Diinspeksi</dt>
                <dd className="text-sm font-medium">{apar.lastInspectedAt || 'Belum pernah'}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <Link
            to={`/lapor-apar?aparCode=${apar.code}`}
            className="btn-danger inline-flex items-center gap-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            Laporkan APAR Ini Rusak
          </Link>
        </div>
      </div>
    </div>
  )
}

export default DetailApar
