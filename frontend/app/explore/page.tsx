"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { SearchBar } from "@/components/search-bar"
import { CompanyTiles } from "@/components/company-tiles"
import HeroParticle from "@/components/visuals/HeroParticle"
import { EnhancedOnboardingTour } from "@/components/EnhancedOnboardingTour"
import { useAuth } from "@/context/AuthContext"
import { Trash2, AlertTriangle, X } from "lucide-react"
import { useEffect } from "react"


export default function Home() {
  const { clearHistory } = useAuth()
  const [isClearing, setIsClearing] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [isTourOpen, setIsTourOpen] = useState(false)

  const handleClearCache = async () => {
    if (isClearing) return
    setIsClearing(true)
    try {
      // Set marker BEFORE clearing history to ensure child components see it during re-render
      localStorage.setItem('ethoscan_cache_cleared', 'true')

      await clearHistory()
      // Also clear any other localStorage keys used by the app
      localStorage.removeItem('ethoscan_recent_searches')
      localStorage.removeItem('ethoscan_phases')
      localStorage.removeItem('ethoscan_framework')
      localStorage.removeItem('ethoscan_journalism_sources')

      // Set flag to force fresh analysis on next search (bypasses server cache)
      sessionStorage.setItem('ethoscan_force_refresh', 'true')
      window.dispatchEvent(new Event('storage'))
      setShowClearConfirm(false)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-background" style={{ overscrollBehavior: 'none', touchAction: 'none' }}>
      <EnhancedOnboardingTour isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
      <div className="fixed inset-0 z-0">
        <HeroParticle showContent={false} />
      </div>
      <div className="relative z-10 flex flex-col h-full w-full">
        {/* Header */}
        <header className="border-b border-white/5 backdrop-blur-xl bg-black/20 flex-shrink-0">
          <div className="container mx-auto px-4 lg:px-6 py-2 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="text-lg font-display font-black tracking-tighter flex items-center gap-1">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600">Etho</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600">Scan</span>
              </div>
            </Link>

            {/* Clear Cache Button */}
            <button
              onClick={() => setShowClearConfirm(true)}
              disabled={isClearing}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Clear all cached reports and start fresh"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isClearing ? 'Clearing...' : 'Clear Cache'}</span>
            </button>
          </div>
        </header>

        {/* Main Content - fills remaining space */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {/* Title + Search Section */}
          <section className="container mx-auto px-4 lg:px-6 pt-4 lg:pt-6 pb-2 relative z-50 flex-shrink-0">
            <div className="max-w-7xl mx-auto">
              <div className="mb-3 lg:mb-4">
                <h2 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-black leading-[0.95] tracking-tight mb-1 lg:mb-2 text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-purple-500 to-indigo-500">
                  Corporate Ethics, Illuminated
                </h2>
                <p className="text-sm lg:text-base text-slate-400 leading-relaxed font-medium whitespace-nowrap">
                  Real-time ethics intelligence powered by comprehensive data and verified research
                </p>
              </div>

              <Suspense fallback={<div className="h-10" />}>
                <SearchBar />
              </Suspense>
            </div>
          </section>

          {/* Company Tiles Section - takes remaining space */}
          <section className="container mx-auto px-4 lg:px-6 py-2 flex-1 min-h-0">
            <div className="max-w-7xl mx-auto h-full">
              <Suspense fallback={<div className="h-full" />}>
                <CompanyTiles />
              </Suspense>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/5 backdrop-blur-xl bg-black/20 flex-shrink-0">
          <div className="container mx-auto px-4 lg:px-6 py-1.5">
            <div className="flex flex-col md:flex-row items-center justify-between gap-2">
              <p className="text-xs text-slate-500">© 2025 EthoScan Demo • AI-Generated • Not Financial Advice</p>
              <div className="flex items-center gap-4 lg:gap-6">
                <span className="text-xs text-slate-600 cursor-help" title="Logos are property of their respective owners">Fair Use</span>
                <span className="text-xs text-slate-600 cursor-help" title="Data sourced from simulated datasets and AI inference">Data Methodology</span>
                <Link href="/explore" className="text-xs text-slate-500 hover:text-white transition-colors">
                  Privacy
                </Link>
                <Link href="/explore" className="text-xs text-slate-500 hover:text-white transition-colors">
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Clear Cache Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl border border-white/10 shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Clear All Cache?</h3>
            </div>

            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              This will delete all your saved reports, search history, and analysis preferences. This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleClearCache}
                disabled={isClearing}
                className="flex-1 px-4 py-2.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isClearing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Clearing...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Clear Cache
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
