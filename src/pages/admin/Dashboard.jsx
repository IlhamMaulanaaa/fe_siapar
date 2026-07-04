import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { dashboardService } from '../../services/api'

function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [riskAnalyses, setRiskAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/admin/login')
      return
    }
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [summaryRes, riskRes] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getRiskAnalysis()
      ])
      setSummary(summaryRes.data.data)
      setRiskAnalyses(riskRes.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (level) => {
    if (level === 'Tinggi') return 'border-red-500 bg-red-50 text-red-800'
    if (level === 'Sedang') return 'border-orange-500 bg-orange-50 text-orange-800'
    return 'border-green-500 bg-green-50 text-green-800'
  }

  const getScoreColor = (score) => {
    if (score > 60) return 'text-red-600'
    if (score > 30) return 'text-orange-600'
    return 'text-green-600'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const stats = summary ? [
    { label: 'Total APAR', value: summary.totalApar, color: 'text-blue-600', bg: 'bg-blue-50', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { label: 'APAR Aktif', value: summary.activeApar, color: 'text-green-600', bg: 'bg-green-50', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'APAR Rusak', value: summary.damagedApar, color: 'text-red-600', bg: 'bg-red-50', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z' },
    { label: 'Mendekati Kadaluarsa', value: summary.nearExpiredApar, color: 'text-orange-600', bg: 'bg-orange-50', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Total Inspeksi', value: summary.totalInspections, color: 'text-purple-600', bg: 'bg-purple-50', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
    { label: 'Laporan Menunggu', value: summary.pendingReports, color: 'text-yellow-600', bg: 'bg-yellow-50', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ] : []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Ringkasan kondisi APAR secara real-time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <svg className={`w-6 h-6 ${stat.color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
              </svg>
            </div>
            <div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value ?? 0}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-xl font-bold text-gray-900">Analisis Risiko & Rekomendasi AI</h2>
          <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-700 rounded-full">Groq AI</span>
        </div>
        <p className="text-gray-500 text-sm mb-5">
          Rekomendasi otomatis dari <strong>Groq API (Mixtral 8x7B)</strong> berdasarkan kondisi APAR tiap gedung.
        </p>
        {riskAnalyses.length === 0 ? (
          <p className="text-gray-400 italic">Belum ada data analisis.</p>
        ) : (
          <div className="space-y-4">
            {riskAnalyses.map((item, idx) => (
              <div key={idx} className={`card border-l-4 ${getRiskColor(item.riskLevel)}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{item.buildingName}</h3>
                    <div className="flex gap-3 mt-1 text-sm text-gray-500">
                      <span>Total APAR: {item.totalApar}</span>
                      <span>Rusak/Expired: {item.damagedOrExpiredCount}</span>
                      <span>Mendekati Kadaluarsa: {item.nearExpiredCount}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${getScoreColor(item.score)}`}>{item.score}</p>
                    <p className="text-xs text-gray-500">Skor Risiko</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 border border-gray-100">
                  <p className="text-xs text-gray-400 mb-1 font-medium">REKOMENDASI AI (Groq API):</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{item.recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
