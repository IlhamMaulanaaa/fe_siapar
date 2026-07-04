import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { buildingService, floorService, aparPointService } from '../../services/api'

const emptyBuilding = { name: '', address: '', latitude: '', longitude: '' }
const emptyFloor = { floorNumber: '', floorName: '', building: null }
const emptyPoint = { pointName: '', latitude: '', longitude: '', floor: null }

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <p className="text-gray-900 font-medium mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary text-sm">Batal</button>
          <button onClick={onConfirm} className="btn-danger text-sm">Hapus</button>
        </div>
      </div>
    </div>
  )
}

function KelolaLokasi() {
  const [buildings, setBuildings] = useState([])
  const [floors, setFloors] = useState({})
  const [points, setPoints] = useState({})
  const [expanded, setExpanded] = useState({})
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: '', text: '' })

  const [showModal, setShowModal] = useState(null)
  const [editData, setEditData] = useState(null)
  const [parentId, setParentId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/admin/login'); return }
    loadBuildings()
  }, [])

  const showMsg = (type, text) => { setMessage({ type, text }); setTimeout(() => setMessage({ type: '', text: '' }), 3000) }

  const loadBuildings = async () => {
    setLoading(true)
    try {
      const res = await buildingService.getAll()
      setBuildings(res.data.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const loadFloors = async (buildingId) => {
    try {
      const res = await floorService.getByBuilding(buildingId)
      setFloors((prev) => ({ ...prev, [buildingId]: res.data.data || [] }))
    } catch (err) { setFloors((prev) => ({ ...prev, [buildingId]: [] })) }
  }

  const loadPoints = async (floorId) => {
    try {
      const res = await aparPointService.getByFloor(floorId)
      setPoints((prev) => ({ ...prev, [floorId]: res.data.data || [] }))
    } catch (err) { setPoints((prev) => ({ ...prev, [floorId]: [] })) }
  }

  const toggleExpand = async (buildingId) => {
    const next = { ...expanded, [buildingId]: !expanded[buildingId] }
    setExpanded(next)
    if (next[buildingId] && !floors[buildingId]) loadFloors(buildingId)
  }

  const toggleFloorExpand = async (floorId) => {
    const key = `floor-${floorId}`
    const next = { ...expanded, [key]: !expanded[key] }
    setExpanded(next)
    if (next[key] && !points[floorId]) loadPoints(floorId)
  }

  const openModal = (type, parent, data = null) => {
    setShowModal(type)
    setParentId(parent)
    setEditData(data)
  }

  const handleSave = async (formData) => {
    try {
      if (showModal === 'building') {
        if (editData) {
          await buildingService.update(editData.id, formData)
          showMsg('success', 'Gedung berhasil diperbarui')
        } else {
          await buildingService.create(formData)
          showMsg('success', 'Gedung berhasil ditambahkan')
        }
        await loadBuildings()
      } else if (showModal === 'floor') {
        const payload = { ...formData, building: { id: parentId } }
        if (editData) {
          await floorService.update(editData.id, payload)
          showMsg('success', 'Lantai berhasil diperbarui')
        } else {
          await floorService.create(payload)
          showMsg('success', 'Lantai berhasil ditambahkan')
        }
        setExpanded((prev) => ({ ...prev, [parentId]: true }))
        await loadFloors(parentId)
      } else if (showModal === 'point') {
        const payload = { ...formData, floor: { id: parentId } }
        if (editData) {
          await aparPointService.update(editData.id, payload)
          showMsg('success', 'Titik APAR berhasil diperbarui')
        } else {
          await aparPointService.create(payload)
          showMsg('success', 'Titik APAR berhasil ditambahkan')
        }
        setExpanded((prev) => ({ ...prev, [`floor-${parentId}`]: true }))
        await loadPoints(parentId)
      }
      setShowModal(null)
      setEditData(null)
    } catch (err) {
      showMsg('error', 'Gagal menyimpan data')
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    const { type, id } = confirmDelete
    try {
      if (type === 'building') {
        await buildingService.delete(id)
        showMsg('success', 'Gedung berhasil dihapus')
        await loadBuildings()
      } else if (type === 'floor') {
        await floorService.delete(id)
        showMsg('success', 'Lantai berhasil dihapus')
        const bId = Object.entries(floors).find(([, f]) => f.some((fl) => fl.id === id))?.[0]
        if (bId) await loadFloors(parseInt(bId))
      } else if (type === 'point') {
        await aparPointService.delete(id)
        showMsg('success', 'Titik APAR berhasil dihapus')
        const fId = Object.entries(points).find(([, p]) => p.some((pt) => pt.id === id))?.[0]
        if (fId) await loadPoints(parseInt(fId))
      }
    } catch (err) {
      showMsg('error', 'Gagal menghapus')
    }
    setConfirmDelete(null)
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
          <h1 className="text-2xl font-bold text-gray-900">Kelola Lokasi</h1>
          <p className="text-gray-500 mt-1">Kelola gedung, lantai, dan titik APAR.</p>
        </div>
        <button onClick={() => openModal('building', null)} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Gedung
        </button>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="space-y-3">
        {buildings.map((b) => (
          <div key={b.id} className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer" onClick={() => toggleExpand(b.id)}>
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 text-gray-400 transition-transform ${expanded[b.id] ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <div>
                  <h3 className="font-semibold text-gray-900">{b.name}</h3>
                  <p className="text-sm text-gray-500">{b.address || 'Alamat tidak tersedia'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                  {b.floors?.length || floors[b.id]?.length || 0} lantai
                </span>
                <button onClick={(e) => { e.stopPropagation(); openModal('floor', b.id) }} className="text-primary-600 hover:text-primary-700 p-1" title="Tambah Lantai">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
                <button onClick={(e) => { e.stopPropagation(); openModal('building', null, { id: b.id, name: b.name, address: b.address, latitude: b.latitude, longitude: b.longitude }) }} className="text-gray-400 hover:text-gray-600 p-1" title="Edit">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: 'building', id: b.id }) }} className="text-red-400 hover:text-red-600 p-1" title="Hapus">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            {expanded[b.id] && (
              <div className="border-t border-gray-100 bg-gray-50/50">
                <div className="pl-8 pr-4 py-2 space-y-1">
                  {(floors[b.id] || []).length === 0 && (
                    <p className="text-sm text-gray-400 py-2">Belum ada lantai. Klik + untuk menambah.</p>
                  )}
                  {(floors[b.id] || []).map((f) => (
                    <div key={f.id}>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white cursor-pointer" onClick={() => toggleFloorExpand(f.id)}>
                        <div className="flex items-center gap-2">
                          <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded[`floor-${f.id}`] ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                          <span className="text-sm font-medium text-gray-700">{f.floorName} (Lantai {f.floorNumber})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={(e) => { e.stopPropagation(); openModal('point', f.id) }} className="text-primary-600 hover:text-primary-700 p-1" title="Tambah Titik APAR">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); openModal('floor', b.id, { id: f.id, floorNumber: f.floorNumber, floorName: f.floorName }) }} className="text-gray-400 hover:text-gray-600 p-1" title="Edit">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: 'floor', id: f.id }) }} className="text-red-400 hover:text-red-600 p-1" title="Hapus">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {expanded[`floor-${f.id}`] && (
                        <div className="pl-6 space-y-1 pb-1">
                          {(points[f.id] || []).length === 0 && (
                            <p className="text-xs text-gray-400 py-1">Belum ada titik APAR.</p>
                          )}
                          {(points[f.id] || []).map((p) => (
                            <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-white">
                              <div className="flex items-center gap-2">
                                <svg className="w-3.5 h-3.5 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                                </svg>
                                <span className="text-sm text-gray-600">{p.pointName}</span>
                                {p.latitude && <span className="text-xs text-gray-400">({p.latitude}, {p.longitude})</span>}
                              </div>
                              <div className="flex items-center gap-1">
                                <button onClick={(e) => { e.stopPropagation(); openModal('point', f.id, { id: p.id, pointName: p.pointName, latitude: p.latitude, longitude: p.longitude }) }} className="text-gray-400 hover:text-gray-600 p-1" title="Edit">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); setConfirmDelete({ type: 'point', id: p.id }) }} className="text-red-400 hover:text-red-600 p-1" title="Hapus">
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {buildings.length === 0 && (
          <div className="text-center py-12 text-gray-500">Belum ada gedung. Klik "Tambah Gedung" untuk memulai.</div>
        )}
      </div>

      {showModal === 'building' && (
        <BuildingForm
          editData={editData}
          onSave={handleSave}
          onClose={() => { setShowModal(null); setEditData(null) }}
        />
      )}
      {showModal === 'floor' && (
        <FloorForm
          editData={editData}
          onSave={handleSave}
          onClose={() => { setShowModal(null); setEditData(null) }}
        />
      )}
      {showModal === 'point' && (
        <PointForm
          editData={editData}
          onSave={handleSave}
          onClose={() => { setShowModal(null); setEditData(null) }}
        />
      )}
      {confirmDelete && (
        <ConfirmDialog
          message={`Hapus ${confirmDelete.type} ini? Tindakan ini tidak bisa dibatalkan.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}

function BuildingForm({ editData, onSave, onClose }) {
  const [form, setForm] = useState(editData || { ...emptyBuilding })
  const [saving, setSaving] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, latitude: parseFloat(form.latitude) || null, longitude: parseFloat(form.longitude) || null }
    await onSave(payload)
    setSaving(false)
  }
  return (
    <Modal title={editData ? 'Edit Gedung' : 'Tambah Gedung'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Gedung *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field" placeholder="Contoh: Gedung A" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
          <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" placeholder="Jl. Kampus No. 1" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
            <input type="number" step="any" value={form.latitude || ''} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="input-field" placeholder="-6.175" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
            <input type="number" step="any" value={form.longitude || ''} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="input-field" placeholder="106.827" />
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary text-sm">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </Modal>
  )
}

function FloorForm({ editData, onSave, onClose }) {
  const [form, setForm] = useState(editData || { ...emptyFloor })
  const [saving, setSaving] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSave({ ...form, floorNumber: parseInt(form.floorNumber) })
    setSaving(false)
  }
  return (
    <Modal title={editData ? 'Edit Lantai' : 'Tambah Lantai'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lantai *</label>
          <input value={form.floorName} onChange={(e) => setForm({ ...form, floorName: e.target.value })} required className="input-field" placeholder="Contoh: Lantai 1" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Lantai *</label>
          <input type="number" value={form.floorNumber} onChange={(e) => setForm({ ...form, floorNumber: e.target.value })} required className="input-field" placeholder="1" />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary text-sm">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </Modal>
  )
}

function PointForm({ editData, onSave, onClose }) {
  const [form, setForm] = useState(editData || { ...emptyPoint })
  const [saving, setSaving] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, latitude: parseFloat(form.latitude) || null, longitude: parseFloat(form.longitude) || null }
    await onSave(payload)
    setSaving(false)
  }
  return (
    <Modal title={editData ? 'Edit Titik APAR' : 'Tambah Titik APAR'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Titik *</label>
          <input value={form.pointName} onChange={(e) => setForm({ ...form, pointName: e.target.value })} required className="input-field" placeholder="Contoh: Koridor Timur" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
            <input type="number" step="any" value={form.latitude || ''} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="input-field" placeholder="-6.175" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
            <input type="number" step="any" value={form.longitude || ''} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="input-field" placeholder="106.827" />
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary text-sm">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default KelolaLokasi
