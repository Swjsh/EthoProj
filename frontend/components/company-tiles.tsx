"use client"

import { useState, useEffect } from "react"
import { Globe } from "lucide-react"
import { CompanyLogo } from "./company-logo"
import Link from "next/link"
import SpotlightCard from "./visuals/SpotlightCard"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import { applyFrameworkWeights } from "@/lib/scoring"
import { EthicalFramework } from "@/lib/ethics"
import { db } from "@/lib/firebase"
import { doc, getDoc, Firestore } from "firebase/firestore"

interface CompanyHistoryItem extends Partial<Company> {
  timestamp?: number
}

interface Company {
  name: string
  sector: string
  score: number
  rating: string
  description: string
  tags: string[]
  domain: string
  timestamp?: number
}

// Curated default companies with "Premium" metadata for the landing page
const DEFAULT_METADATA: Record<string, Partial<Company>> = {
  "Patagonia": {
    sector: "Apparel & Gear",
    description: "Industry leader in environmental stewardship and supply chain transparency.",
    tags: ["Sustainable", "Fair Labor", "Activism"]
  },
  "Tesla": {
    sector: "Automotive & Energy",
    description: "Accelerating the world's transition to sustainable energy with EVs.",
    tags: ["Green Tech", "Innovation", "Disruption"]
  },
  "Apple": {
    sector: "Consumer Electronics",
    description: "Focus on privacy and carbon neutrality by 2030 across all products.",
    tags: ["Privacy", "Tech", "Supply Chain"]
  },
  "Nestle": {
    sector: "Food & Beverage",
    description: "Global food giant facing scrutiny over water usage and formula marketing.",
    tags: ["Conglomerate", "Water Rights", "Health"]
  },
  "Starbucks": {
    sector: "Coffee & Retail",
    description: "World's largest coffeehouse chain with complex labor relation challenges.",
    tags: ["Labor Rights", "Sourcing", "Retail"]
  },
  "Nike": {
    sector: "Apparel & Footwear",
    description: "Major athletic brand focused on innovation and supplier responsibility.",
    tags: ["Athletics", "Labor", "Global"]
  },
  "Microsoft": {
    sector: "Technology & Cloud",
    description: "Tech giant committed to becoming carbon negative by 2030.",
    tags: ["Carbon Negative", "AI Ethics", "Enterprise"]
  },
  "Amazon": {
    sector: "E-Commerce & Cloud",
    description: "Dominant online retailer with mixed reports on worker conditions.",
    tags: ["Logistics", "Labor", "Monopoly"]
  }
}

const DEFAULT_COMPANIES = Object.keys(DEFAULT_METADATA)

