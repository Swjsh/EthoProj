"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, Sparkles, TrendingUp } from "lucide-react"
import { DeepDiveModal } from "./DeepDiveModal"
import { FrameworkSelector } from "./framework-selector"
import { EthicalFramework } from "@/lib/ethics"
import { CHANNEL_CONFIGS } from "@/lib/search-data"
import { useAuth } from "@/context/AuthContext"

export function SearchBar() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [enabledPhases, setEnabledPhases] = useState<string[]>(() => Object.keys(CHANNEL_CONFIGS))
  const [journalismSources, setJournalismSources] = useState<string[]>(() => Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources.map(s => s.id)))
  const [framework, setFramework] = useState<EthicalFramework>('balanced')

  // Ref for pre-warm timeout
  const preWarmTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load saved preferences on mount
  useEffect(() => {
    const savedFramework = localStorage.getItem('ethoscan_framework') as EthicalFramework || 'balanced'
    const savedPhases = localStorage.getItem('ethoscan_phases')
    const savedSources = localStorage.getItem('ethoscan_journalism_sources')


    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFramework(savedFramework)
    if (savedPhases) setEnabledPhases(JSON.parse(savedPhases))
    if (savedSources) setJournalismSources(JSON.parse(savedSources))
  }, [])

  // Use centralized Auth Context for history
  const { addToHistory } = useAuth()

  const handleSourcesChange = (sources: string[]) => {
    setJournalismSources(sources)
    localStorage.setItem('ethoscan_journalism_sources', JSON.stringify(sources))

    // Derive phases from sources: if a channel has any source active, the channel phase is active
    const newPhases: string[] = []
    Object.values(CHANNEL_CONFIGS).forEach(channel => {
      const hasSource = channel.sources.some(s => sources.includes(s.id))
      if (hasSource) newPhases.push(channel.id)
    })
    setEnabledPhases(newPhases)
    localStorage.setItem('ethoscan_phases', JSON.stringify(newPhases))
  }

  const handleReset = () => {
    // Default: Everything ON
    const allChannelIds = Object.keys(CHANNEL_CONFIGS)
    const allSourceIds = Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources.map(s => s.id))

    setEnabledPhases(allChannelIds)
    setJournalismSources(allSourceIds)

    localStorage.setItem('ethoscan_phases', JSON.stringify(allChannelIds))
    localStorage.setItem('ethoscan_journalism_sources', JSON.stringify(allSourceIds))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      // History is added by the company page AFTER analysis completes with full data
      // This prevents duplicate/incomplete entries

      const params = new URLSearchParams()
      if (enabledPhases.length > 0) params.append('phases', enabledPhases.join(","))
      if (journalismSources.length > 0) params.append('journalism_sources', journalismSources.join(","))
      if (framework !== 'balanced') params.append('framework', framework)

      const queryString = params.toString() ? `?${params.toString()}` : ""

      // Pre-warm cache for the search query before navigation
      preWarmCache(query.trim())

      router.push(`/company/${encodeURIComponent(query)}${queryString}`)
    }
  }

  // Cache pre-warming for search queries
  const preWarmCache = async (companyName: string) => {
    try {
      const cacheKey = `${companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`

      // Check if already cached
      const cached = localStorage.getItem(`cache_${cacheKey}`)
      if (cached) {
        const entry = JSON.parse(cached)
        const age = Date.now() - entry.timestamp
        // Skip if cache is fresh (< 30 minutes)
        if (age < 30 * 60 * 1000) {
          console.log(`[PRE-WARM] Cache already fresh for ${companyName}`)
          return
        }
      }

      // Pre-warm cache in background
      const params = new URLSearchParams()
      if (framework !== 'balanced') params.append('framework', framework)

      console.log(`[PRE-WARM] Starting cache warm for ${companyName}`)
      fetch(`/api/analyze?${params.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_name: companyName }),
        priority: 'low'
      }).then(async (res) => {
        if (res.ok) {
          console.log(`[PRE-WARM] Success for ${companyName}`)
        }
      }).catch(() => {
        console.log(`[PRE-WARM] Failed for ${companyName}`)
      })

    } catch (e) {
      console.log(`[PRE-WARM] Error for ${companyName}:`, e)
    }
  }

  // Pre-warm cache when user hovers over search suggestions
  const handleSuggestionHover = (companyName: string) => {
    // Debounce to avoid excessive requests
    if (preWarmTimeoutRef.current) {
      clearTimeout(preWarmTimeoutRef.current)
    }

    preWarmTimeoutRef.current = setTimeout(() => {
      preWarmCache(companyName)
    }, 300)
  }

  return (
    <div className="relative w-full flex flex-col xl:flex-row xl:items-center gap-6">
      <div className="flex-1">
        <form onSubmit={handleSubmit} className="relative">
          <div
            className={`
            relative glass-card rounded-2xl p-1 transition-all duration-500 transform
            ${isFocused ? "ring-2 ring-amber-500/50 premium-glow scale-[1.01]" : "hover:ring-1 hover:ring-white/10"}
          `}
          >
            {isFocused && (
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-500/20 via-amber-600/20 to-amber-500/20 blur-xl -z-10 animate-pulse" />
            )}

            <div className="relative flex items-center gap-3 px-4 py-1">
              <div className={`transition-all duration-300 ${isFocused ? "scale-110" : ""}`}>
                <Search className={`w-5 h-5 transition-colors ${isFocused ? "text-amber-500" : "text-slate-500"}`} />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Search any company or brand..."
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent border-none outline-none text-base py-3 placeholder:text-slate-600 font-medium tracking-tight"
              />



              <button
                type="submit"
                disabled={!query.trim()}
                className="group relative px-6 py-3 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-xl font-bold hover:from-amber-600 hover:via-amber-700 hover:to-amber-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 active:scale-95 shadow-xl shadow-amber-500/30 flex items-center gap-2 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <Sparkles className="w-4 h-4 relative z-10 group-hover:rotate-12 transition-transform" />
                <span className="relative z-10">Analyze</span>
              </button>
            </div>
          </div>

          {isFocused && <div className="absolute inset-0 shimmer-effect rounded-2xl pointer-events-none opacity-50" />}
        </form>
      </div>

      <div className="flex-shrink-0 flex items-center justify-end gap-3">

        <DeepDiveModal
          enabledPhases={enabledPhases}
          selectedSources={journalismSources}
          onPhaseToggle={() => { }} // No-op, driven by sources now
          onSourcesChange={handleSourcesChange}
          onReset={handleReset}
        />
      </div>


    </div>
  )
}
