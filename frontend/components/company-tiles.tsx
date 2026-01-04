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
import { doc, getDoc } from "firebase/firestore"

interface Company {
  name: string
  sector: string
  score: number
  rating: "Positive" | "Mixed" | "Negative"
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
          .filter((c: any) => c.name !== "Mock Company")
          .sort((a: any, b: any) => (b.timestamp || 0) - (a.timestamp || 0))

        const preparedHistory = validHistory.map((h: any) => ({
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
  const fetchMissingData = async (items: any[]) => {
    const results = await Promise.all(items.map(async (item) => {
      if (!item.isPlaceholder) return item;

      const companyName = item.name;
      const meta = DEFAULT_METADATA[companyName] || {};

      try {
        const companyId = companyName.toLowerCase().replace(/ /g, '-')
        const docRef = doc(db, 'companies', companyId)
        const docSnap = await getDoc(docRef)

        if (docSnap.exists()) {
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
        // Ignore error, fallback below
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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 h-full">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="rounded-2xl animate-pulse bg-white/5 border border-white/5" />
      ))}
    </div>
  )

  return (
    <div className="w-full">
      {/* Grid: 4 cols on large screens, 2 on smaller. Fills available height */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {companies.map((company, index) => (
          <Link
            key={index}
            href={`/company/${encodeURIComponent(company.name)}`}
            className="group relative h-full"
          >
            <SpotlightCard className="h-full rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-amber-500/40 transition-all duration-500 shadow-xl hover:shadow-[0_20px_50px_-20px_rgba(245,158,11,0.3)] flex flex-col group-hover:-translate-y-1">

              {/* Dynamic background glow */}


              {/* Subtle grid pattern overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:20px_20px] opacity-50" />

              {/* Header with Logo and Score */}
              <div className="relative p-4 flex justify-between items-start">
                <CompanyLogo
                  companyName={company.name}
                  size="lg"
                  className="relative z-10 group-hover:scale-110 transition-transform duration-500"
                />

                {/* Score Badge */}
                <div className={cn(
                  "relative z-10 transition-all duration-300 group-hover:scale-105",
                )}>
                  <div className={cn(
                    "px-3 py-1.5 rounded-xl border-2 backdrop-blur-md flex items-baseline gap-0.5 shadow-lg",
                    company.rating === 'Positive' ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400' :
                      company.rating === 'Negative' ? 'bg-rose-950/60 border-rose-500/40 text-rose-400' :
                        'bg-amber-950/60 border-amber-500/40 text-amber-400'
                  )}>
                    <span className="text-2xl font-black tracking-tight">{company.score}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">/100</span>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="px-4 pb-4 flex-1 flex flex-col relative z-20">
                {/* Company Name + Arrow */}
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-lg lg:text-xl font-display font-black text-white truncate tracking-tight">
                    {company.name}
                  </h4>
                  <ArrowRight className="w-5 h-5 text-amber-500 -translate-x-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 flex-shrink-0" />
                </div>

                {/* Sector */}
                <div className="flex items-center gap-1.5 mb-3">
                  <Globe className="w-3 h-3 text-slate-500" />
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                    {company.sector}
                  </p>
                </div>

                {/* Description */}
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 font-medium group-hover:text-slate-300 transition-colors flex-1">
                  {company.description}
                </p>

                {/* Tags - Always at bottom */}
                {company.tags && company.tags.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-white/5 flex flex-wrap gap-1.5">
                    {company.tags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="text-[10px] font-bold tracking-wide px-2.5 py-1 rounded-lg bg-gradient-to-r from-white/5 to-white/[0.02] text-slate-400 border border-white/10 group-hover:border-amber-500/20 group-hover:text-slate-200 transition-all duration-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

            </SpotlightCard>
          </Link>
        ))}
      </div>
    </div>
  )
}
