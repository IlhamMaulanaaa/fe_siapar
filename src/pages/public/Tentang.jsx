import React from 'react'
import { Link } from 'react-router-dom'

function Tentang() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tentang SIAGA-APAR</h1>
        <p className="text-gray-500 mt-1">Sistem Inventaris, Inspeksi, dan Edukasi APAR</p>
      </div>

      <div className="space-y-6">
        <section className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Apa itu SIAGA-APAR?</h2>
          <p className="text-gray-600 leading-relaxed">
            SIAGA-APAR adalah sistem digital untuk inventarisasi, inspeksi, dan monitoring APAR
            di lingkungan gedung (kampus/kantor/sekolah), dilengkapi portal publik untuk edukasi
            kebakaran dan pelaporan APAR rusak.
          </p>
        </section>

        <section className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Fitur Utama</h2>
          <ul className="space-y-3">
            {[
              { label: 'Inventaris APAR Digital', desc: 'Kelola data APAR dengan status lifecycle lengkap' },
              { label: 'Inspeksi Terstandar', desc: 'Checklist inspeksi digital dengan riwayat tersimpan' },
              { label: 'Peta Lokasi Interaktif', desc: 'Temukan APAR terdekat di peta gedung' },
              { label: 'Pelaporan Publik', desc: 'Laporkan APAR rusak tanpa perlu login' },
              { label: 'Edukasi & Simulasi', desc: 'Materi pencegahan kebakaran dan panduan evakuasi' },
              { label: 'Dashboard Monitoring', desc: 'Pantau kondisi APAR secara real-time' },
            ].map((item) => (
              <li key={item.label} className="flex items-start gap-3">
                <svg className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-gray-900">{item.label}</p>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {['Java 17', 'Spring Boot 3.2', 'Spring Security', 'JWT', 'React 18', 'Vite 5', 'Leaflet.js', 'MySQL', 'H2', 'Tailwind CSS'].map((tech) => (
              <span key={tech} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-8 text-center">
        <Link to="/" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          &larr; Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}

export default Tentang
