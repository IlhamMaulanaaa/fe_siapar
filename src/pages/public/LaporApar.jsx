import React, { useState, useEffect } from 'react'
import { damageReportService, buildingService, floorService, aparPointService } from '../../services/api'

function LaporApar() {
  const [buildings, setBuildings] = useState([])
  const [floors, setFloors] = useState([])
  const [points, setPoints] = useState([])
  const [form, setForm] = useState({
    buildingId: '',
    floorId: '',
    aparPointId: '',
    reporterName: '',
    reporterContact: '',
    description: ''
  })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    buildingService.getAll().then((res) => setBuildings(res.data.data || []))
  }, [])

  const handleBuildingChange = async (buildingId) => {
    setForm({ ...form, buildingId, floorId: '', aparPointId: '' })
    setPoints([])
    if (buildingId) {
      const res = await floorService.getByBuilding(buildingId)
      setFloors(res.data.data || [])
    } else { setFloors([]) }
  }

  const handleFloorChange = async (floorId) => {
    setForm({ ...form, floorId, aparPointId: '' })
    if (floorId) {
      const res = await aparPointService.getByFloor(floorId)
      setPoints(res.data.data || [])
    } else { setPoints([]) }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    setPhoto(file)
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setPhotoPreview(reader.result)
      reader.readAsDataURL(file)
    } else { setPhotoPreview(null) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('aparPointId', form.aparPointId)
      fd.append('reporterName', form.reporterName)
      fd.append('reporterContact', form.reporterContact)
      fd.append('description', form.description)
      if (photo) fd.append('photo', photo)
      await damageReportService.create(fd)
      setSubmitted(true)
    } catch (err) {
      setError('Gagal mengirim laporan. Silakan coba lagi.')
    } finally { setSubmitting(false) }
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Laporan Terkirim</h1>
        <p className="text-gray-500 mb-6">Terima kasih! Laporan APAR rusak Anda telah diterima dan akan segera ditindaklanjuti.</p>
        <a href="/" className="btn-primary inline-block">Kembali ke Beranda</a>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Lapor APAR Rusak</h1>
        <p className="text-gray-500 mt-1">Laporkan APAR yang rusak atau tidak berfungsi.</p>
      </div>

      <div className="card">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gedung *</label>
            <select value={form.buildingId} onChange={(e) => handleBuildingChange(e.target.value)} required className="select-field">
              <option value="">-- Pilih Gedung --</option>
              {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lantai *</label>
            <select value={form.floorId} onChange={(e) => handleFloorChange(e.target.value)} required className="select-field" disabled={!form.buildingId}>
              <option value="">-- Pilih Lantai --</option>
              {floors.map((f) => <option key={f.id} value={f.id}>{f.floorName}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titik APAR *</label>
            <select value={form.aparPointId} onChange={(e) => setForm({ ...form, aparPointId: e.target.value })} required className="select-field" disabled={!form.floorId}>
              <option value="">-- Pilih Titik APAR --</option>
              {points.map((p) => <option key={p.id} value={p.id}>{p.pointName}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelapor</label>
            <input name="reporterName" value={form.reporterName} onChange={handleChange} className="input-field" placeholder="Nama Anda (opsional)" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kontak (WhatsApp/Email)</label>
            <input name="reporterContact" value={form.reporterContact} onChange={handleChange} className="input-field" placeholder="Nomor WA atau email (opsional)" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Kerusakan *</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={4} className="input-field" placeholder="Jelaskan kerusakan yang Anda lihat..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto (opsional)</label>
            <div className="mt-1 flex items-center gap-4">
              <label className="cursor-pointer bg-white px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                Pilih File
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
              {photo && <span className="text-sm text-gray-500">{photo.name}</span>}
            </div>
            {photoPreview && (
              <img src={photoPreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg border" />
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2">
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Mengirim...
              </>
            ) : 'Kirim Laporan'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LaporApar
