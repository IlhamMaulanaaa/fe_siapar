import React from 'react'
import { Routes, Route } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import AdminLayout from './components/AdminLayout'
import Beranda from './pages/public/Beranda'
import LokasiApar from './pages/public/LokasiApar'
import EdukasiKebakaran from './pages/public/EdukasiKebakaran'
import SimulasiEvakuasi from './pages/public/SimulasiEvakuasi'
import LaporApar from './pages/public/LaporApar'
import Tentang from './pages/public/Tentang'
import DetailApar from './pages/public/DetailApar'
import Dashboard from './pages/admin/Dashboard'
import KelolaApar from './pages/admin/KelolaApar'
import KelolaLokasi from './pages/admin/KelolaLokasi'
import KelolaInspeksi from './pages/admin/KelolaInspeksi'
import KelolaLaporan from './pages/admin/KelolaLaporan'
import Login from './pages/admin/Login'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<AdminLayout><Dashboard /></AdminLayout>} />
      <Route path="/admin/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
      <Route path="/admin/kelola-apar" element={<AdminLayout><KelolaApar /></AdminLayout>} />
      <Route path="/admin/kelola-lokasi" element={<AdminLayout><KelolaLokasi /></AdminLayout>} />
      <Route path="/admin/kelola-inspeksi" element={<AdminLayout><KelolaInspeksi /></AdminLayout>} />
      <Route path="/admin/kelola-laporan" element={<AdminLayout><KelolaLaporan /></AdminLayout>} />
      <Route path="/" element={<PublicLayout><Beranda /></PublicLayout>} />
      <Route path="/lokasi-apar" element={<PublicLayout><LokasiApar /></PublicLayout>} />
      <Route path="/edukasi" element={<PublicLayout><EdukasiKebakaran /></PublicLayout>} />
      <Route path="/simulasi-evakuasi" element={<PublicLayout><SimulasiEvakuasi /></PublicLayout>} />
      <Route path="/lapor-apar" element={<PublicLayout><LaporApar /></PublicLayout>} />
      <Route path="/tentang" element={<PublicLayout><Tentang /></PublicLayout>} />
      <Route path="/apar/:code" element={<PublicLayout><DetailApar /></PublicLayout>} />
      <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
    </Routes>
  )
}

export default App