export function CompanyTiles() {
  const { history, user } = useAuth()
  const [companies, setCompanies] = useState<Company[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentFramework, setCurrentFramework] = useState<EthicalFramework>('balanced')

  // Load current framework from localStorage
  useEffect(() => {
    const savedFramework = localStorage.getItem('ethoscan_framework') as EthicalFramework
    if (savedFramework) {
      setCurrentFramework(savedFramework)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        const validHistory = history
          .filter((c: CompanyHistoryItem) => c.name !== "Mock Company")
          .sort((a: CompanyHistoryItem, b: CompanyHistoryItem) => (b.timestamp || 0) - (a.timestamp || 0))

        const preparedHistory = validHistory.map((h: CompanyHistoryItem) => ({
          ...h,
          isPlaceholder: !h.score || !h.tags || h.tags.length < 3
        }))

        if (preparedHistory.length > 0) {
          const validCompanies = await fetchMissingData(preparedHistory)
          setCompanies(validCompanies as Company[])

          // Cache warming: Pre-load recent companies into cache for faster access
          // This runs in background without blocking UI
          setTimeout(() => {
            const warmCompanies = validCompanies
              .filter(c => c.name && c.name.trim().length > 0)
              .slice(0, 3)
              .map(c => ({ name: c.name! }))
            warmCompanyCache(warmCompanies)
          }, 1000)
        } else {
          // Check if this is a fresh start (no history at all) vs cleared history
          const hasStoredHistory = localStorage.getItem('ethoscan_history')
          const wasCacheCleared = localStorage.getItem('ethoscan_cache_cleared')

          if (history.length === 0 && !hasStoredHistory && !wasCacheCleared) {
            // Fresh start - show default companies for premium first impression
            const defaultItems = DEFAULT_COMPANIES.map(name => ({
              name,
              isPlaceholder: true
            }))
            const defaultCompanies = await fetchMissingData(defaultItems)
            setCompanies(defaultCompanies as Company[])

            // Cache warming for default companies
            setTimeout(() => {
              const warmCompanies = defaultCompanies
                .filter(c => c.name && c.name.trim().length > 0)
                .slice(0, 2)
                .map(c => ({ name: c.name! }))
              warmCompanyCache(warmCompanies)
            }, 1500)
          } else {
            // History was cleared or is empty - show empty state
            setCompanies([])
          }
        }
        setIsLoading(false)

      } catch (e) {
        setCompanies([])
        setIsLoading(false)
      }
    }

    loadData()
  }, [history])

  // Cache warming function for recent/default companies
  const warmCompanyCache = async (companies: Array<{ name: string }>) => {
    for (const company of companies) {
      try {
        if (!company.name) continue

        // Trigger cache warming in background
        const cacheKey = `${company.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`

        // Check if already cached
        const cached = localStorage.getItem(`cache_${cacheKey}`)
        if (cached) {
          const entry = JSON.parse(cached)
          const age = Date.now() - entry.timestamp
          // Skip if cache is fresh (< 1 hour)
          if (age < 60 * 60 * 1000) {
            continue
          }
        }

        // Warm cache in background
        const params = new URLSearchParams()
        if (currentFramework !== 'balanced') params.append('framework', currentFramework)

        fetch(`/api/analyze?${params.toString()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ company_name: company.name }),
          priority: 'low' // Low priority for background requests
        }).catch(() => {
          // Silently fail - cache warming should not show errors
          console.log(`[CACHE WARM] Background warm for ${company.name}`)
        })

      } catch (e) {
        // Silent fail for cache warming
        console.log(`[CACHE WARM] Failed for ${company.name}`)
      }
    }
  }

  // Helper to fetch data for placeholder items
  const fetchMissingData = async (items: (Partial<Company> & { isPlaceholder?: boolean })[]) => {
    const results = await Promise.all(items.map(async (item) => {
      if (!item.isPlaceholder) return item;

      const companyName = item.name || "Unknown";
      const meta = DEFAULT_METADATA[companyName] || {};

      // If Firebase is not available, immediately return metadata fallback
      // This prevents the "Firestore is not initialized" error from appearing
      if (!db) {
        return {
          name: companyName,
          sector: meta.sector || "Unknown",
          score: 50,
          rating: "Mixed",
          description: meta.description || "Ethical details unavailable.",
          tags: meta.tags || [],
          domain: `${companyName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`
        };
      }

      try {
        const companyId = companyName.toLowerCase().replace(/ /g, '-')
        const docRef = doc(db as Firestore, 'companies', companyId)
        const docSnap = await getDoc(docRef)

        if (docSnap.exists()) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = docSnap.data() as any

          // Apply framework weights to the score
          let displayScore = data.overall_score || 50
          if (data.ethics_breakdown && currentFramework !== 'balanced') {
            const weighted = applyFrameworkWeights(data, currentFramework)
            displayScore = weighted.overall_score
          }

          return {
            name: data.company_name || companyName,
            sector: meta.sector || data.sector || "Uncategorized",
            score: displayScore,
            rating: data.overall_ethics_rating || "Mixed",
            description: meta.description || data.short_summary || data.headline_verdict || "Analysis available.",
            tags: (data.ethics_tags && data.ethics_tags.length > 0) ? data.ethics_tags : (meta.tags || []),
            domain: `${companyName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`
          }
        }
      } catch (e) {
        // Silently handle Firestore errors and fall back to metadata
        // This prevents console errors from breaking the UI
      }

      // Fallback to metadata
      return {
        name: companyName,
        sector: meta.sector || "Unknown",
        score: 50,
        rating: "Mixed",
        description: meta.description || "Ethical details unavailable.",
        tags: meta.tags || [],
        domain: `${companyName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`
      }
    }));
    return results;
  }


  if (isLoading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="rounded-2xl animate-pulse bg-white/5 border border-white/5 h-[240px]" />
      ))}
    </div>
  )

  // Show empty state when no companies to display
  if (companies.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
            <div className="text-2xl">🗑️</div>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Cache Cleared</h3>
          <p className="text-sm text-slate-400">All reports have been removed. Start fresh with a new search.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* Grid: 1 row with 4 columns for rectangular tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {companies.map((company, index) => (
          <Link
            key={index}
            href={`/company/${encodeURIComponent(company.name)}`}
            className="group relative"
          >
            <SpotlightCard className="h-[200px] rounded-lg overflow-hidden bg-slate-950 border border-white/10 hover:border-amber-500/40 transition-all duration-500 shadow-xl hover:shadow-[0_20px_50px_-20px_rgba(245,158,11,0.3)] flex flex-col group-hover:-translate-y-1">

              {/* Subtle background glow */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-amber-500/5 to-transparent" />
              </div>

              {/* Grid pattern overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] opacity-60" />

              {/* Header Section: Logo and Score - Distinct Header */}
              <div className="relative bg-[#0B0F17] border-b border-white/10 h-[64px] flex items-center shadow-sm">
                <div className="px-5 w-full flex justify-between items-center">
                  <CompanyLogo
                    companyName={company.name}
                    size="md"
                    className="relative z-10 group-hover:scale-105 transition-transform duration-500 shadow-sm"
                  />

                  {/* Score Badge */}
                  <div
                    className={cn(
                      "relative z-10 flex items-center gap-3",
                    )}
                    title="Experimental Metric: AI-generated estimation based on public data."
                  >
                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/5">
                      {/* Colored Dot */}
                      <div className={cn(
                        "w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]",
                        company.rating === 'Positive' ? 'bg-emerald-500 shadow-emerald-500/50' :
                          company.rating === 'Negative' ? 'bg-rose-500 shadow-rose-500/50' :
                            'bg-amber-500 shadow-amber-500/50'
                      )} />

                      {/* Score Number */}
                      <span className={cn(
                        "text-lg font-black tracking-tight leading-none font-mono",
                        company.rating === 'Positive' ? 'text-emerald-400' :
                          company.rating === 'Negative' ? 'text-rose-400' :
                            'text-amber-400'
                      )}>{company.score}</span>
                    </div>

                    {/* Label */}
                    <span className="hidden sm:block text-[9px] font-bold uppercase tracking-wider text-slate-500 leading-none pt-0.5 text-right">
                      Ethical<br />Score
                    </span>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="px-5 py-4 flex-1 flex flex-col relative z-20">
                {/* Company Name */}
                <h4 className="text-xl font-display font-bold text-white mb-2 tracking-tight group-hover:text-amber-400 transition-colors">
                  {company.name}
                </h4>

                {/* Sector Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1 rounded-md bg-white/5 border border-white/10 group-hover:border-amber-500/20 transition-colors">
                    <Globe className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {company.sector}
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 font-medium group-hover:text-slate-300 transition-colors mt-auto">
                  {company.description}
                </p>
              </div>

            </SpotlightCard>
          </Link>
        ))}
      </div>
    </div>
  )
}
