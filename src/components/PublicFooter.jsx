import React from 'react'

function PublicFooter() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white font-semibold mb-3">SIAGA-APAR</h3>
            <p className="text-sm leading-relaxed">
              Sistem Inventaris, Inspeksi, dan Edukasi APAR untuk meningkatkan keselamatan kebakaran di lingkungan gedung.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3">Navigasi</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/lokasi-apar" className="hover:text-white transition-colors">Lokasi APAR</a></li>
              <li><a href="/edukasi" className="hover:text-white transition-colors">Edukasi Kebakaran</a></li>
              <li><a href="/simulasi-evakuasi" className="hover:text-white transition-colors">Simulasi Evakuasi</a></li>
              <li><a href="/lapor-apar" className="hover:text-white transition-colors">Lapor APAR Rusak</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3">Kontak</h3>
            <p className="text-sm leading-relaxed">
              Laporkan masalah atau beri masukan melalui halaman Lapor APAR atau hubungi admin gedung Anda.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} SIAGA-APAR. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default PublicFooter
