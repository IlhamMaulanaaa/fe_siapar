import React from 'react'
import { Link } from 'react-router-dom'

const menuItems = [
  { to: '/lokasi-apar', label: 'Lokasi APAR', desc: 'Cari APAR terdekat di peta interaktif', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z', color: 'bg-blue-500' },
  { to: '/edukasi', label: 'Edukasi Kebakaran', desc: 'Panduan pencegahan & penanganan kebakaran', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253', color: 'bg-green-500' },
  { to: '/simulasi-evakuasi', label: 'Simulasi Evakuasi', desc: 'Langkah evakuasi saat kebakaran', icon: 'M13 10V3L4 14h7v7l9-11h-7z', color: 'bg-orange-500' },
  { to: '/lapor-apar', label: 'Lapor APAR Rusak', desc: 'Laporkan APAR yang rusak atau tidak berfungsi', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-red-500' },
  { to: '/tentang', label: 'Tentang', desc: 'Informasi tentang SIAGA-APAR', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'bg-purple-500' },
]

function Beranda() {
  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 to-primary-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">SIAGA-APAR</h1>
          <p className="text-lg md:text-xl text-primary-100 max-w-2xl mx-auto">
            Sistem Inventaris, Inspeksi, dan Edukasi APAR — satu platform untuk keselamatan kebakaran gedung Anda.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/lokasi-apar" className="bg-white text-primary-700 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
              Cari Lokasi APAR
            </Link>
            <Link to="/lapor-apar" className="bg-red-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors">
              Lapor APAR Rusak
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-3">Layanan Kami</h2>
        <p className="text-gray-500 text-center mb-10 max-w-xl mx-auto">
          Akses cepat ke semua fitur SIAGA-APAR
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item) => (
            <Link key={item.to} to={item.to} className="card hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group">
              <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.label}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-1">Digital</div>
              <p className="text-gray-500 text-sm">Tinggalkan catatan manual, beralih ke sistem terpusat</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-1">Real-time</div>
              <p className="text-gray-500 text-sm">Pantau kondisi APAR kapan saja secara langsung</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-1">Terlacak</div>
              <p className="text-gray-500 text-sm">Setiap inspeksi dan laporan tercatat rapi</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Beranda
