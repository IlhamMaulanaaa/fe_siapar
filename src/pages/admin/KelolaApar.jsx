import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { aparService, buildingService, floorService, aparPointService } from '../../services/api'

const emptyForm = { type: 'POWDER', code: '', aparPointId: '', capacityKg: '4', manufacturedDate: '', expiredDate: '' }

function KelolaApar() {
  const [apars, setApars] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/admin/login'); return }
    loadData()
  }, [])

  const showMsg = useCallback((type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: '', text: '' }), 3000)
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await aparService.getAll()
      setApars(res.data.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus APAR ini?')) return
    try {
      await aparService.delete(id)
      showMsg('success', 'APAR berhasil dihapus')
      loadData()
    } catch (err) { showMsg('error', 'Gagal menghapus APAR') }
  }

  const openAdd = () => {
    setEditId(null)
    setForm({ ...emptyForm })
    setShowForm(true)
  }

  const openEdit = (a) => {
    setEditId(a.id)
    setForm({
      type: a.type === 'CO2' ? 'CO2' : 'POWDER',
      code: a.code,
      aparPointId: a.location?.id || '',
      capacityKg: a.capacityKg ? String(a.capacityKg) : '4',
      manufacturedDate: a.manufacturedDate || '',
      expiredDate: a.expiredDate || '',
    })
    setShowForm(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        aparPointId: parseInt(form.aparPointId, 10),
        capacityKg: form.type === 'POWDER' ? parseFloat(form.capacityKg) : null
      }
      if (editId) {
        await aparService.update(editId, payload)
        showMsg('success', 'APAR berhasil diperbarui')
      } else {
        await aparService.create(payload)
        showMsg('success', 'APAR berhasil ditambahkan')
      }
      setShowForm(false)
      setEditId(null)
      loadData()
    } catch (err) {
      showMsg('error', 'Gagal menyimpan APAR')
    }
    finally { setSaving(false) }
  }

  const statusBadge = {
    ACTIVE: 'bg-green-100 text-green-800',
    DAMAGED: 'bg-red-100 text-red-800',
    EXPIRED: 'bg-gray-100 text-gray-800',
    IN_MAINTENANCE: 'bg-yellow-100 text-yellow-800'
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola APAR</h1>
          <p className="text-gray-500 mt-1">Manajemen data APAR.</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah APAR
        </button>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {showForm && (
        <AparForm
          form={form}
          setForm={setForm}
          editId={editId}
          saving={saving}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditId(null) }}
        />
      )}

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Kode</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Tipe</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Lokasi</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Kadaluarsa</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {apars.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{a.code}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{a.type?.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {a.location?.floor?.building?.name ? `${a.location.floor.building.name} > ${a.location.floor.floorName} > ${a.location.pointName}` : a.location?.pointName || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadge[a.status] || 'bg-gray-100 text-gray-800'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{a.expiredDate || '-'}</td>
                  <td className="px-4 py-3 flex gap-1">
                    <button onClick={() => openEdit(a)} className="text-primary-600 hover:text-primary-700 text-xs px-2 py-1 font-medium">Edit</button>
                    <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-700 text-xs px-2 py-1 font-medium">Hapus</button>
                  </td>
                </tr>
              ))}
              {apars.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">Belum ada data APAR.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function AparForm({ form, setForm, editId, saving, onSave, onClose }) {
  const [buildings, setBuildings] = useState([])
  const [floors, setFloors] = useState([])
  const [points, setPoints] = useState([])
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [selectedFloor, setSelectedFloor] = useState('')
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    buildingService.getAll().then((res) => setBuildings(res.data.data || []))
  }, [])

  useEffect(() => { if (!initialized && form.aparPointId) fetchInitialHierarchy() }, [form.aparPointId, buildings])

  const fetchInitialHierarchy = async () => {
    try {
      const all = await aparService.getAll()
      const target = (all.data.data || []).find((a) => a.location?.id === parseInt(form.aparPointId))
      if (!target?.location?.floor) return
      const floor = target.location.floor
      const building = floor.building || (await buildingService.getById(floor.building?.id || 0)).data.data
      if (building) {
        setSelectedBuilding(building.id)
        const fRes = await floorService.getByBuilding(building.id)
        setFloors(fRes.data.data || [])
        setSelectedFloor(floor.id)
        const pRes = await aparPointService.getByFloor(floor.id)
        setPoints(pRes.data.data || [])
      }
    } catch (err) { /* ignore */ }
    finally { setInitialized(true) }
  }

  const handleBuildingChange = async (buildingId) => {
    setSelectedBuilding(buildingId)
    setSelectedFloor('')
    setPoints([])
    setForm({ ...form, aparPointId: '' })
    if (buildingId) {
      const res = await floorService.getByBuilding(buildingId)
      setFloors(res.data.data || [])
    } else { setFloors([]) }
  }

  const handleFloorChange = async (floorId) => {
    setSelectedFloor(floorId)
    setForm({ ...form, aparPointId: '' })
    if (floorId) {
      const res = await aparPointService.getByFloor(floorId)
      setPoints(res.data.data || [])
    } else { setPoints([]) }
  }

  return (
    <div className="card mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{editId ? 'Edit APAR' : 'Tambah APAR Baru'}</h3>
      <form onSubmit={onSave} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kode APAR *</label>
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required className="input-field" placeholder="APR-011" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipe *</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="select-field">
              <option value="POWDER">Powder (ABC)</option>
              <option value="CO2">CO2</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gedung *</label>
            <select value={selectedBuilding} onChange={(e) => handleBuildingChange(e.target.value)} className="select-field">
              <option value="">-- Pilih Gedung --</option>
              {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lantai *</label>
            <select value={selectedFloor} onChange={(e) => handleFloorChange(e.target.value)} className="select-field" disabled={!selectedBuilding}>
              <option value="">-- Pilih Lantai --</option>
              {floors.map((f) => <option key={f.id} value={f.id}>{f.floorName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titik APAR *</label>
            <select value={form.aparPointId} onChange={(e) => setForm({ ...form, aparPointId: e.target.value })} required className="select-field" disabled={!selectedFloor}>
              <option value="">-- Pilih Titik --</option>
              {points.map((p) => <option key={p.id} value={p.id}>{p.pointName}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Produksi *</label>
            <input type="date" value={form.manufacturedDate} onChange={(e) => setForm({ ...form, manufacturedDate: e.target.value })} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Kadaluarsa *</label>
            <input type="date" value={form.expiredDate} onChange={(e) => setForm({ ...form, expiredDate: e.target.value })} required className="input-field" />
          </div>
          {form.type === 'POWDER' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kapasitas (kg) *</label>
              <input type="number" step="0.5" value={form.capacityKg} onChange={(e) => setForm({ ...form, capacityKg: e.target.value })} required className="input-field" placeholder="4" />
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Menyimpan...' : editId ? 'Perbarui APAR' : 'Tambah APAR'}</button>
        </div>
      </form>
    </div>
  )
}

export default KelolaApar
