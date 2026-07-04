import React, { useState, useEffect } from 'react'
import { educationService } from '../../services/api'

const categories = [
  { value: '', label: 'Semua', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
  { value: 'ELECTRICAL_FIRE', label: 'Kebakaran Listrik', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { value: 'KITCHEN_FIRE', label: 'Kebakaran Dapur', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { value: 'VEHICLE_FIRE', label: 'Kebakaran Kendaraan', icon: 'M8 7h12m0 0l-3-3m3 3l-3 3m0 6H5m0 0l3 3m-3-3l3-3' },
  { value: 'APAR_USAGE', label: 'Penggunaan APAR', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { value: 'EVACUATION_ROUTE', label: 'Jalur Evakuasi', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
]

function EdukasiKebakaran() {
  const [articles, setArticles] = useState([])
  const [category, setCategory] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    educationService.getArticles(category || undefined)
      .then((res) => setArticles(res.data.data || []))
      .finally(() => setLoading(false))
  }, [category])

  if (selected) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={() => setSelected(null)}
          className="text-primary-600 hover:text-primary-700 text-sm font-medium mb-4 inline-flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali
        </button>
        <div className="card">
          <div className="mb-4">
            <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">{selected.category?.replace(/_/g, ' ')}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{selected.title}</h1>
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
            {selected.content}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Edukasi Kebakaran</h1>
        <p className="text-gray-500 mt-1">Pelajari pencegahan dan penanganan kebakaran.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((c) => (
          <button
            key={c.value}
            onClick={() => { setCategory(c.value); setSelected(null) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              category === c.value
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((a) => (
            <div
              key={a.id}
              onClick={() => setSelected(a)}
              className="card hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded mb-2 inline-block">
                    {a.category?.replace(/_/g, ' ')}
                  </span>
                  <h3 className="font-semibold text-gray-900 mb-1">{a.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{a.content?.substring(0, 120)}...</p>
                </div>
                <svg className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
          {articles.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              Belum ada artikel untuk kategori ini.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default EdukasiKebakaran
