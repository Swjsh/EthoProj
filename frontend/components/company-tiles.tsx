"use client"

import { useState, useEffect } from "react"
import { ArrowRight, Globe } from "lucide-react"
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
        } else {
          // If no history, show default companies for a premium first impression
          const defaultItems = DEFAULT_COMPANIES.map(name => ({
            name,
            isPlaceholder: true
          }))
          const defaultCompanies = await fetchMissingData(defaultItems)
          setCompanies(defaultCompanies as Company[])
        }
        setIsLoading(false)

      } catch (e) {
        setCompanies([])
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [history])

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
            <SpotlightCard className="h-[260px] rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-slate-900/95 border border-white/10 hover:border-amber-500/40 transition-all duration-500 shadow-xl hover:shadow-[0_20px_50px_-20px_rgba(245,158,11,0.3)] flex flex-col group-hover:-translate-y-1 backdrop-blur-md">

              {/* Subtle background glow */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-amber-500/5 to-transparent" />
              </div>

              {/* Grid pattern overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] opacity-60" />

              {/* Top section: Logo and Score */}
              <div className="relative p-4 flex justify-between items-start">
                <CompanyLogo
                  companyName={company.name}
                  size="lg"
                  className="relative z-10 group-hover:scale-110 transition-transform duration-500"
                />

                {/* Score Badge */}
                <div
                  className={cn(
                    "relative z-10 transition-all duration-300 group-hover:scale-105 cursor-help",
                  )}
                  title="Experimental Metric: AI-generated estimation based on public data."
                >
                  <div className={cn(
                    "px-3 py-1.5 rounded-xl border backdrop-blur-xl flex items-baseline gap-1",
                    company.rating === 'Positive' ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' :
                      company.rating === 'Negative' ? 'bg-rose-500/15 border-rose-500/30 text-rose-400' :
                        'bg-amber-500/15 border-amber-500/30 text-amber-400'
                  )}>
                    <span className="text-xl font-black tracking-tight leading-none">{company.score}</span>
                    <span className="text-[9px] uppercase font-bold tracking-wider opacity-60">/100</span>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="px-4 pb-4 flex-1 flex flex-col relative z-20">
                {/* Company Name */}
                <h4 className="text-lg font-display font-black text-white mb-1.5 tracking-tight group-hover:text-amber-500 transition-colors">
                  {company.name}
                </h4>

                {/* Sector Badge */}
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="p-1 rounded-md bg-white/5 border border-white/10 group-hover:border-amber-500/20 transition-colors">
                    <Globe className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {company.sector}
                  </p>
                </div>

                {/* Description */}
                <p className="text-[13px] text-slate-400 leading-relaxed line-clamp-2 font-medium group-hover:text-slate-300 transition-colors mb-3">
                  {company.description}
                </p>

                {/* Tags */}
                {company.tags && company.tags.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-1.5">
                    {company.tags.slice(0, 2).map((tag, i) => (
                      <span key={i} className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg bg-white/5 text-slate-400 border border-white/5 group-hover:border-amber-500/10 group-hover:text-slate-300 transition-all duration-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Arrow indicator on hover */}
                <div className="mt-2 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className="w-4 h-4 text-amber-500 translate-x-1 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>

            </SpotlightCard>
          </Link>
        ))}
      </div>
    </div>
  )
}
