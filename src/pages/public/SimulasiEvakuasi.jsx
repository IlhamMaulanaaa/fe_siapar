import React, { useState, useEffect } from 'react'
import { evacuationService } from '../../services/api'

const contexts = [
  { value: 'HOME', label: 'Rumah', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { value: 'SCHOOL', label: 'Sekolah', icon: 'M12 14l9-5-9-5-9 5 9 5zm0 7l-7-4v-5l7 4 7-4v5l-7 4z' },
  { value: 'OFFICE', label: 'Kantor', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
]

function SimulasiEvakuasi() {
  const [simulations, setSimulations] = useState([])
  const [context, setContext] = useState('')
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    if (context) {
      evacuationService.getSimulations(context)
        .then((res) => {
          setSimulations(res.data.data || [])
          setCurrentStep(0)
        })
    } else {
      setSimulations([])
    }
  }, [context])

  const step = simulations[currentStep]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Simulasi Evakuasi</h1>
        <p className="text-gray-500 mt-1">Panduan langkah demi langkah evakuasi saat kebakaran.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {contexts.map((c) => (
          <button
            key={c.value}
            onClick={() => { setContext(c.value); setCurrentStep(0) }}
            className={`px-5 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
              context === c.value
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={c.icon} />
            </svg>
            {c.label}
          </button>
        ))}
      </div>

      {!context && (
        <div className="text-center py-16">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-500">Pilih konteks lokasi untuk memulai simulasi evakuasi.</p>
        </div>
      )}

      {simulations.length > 0 && step && (
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xl font-bold">
              {currentStep + 1}
            </div>
            <div>
              <p className="text-sm text-gray-500">Langkah {currentStep + 1} dari {simulations.length}</p>
              <div className="w-32 h-1.5 bg-gray-200 rounded-full mt-1">
                <div
                  className="h-full bg-primary-600 rounded-full transition-all"
                  style={{ width: `${((currentStep + 1) / simulations.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-4">{step.stepTitle}</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">{step.stepDescription}</p>

          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <button
              disabled={currentStep === 0}
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium"
            >
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Sebelumnya
              </span>
            </button>

            {currentStep === simulations.length - 1 ? (
              <div className="text-center">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-green-600">Selesai</p>
              </div>
            ) : (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className="btn-primary text-sm"
              >
                <span className="flex items-center gap-1">
                  Selanjutnya
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SimulasiEvakuasi
