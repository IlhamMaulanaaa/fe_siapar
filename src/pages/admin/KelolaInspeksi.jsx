import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { inspectionService, aparService } from '../../services/api'

function KelolaInspeksi() {
  const [apars, setApars] = useState([])
  const [inspections, setInspections] = useState([])
  const [form, setForm] = useState({
    aparId: '', inspectorId: 1, pressureNormal: true,
    sealIntact: true, tubeNotRusty: true, hoseGood: true, notes: ''
  })
  const [message, setMessage] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/admin/login')
      return
    }
    aparService.getAll()
      .then((res) => setApars(res.data.data || []))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })
    setSubmitting(true)
    try {
      await inspectionService.create({
        ...form,
        aparId: parseInt(form.aparId),
        inspectorId: parseInt(form.inspectorId)
      })
      setMessage({ type: 'success', text: 'Inspeksi berhasil disimpan!' })
      loadInspections(form.aparId)
    } catch (err) {
      setMessage({ type: 'error', text: 'Gagal menyimpan inspeksi' })
    } finally {
      setSubmitting(false)
    }
  }

  const loadInspections = async (aparId) => {
    try {
      const res = await inspectionService.getByApar(aparId)
      setInspections(res.data.data || [])
    } catch (err) {
      console.error(err)
    }
  }

  const handleSelectApar = (id) => {
    setForm({ ...form, aparId: id })
    if (id) loadInspections(id)
  }

  const allChecked = form.pressureNormal && form.sealIntact && form.tubeNotRusty && form.hoseGood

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
        <h1 className="text-2xl font-bold text-gray-900">Kelola Inspeksi</h1>
        <p className="text-gray-500 mt-1">Lakukan inspeksi rutin APAR.</p>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={message.type === 'success' ? 'M5 13l4 4L19 7' : 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'} />
          </svg>
          {message.text}
        </div>
      )}

      <div className="card mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Form Inspeksi Baru</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pilih APAR *</label>
            <select
              value={form.aparId}
              onChange={(e) => handleSelectApar(e.target.value)}
              required
              className="select-field"
            >
              <option value="">-- Pilih APAR --</option>
              {apars.map((a) => (
                <option key={a.id} value={a.id}>{a.code} - {a.location?.pointName || ''}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Checklist Kondisi APAR</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'pressureNormal', label: 'Tekanan Normal' },
                { key: 'sealIntact', label: 'Segel Utuh' },
                { key: 'tubeNotRusty', label: 'Tabung Tidak Berkarat' },
                { key: 'hoseGood', label: 'Selang Baik' },
              ].map((item) => (
                <label key={item.key} className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  form[item.key] ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:border-gray-300'
                }`}>
                  <input
                    type="checkbox"
                    checked={form[item.key]}
                    onChange={(e) => setForm({...form, [item.key]: e.target.checked})}
                    className="w-4 h-4 text-green-600 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  {form[item.key] && (
                    <svg className="w-4 h-4 text-green-600 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </label>
              ))}
            </div>
            <p className={`mt-2 text-sm font-medium ${allChecked ? 'text-green-600' : 'text-gray-400'}`}>
              Hasil: <strong>{allChecked ? 'PASS' : 'FAIL'}</strong>
              {!allChecked && ' (semua checklist harus di centang untuk PASS)'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan (opsional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({...form, notes: e.target.value})}
              className="input-field"
              rows={2}
              placeholder="Temuan tambahan..."
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Menyimpan...' : 'Simpan Inspeksi'}
          </button>
        </form>
      </div>

      {inspections.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Riwayat Inspeksi</h3>
          <div className="space-y-3">
            {inspections.map((i) => (
              <div key={i.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    i.overallResult === 'PASS' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {i.overallResult}
                  </span>
                  <span className="text-xs text-gray-400">{i.inspectedAt}</span>
                </div>
                <p className="text-sm text-gray-600">Inspektor: {i.inspector?.name || i.inspectorId}</p>
                {i.notes && <p className="text-sm text-gray-500 mt-1">{i.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default KelolaInspeksi
