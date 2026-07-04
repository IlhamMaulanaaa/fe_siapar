import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { damageReportService } from '../../services/api'

function KelolaLaporan() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/admin/login')
      return
    }
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const res = await damageReportService.getAll()
      setReports(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id, status) => {
    try {
      let handlerId = null
      try {
        const userStr = localStorage.getItem('user')
        if (userStr) {
          const userObj = JSON.parse(userStr)
          if (userObj && userObj.id) {
            handlerId = userObj.id
          }
        }
      } catch (e) {
        console.error(e)
      }
      await damageReportService.updateStatus(id, status, handlerId)
      loadReports()
    } catch (err) {
      alert('Gagal update status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus laporan kerusakan ini?')) return
    try {
      await damageReportService.delete(id)
      loadReports()
    } catch (err) {
      alert('Gagal menghapus laporan')
    }
  }

  const statusBadge = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_REVIEW: 'bg-blue-100 text-blue-800',
    RESOLVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Laporan</h1>
        <p className="text-gray-500 mt-1">Tangani laporan APAR rusak dari publik.</p>
      </div>

      <div className="space-y-4">
        {reports.map((r) => (
          <div key={r.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge[r.status] || 'bg-gray-100'}`}>
                    {r.status?.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-gray-400">{r.createdAt}</span>
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">
                  Pelapor: {r.reporterName || 'Anonim'}
                </p>
                <p className="text-sm text-gray-600 mb-2">{r.description}</p>
                {r.photoPath && (
                  <div className="mb-3">
                    <img 
                      src={`/uploads/photos/${r.photoPath}`} 
                      alt="Bukti foto kerusakan" 
                      className="max-w-[200px] h-auto rounded-lg border object-cover cursor-pointer hover:opacity-90"
                      onClick={() => window.open(`/uploads/photos/${r.photoPath}`, '_blank')}
                    />
                  </div>
                )}
                <p className="text-xs text-gray-400">
                  Titik: {r.aparPoint?.pointName || '-'}
                  {r.apar?.code && ` | APAR: ${r.apar.code}`}
                  {r.reporterContact && ` | Kontak: ${r.reporterContact}`}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 flex-shrink-0">
                <button onClick={() => handleUpdateStatus(r.id, 'IN_REVIEW')} className="btn-warning text-xs px-3 py-1">
                  Tinjau
                </button>
                <button onClick={() => handleUpdateStatus(r.id, 'RESOLVED')} className="btn-success text-xs px-3 py-1">
                  Selesai
                </button>
                <button onClick={() => handleUpdateStatus(r.id, 'REJECTED')} className="btn-danger text-xs px-3 py-1">
                  Tolak
                </button>
                <button onClick={() => handleDelete(r.id)} className="text-red-600 hover:text-red-700 text-xs px-3 py-1 font-medium mt-1">
                  Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
        {reports.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Belum ada laporan masuk.
          </div>
        )}
      </div>
    </div>
  )
}

export default KelolaLaporan
