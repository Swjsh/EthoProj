"use client"

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useRef, useCallback, useMemo, Suspense } from 'react'
import {
  Shield, Activity, Users, Leaf, Gavel,
  ShoppingCart, Factory, BarChart3, AlertCircle,
  ArrowLeft, ArrowRight, ExternalLink, Check, Lightbulb,
  ShieldCheck, Download, Share2, History, RotateCw
} from "lucide-react"
import Link from "next/link"
import { CompanyLogo } from "@/components/company-logo"
import { useAuth } from "@/context/AuthContext"
import { db } from "@/lib/firebase"
import { doc, getDoc, Firestore, onSnapshot } from "firebase/firestore"
import { ExternalRatingsGrid } from "@/components/report/external-ratings-grid"
import { LiveRiskPanel } from "@/components/report/live-risk-panel"
import SpotlightCard from "@/components/visuals/SpotlightCard"
import { ReportLoadingScreen } from "@/components/ReportLoadingScreen"
import HeroParticle from "@/components/visuals/HeroParticle"
import { List2 } from "@/components/ui/list-2"
import { UnifiedFooter } from "@/components/LegalDisclaimer"
import { HeroReportSlide } from "@/components/HeroReportSlide"

// ═══════════════════════════════════════════════════════════════════════════
// EthoScan Premium Company Report Page
// ═══════════════════════════════════════════════════════════════════════════

interface EthicsBreakdown {
  rating: string
  score: number
  one_liner?: string
  verified_issues?: string
  severity?: number
  links?: Array<{ title: string; url: string }>
}

interface KeyEvidence {
  claim: string
  source_type: string
  source?: string
  source_url?: string
  human_impact?: string
  verification_status?: string
  image_url?: string
  severity?: number
  certainty?: number
}

interface EthicalDealBreaker {
  type: string
  evidence: string
  source_tier?: number
  score_cap: number
  human_impact: string
}

interface ConsumerRecommendation {
  verdict: 'avoid' | 'find_alternatives' | 'caution' | 'acceptable' | 'ethical_leader'
  emoji: string
  summary: string
  deal_breaker_override: boolean
  better_alternatives_exist: boolean
}

interface ExternalRating {
  score?: string | number
  status?: string
  rank?: number
  url?: string
}

interface ExternalRatings {
  cdp_climate?: ExternalRating
  cdp_water?: ExternalRating
  sbti?: ExternalRating
  know_the_chain?: ExternalRating
  chrb?: ExternalRating
  sp_global_esg?: ExternalRating
  b_corp?: ExternalRating
  just_capital?: ExternalRating
}

interface SummaryData {
  company: string
  company_name?: string
  sector?: string
  corporate_persona?: string
  overall_score: number
  overall_ethics_rating?: string
  ethics_confidence?: string
  reliability_score?: number
  headline_verdict?: string
  human_cost_summary?: string
  short_summary?: string
  risk_metrics?: {
    severity_impact: number
    evidence_strength: number
    sector_benchmark: number
  }
  category_scores?: Record<string, number>
  ethics_breakdown?: Record<string, EthicsBreakdown>
  verified_findings?: Array<{ claim: string; severity: number; date?: string; amount?: string }> | Record<string, unknown>
  key_evidence?: KeyEvidence[]
  key_findings?: string[]
  key_evidence_bullets?: string[]
  ethics_tags?: string[]
  controversies?: string[]
  unverified_leads?: string[]
  reddit_concerns?: string[]
  sources?: string[]
  sources_used?: {
    government: number
    court: number
    journalism: number
    reddit_leads: number
    official_government?: string[]
    legal_records?: string[]
    investigative_journalism?: string[]
  }
  verification_score?: number
  official_sources_count?: number
  ethics_timeline?: Array<{
    year: string
    event: string
    severity: number
    impact?: string
  }>
  ethical_deal_breakers?: EthicalDealBreaker[]
  consumer_recommendation?: ConsumerRecommendation
  external_ratings?: ExternalRatings
  is_template?: boolean
  _cache_timestamp?: string
  _cache_hit?: boolean
}

import { categoryConfig, categoryMapping, ratingToScore, getScoreStyle, getExternalScoreColor, Rating } from "@/lib/ethics"


export default function CompanyPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const phases = searchParams.get('phases')
  const framework = searchParams.get('framework')
  const companyName = typeof params?.name === 'string' ? decodeURIComponent(params.name) : ''

  const [data, setData] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeStatus, setAnalyzeStatus] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [minimumTimeMet, setMinimumTimeMet] = useState(false)
  const [showHeroSlide, setShowHeroSlide] = useState(false)
  const [heroSlideDismissed, setHeroSlideDismissed] = useState(false)

  const abortControllerRef = useRef<AbortController | null>(null)
  const isMountedRef = useRef(true)
  const minimumTimeRef = useRef<NodeJS.Timeout | null>(null)
  const heroSlideDismissedRef = useRef(false)

  // Stable report identity to prevent flickering
  const reportId = useMemo(() => {
    // Deterministic ID based on companyName
    let hash = 0;
    for (let i = 0; i < companyName.length; i++) {
      hash = ((hash << 5) - hash) + companyName.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash % 10000).toString().padStart(4, '0');
  }, [companyName]);

  const reportDate = useMemo(() => new Date().toLocaleDateString(), []);

  // Save to History using AuthContext
  const { user, addToHistory } = useAuth()

  // Optimized Cache-First Data Fetching with Background Refresh
  useEffect(() => {
    if (!companyName) return

    setLoading(true)
    setError(null)
    setMinimumTimeMet(false)
    // Reset hero slide state when company changes
    setShowHeroSlide(false)
    setHeroSlideDismissed(false)
    heroSlideDismissedRef.current = false

    // Enforce 10-second minimum loading time
    if (minimumTimeRef.current) {
      clearTimeout(minimumTimeRef.current)
    }
    minimumTimeRef.current = setTimeout(() => {
      setMinimumTimeMet(true)
    }, 10000)

    // Generate stable cache key
    const cacheKey = `${companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')}${phases ? '_' + phases : ''}${framework && framework !== 'balanced' ? '_' + framework : ''}`

    // Check local storage cache first (instant load)
    const checkLocalCache = () => {
      try {
        const cached = localStorage.getItem(`cache_${cacheKey}`)
        if (cached) {
          const entry = JSON.parse(cached)
          const age = Date.now() - entry.timestamp
          // Use cache if less than 1 hour old
          if (age < 60 * 60 * 1000) {
            console.log(`[FRONTEND CACHE] Using local cache for ${companyName} (${Math.floor(age / 1000)}s old)`)
            setData(entry.data)
            setLoading(false)
            // Show hero slide after cache load (if not already dismissed)
            setTimeout(() => {
              if (!heroSlideDismissedRef.current) {
                setShowHeroSlide(true)
              }
            }, 500)
            return true
          }
        }
      } catch (e) {
        console.warn('Local cache check failed:', e)
      }
      return false
    }

    // If we have fresh local cache, use it immediately
    if (checkLocalCache()) {
      // Still trigger background refresh for fresh data
      setTimeout(() => refreshData(true), 100)
      return
    }

    // Fetch with cache-first strategy
    const fetchCompanyData = async (isBackground = false) => {
      try {
        if (!isBackground) {
          setAnalyzing(true)
          setAnalyzeStatus(`Analyzing ${companyName}...`)
        }

        // Construct query params
        const params = new URLSearchParams()
        if (phases) params.append('phases', phases)
        if (framework && framework !== 'balanced') params.append('framework', framework)

        // Call our optimized API route
        const res = await fetch(`/api/analyze?${params.toString()}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Request-Type': isBackground ? 'background' : 'primary'
          },
          body: JSON.stringify({ company_name: companyName })
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error || `Analysis failed: ${res.statusText}`)
        }

        const resData = await res.json()

        // Save to local storage for instant future loads
        try {
          localStorage.setItem(`cache_${cacheKey}`, JSON.stringify({
            data: resData,
            timestamp: Date.now(),
            version: '1.0'
          }))
        } catch (e) {
          console.warn('Failed to save to local cache:', e)
        }

        if (!isBackground) {
          setData(resData)
          setAnalyzing(false)
          setLoading(false)
          // Show hero slide after data loads (if not already dismissed)
          setTimeout(() => {
            if (!heroSlideDismissedRef.current) {
              setShowHeroSlide(true)
            }
          }, 500)
        }

        // Return data for background processing
        return resData

      } catch (err: unknown) {
        console.error("Analysis Error:", err)
        const message = err instanceof Error ? err.message : "Failed to analyze company"

        if (!isBackground) {
          setError(message)
          setAnalyzing(false)
          setLoading(false)
        }

        return null
      }
    }

    // Background refresh function
    const refreshData = async (isBackground = false) => {
      await fetchCompanyData(isBackground)
    }

    // Initial fetch
    fetchCompanyData()

    // Set up periodic background refresh (every 5 minutes)
    const refreshInterval = setInterval(() => {
      refreshData(true)
    }, 5 * 60 * 1000)

    // Cleanup
    return () => {
      clearInterval(refreshInterval)
      if (minimumTimeRef.current) {
        clearTimeout(minimumTimeRef.current)
      }
    }
  }, [companyName, phases, framework])

  // Save to History for UX
  useEffect(() => {
    if (data && !loading && !analyzing && data.company_name) {
      // Use the most descriptive text available for the tile description
      const bestDescription = data.short_summary || data.headline_verdict || data.human_cost_summary || data.corporate_persona;

      addToHistory({
        name: data.company_name,
        score: data.overall_score,
        rating: data.overall_ethics_rating,
        sector: data.sector || 'Uncategorized',
        description: bestDescription,
        tags: data.ethics_tags || [],
      }).catch(console.error)
    }
  }, [data, loading, analyzing, addToHistory])

  // Reset hero slide state when data changes to prevent infinite loops
  useEffect(() => {
    if (!data) {
      setShowHeroSlide(false)
      setHeroSlideDismissed(false)
      heroSlideDismissedRef.current = false
    }
  }, [data])

  // ═══════════════════════════════════════════════════════════════════════════
  // Loading State
  // ═══════════════════════════════════════════════════════════════════════════
  if (loading || analyzing || !minimumTimeMet) {
    return (
      <ReportLoadingScreen
        message={analyzing ? `Analyzing ${companyName}` : `Scanning ${companyName}`}
        sources={[
          "News Sources",
          "Legal Records",
          "Environmental Data",
          "Labor Reports",
          "Financial Filings",
          "Government Records"
        ]}
        enforceMinimumTime={10000}
      />
    )
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Error State
  // ═══════════════════════════════════════════════════════════════════════════
  if (error || !data) {
    return (
      <div className="relative min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="fixed inset-0 z-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
        <div className="texture-overlay fixed inset-0 z-0 opacity-20" />

        <div className="relative z-10 glass-card rounded-3xl p-12 max-w-md border-white/5">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-display font-bold text-white mb-3">Analysis Unavailable</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            {error || 'The system could not retrieve the ethical footprint for this entity.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="w-full py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all"
          >
            Return to Terminal
          </button>
        </div>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Process Data
  // ═══════════════════════════════════════════════════════════════════════════
  const score = (data.overall_score !== undefined && data.overall_score !== null) ? data.overall_score : (data.overall_ethics_rating ? ratingToScore(data.overall_ethics_rating) : 50)
  const displayName = data.company || data.company_name || companyName
  const scoreStyle = getScoreStyle(score)

  const categoryData: Array<{ key: string; config: typeof categoryConfig[string]; score: number; rating: string; details: string }> = []

  if (data.ethics_breakdown) {
    Object.entries(data.ethics_breakdown).forEach(([apiKey, breakdown]) => {
      const catKey = categoryMapping[apiKey] || apiKey
      const config = categoryConfig[catKey]
      if (config) {
        categoryData.push({
          key: catKey,
          config,
          score: breakdown.score || ratingToScore(breakdown.rating),
          rating: breakdown.rating,
          details: (breakdown.one_liner as string) || breakdown.verified_issues || ''
        })
      }
    })
  }

  if (categoryData.length === 0 && data.category_scores) {
    Object.entries(data.category_scores).forEach(([apiKey, catScore]) => {
      const catKey = categoryMapping[apiKey] || apiKey
      const config = categoryConfig[catKey]
      if (config) {
        categoryData.push({
          key: catKey,
          config,
          score: catScore,
          rating: catScore >= 80 ? 'Positive' : catScore >= 60 ? 'Mostly Positive' : catScore >= 40 ? 'Mixed' : catScore >= 20 ? 'Mostly Negative' : 'Negative',
          details: ''
        })
      }
    })
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Main Render
  // ═══════════════════════════════════════════════════════════════════════════
  if (!data) return null

  // Show hero slide if data is loaded and hero slide is active
  if (showHeroSlide && data && !heroSlideDismissed) {
    // Extract key findings for the hero slide
    const keyFindings = data.key_findings ||
      data.key_evidence?.slice(0, 4).map(e => e.claim) ||
      data.controversies?.slice(0, 4) ||
      [data.short_summary || data.headline_verdict || `Analysis of ${companyName} completed with overall score of ${score}.`]

    return (
      <HeroReportSlide
        companyName={displayName}
        overallScore={score}
        keyFindings={keyFindings}
        sourcesData={{
          sources: data.sources,
          sources_used: data.sources_used
        }}
        onContinue={() => {
          // Prevent multiple calls
          if (heroSlideDismissedRef.current) return
          setHeroSlideDismissed(true)
          heroSlideDismissedRef.current = true
          setShowHeroSlide(false)
        }}
        onBack={() => {
          // Prevent multiple calls
          if (heroSlideDismissedRef.current) return
          setHeroSlideDismissed(true)
          heroSlideDismissedRef.current = true
          setShowHeroSlide(false)
          // Navigate back to explore
          window.location.href = '/explore'
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-500/30">
      <div className="fixed inset-0 z-0">
        <HeroParticle showContent={false} />
      </div>
      <div className="fixed inset-0 z-0 bg-[url('/grid.svg')] opacity-10" />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-transparent via-slate-950/60 to-slate-950 pointer-events-none" />

      {/* ═════════════════════════════════════════════════════════════════════
          CORPORATE MASTERPIECE HEADER
          Aligns company identity, score card, and actions in a clean, professional value-density layout.
      ═════════════════════════════════════════════════════════════════════ */}
      <header className="relative z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">

          {/* LEFT: IDENTITY & CONTEXT */}
          <div className="flex items-center gap-6">
            <Link
              href="/explore"
              className="group flex items-center gap-3 pr-4 pl-3 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all duration-300 shadow-lg shadow-black/20 hover:shadow-amber-500/20 active:scale-95"
            >
              <div className="p-1.5 rounded-lg bg-white/5 group-hover:bg-amber-500/20 transition-colors">
                <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors group-hover:-translate-x-0.5 transform" />
              </div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-white transition-colors">
                Terminal
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <CompanyLogo companyName={data.company_name || companyName} size="md" className="shadow-lg shadow-black/50" />
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-4xl font-display font-black text-white tracking-tight">
                    {displayName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    {data.sector && (
                      <span className="px-2.5 py-1 rounded text-xs font-bold uppercase tracking-widest bg-white/5 text-slate-400 border border-white/5">
                        {data.sector}
                      </span>
                    )}
                    {phases && !phases.includes('reddit') && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        🛡️ Bio-Filtered (No Social)
                      </span>
                    )}
                    {data.risk_metrics?.sector_benchmark && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" title={`Sector average score: ${data.risk_metrics.sector_benchmark}`}>
                        Peer Avg: {data.risk_metrics.sector_benchmark}
                      </span>
                    )}
                    {framework && framework !== 'balanced' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
                        <Gavel className="w-3 h-3" />
                        Lens: {framework}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-amber-500" />
                    EthoScan Verified
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>Report #{reportId}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>Updated {reportDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: SCORE CARD & ACTIONS */}
          <div className="flex items-center gap-8">
            <div className={`flex items-center gap-4 px-5 py-2 rounded-2xl border ${scoreStyle.bg} ${scoreStyle.border}`}>
              <div className="text-right">
                <div className="text-xs uppercase tracking-widest font-bold text-slate-500 mb-0.5">Ethical Score</div>
                <div className={`text-base font-bold ${scoreStyle.text}`}>{scoreStyle.label} rating</div>
              </div>
              <div className="h-12 w-[1px] bg-white/10" />
              <div className="flex flex-col items-center leading-none">
                <span className="text-4xl font-display font-black text-white">{score}</span>
                <span className="text-[10px] text-slate-500 font-bold">/100</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  alert("Link copied to clipboard! Ready to share with colleagues.")
                }}
                className="group p-3 rounded-xl bg-slate-900 border border-white/10 text-slate-400 hover:text-amber-500 hover:border-amber-500/30 transition-all flex items-center gap-2"
                title="Share Report"
              >
                <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-widest hidden md:block">Share</span>
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white text-slate-950 font-bold text-xs uppercase tracking-wide hover:bg-slate-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] group"
              >
                <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                PDF Report
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full px-8 py-10">

        {/* ═══════════════════════════════════════════════════════════════════
            UNIFIED EXECUTIVE DASHBOARD
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/40 mb-10 overflow-hidden shadow-2xl shadow-black/20">
          {/* ROW 1: Consumer Verdict & Ethics Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/5">
            {/* Consumer Verdict / Recommendation */}
            <div className="col-span-1 lg:col-span-2 p-8 flex items-start gap-6 group">
              <div className="text-5xl filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] group-hover:scale-110 transition-transform duration-500">
                {data.consumer_recommendation?.emoji || '⚖️'}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                  Consumer Verdict
                  <span className="w-1 h-1 rounded-full bg-slate-600" />
                  <span className="text-slate-600">AI Analysis</span>
                </div>
                <div className={`text-3xl font-black capitalize mb-3 tracking-tight ${data.consumer_recommendation?.verdict === 'avoid' ? 'text-rose-500' :
                  data.consumer_recommendation?.verdict === 'caution' ? 'text-amber-500' :
                    data.consumer_recommendation?.verdict ? 'text-emerald-500' : 'text-slate-600'
                  }`}>
                  {data.consumer_recommendation?.verdict?.replace('_', ' ') || (data.is_template ? 'Analysis Pending' : 'Review Findings')}
                </div>
                <p className="text-sm text-slate-400 leading-relaxed font-medium line-clamp-2 lg:line-clamp-3">
                  {data.consumer_recommendation?.summary || data.short_summary || data.headline_verdict || 'Analyzing behavioral patterns and verified records...'}
                </p>
              </div>
            </div>

            {/* Ethics Matrix (The 5 Core Pillars) */}
            <div className="col-span-1 lg:col-span-3 grid grid-cols-3 md:grid-cols-5">
              {[
                { id: 'labor_ethics' },
                { id: 'consumer_protection' },
                { id: 'communities' },
                { id: 'environment' },
                { id: 'lobbying_influence' }
              ].map((pill, idx) => {
                const item = (data.ethics_breakdown || {})[pill.id];
                const cfg = categoryConfig[pill.id] || { label: pill.id, color: '#94a3b8' };
                const pillarScore = item?.score ?? 50;
                const pillarStyle = getScoreStyle(pillarScore);

                return (
                  <div key={pill.id} className={`p-4 flex flex-col items-center justify-center text-center ${idx < 4 ? 'border-r border-white/5' : ''} hover:bg-white/5 transition-colors group cursor-default`}>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight mb-4 truncate w-full opacity-70 group-hover:opacity-100 transition-opacity">
                      {cfg.label.split(' ')[0]}
                    </div>
                    <div className={`text-2xl font-display font-black mb-2 ${pillarStyle.text} group-hover:scale-110 transition-transform`}>
                      {item ? item.score : '--'}
                    </div>
                    <div className={`text-[9px] font-mono font-bold uppercase tracking-wider opacity-60 group-hover:opacity-100 transition-opacity ${pillarStyle.text}`}>
                      {item ? pillarStyle.label : 'Pending'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* DIVIDER */}
          <div className="w-full h-px bg-white/5" />

          {/* ROW 2: Reliability, Sources & Action */}
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/5 bg-slate-950/30">
            {/* Reliability */}
            {data.reliability_score ? (
              <div className="p-6 flex items-center justify-between lg:justify-start gap-6 hover:bg-white/5 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                  <ShieldCheck className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Data Reliability</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-white tracking-tight">{data.reliability_score}%</span>
                    <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border ${data.reliability_score >= 80 ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                      data.reliability_score >= 60 ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' :
                        'text-orange-500 bg-orange-500/10 border-orange-500/20'
                      }`}>
                      {data.reliability_score >= 80 ? 'High Confidence' : data.reliability_score >= 60 ? 'Moderate' : 'Limited Data'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 flex items-center justify-between lg:justify-start gap-6 opacity-40">
                <div className="w-12 h-12 rounded-xl bg-slate-800/50 border border-white/5 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-1">Data Reliability</div>
                  <span className="text-sm text-slate-600 font-medium">Calculating...</span>
                </div>
              </div>
            )}

            {/* Sources */}
            <div className="p-6 flex items-center justify-around hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center">
                  <Gavel className="w-4 h-4 text-slate-400" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gov Records</div>
                  <div className="text-lg font-black text-white">
                    {data.official_sources_count ?? data.sources_used?.official_government?.length ?? 0} <span className="text-sm text-slate-500 font-medium">Verified</span>
                  </div>
                </div>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-slate-400" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sources</div>
                  <div className="text-lg font-black text-white">{data.sources?.length ?? 0} <span className="text-sm text-slate-500 font-medium">Total</span></div>
                </div>
              </div>
            </div>

            {/* Colleague Insight */}
            <div className="p-6 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent flex flex-col justify-center hover:from-amber-500/10 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  <Users className="w-3 h-3" /> Colleague Insight
                </span>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-xs text-slate-500 font-semibold leading-tight max-w-[180px]">
                  Report includes redacted sources for professional sharing.
                </p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`EthoScan Report for ${displayName}: ${score}/100 [${scoreStyle.label}]\nFull analysis: ${window.location.href}`)
                    alert("Formatted summary copied!")
                  }}
                  className="ml-auto flex-shrink-0 w-8 h-8 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 flex items-center justify-center border border-amber-500/20 transition-all hover:scale-105 active:scale-95"
                  title="Copy Summary"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
        <section className="mb-10">
          <h3 className="flex items-center gap-2 text-base font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">
            <Activity className="w-5 h-5 text-amber-500" />
            Visual Impact
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hero Selection Logic: ALWAYS use abstract imagery for legal safety (no faces) */}
            {(() => {
              // LEGAL CYA: Only use abstract/tech images - never scraped images that might contain faces
              // Using reliable placeholder service as fallback for Unsplash
              const abstractImages = [
                "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80", // Tech chip/circuit
                "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80", // Data visualization
                "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80", // Network globe
                "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80", // Cyber security
                "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&w=1200&q=80", // Abstract code
                "https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1200&q=80", // Digital network
                "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80", // AI brain visualization
                "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80", // Server room
                "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80", // Analytics dashboard
                "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80", // Cyber grid
                "https://images.unsplash.com/photo-1531297461136-82lw9z2x3b89?auto=format&fit=crop&w=1200&q=80", // AI chip
                "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1200&q=80", // Tech lab
              ];

              // Fallback gradient colors if images fail
              const fallbackGradients = [
                "from-slate-800 to-slate-950",
                "from-slate-900 to-slate-950",
                "from-amber-900 to-slate-950",
                "from-emerald-900 to-slate-950",
                "from-blue-900 to-slate-950"
              ];

              const evidence = data.key_evidence || [];

              // Only show items if we have real evidence
              const displayItems: (KeyEvidence & { _displayImage?: string; _isAbstractVisual?: boolean })[] = evidence.slice(0, 2);

              // Helper for deterministic randomness
              const getPseudoRandom = (seed: string) => {
                let hash = 0;
                for (let i = 0; i < seed.length; i++) {
                  hash = ((hash << 5) - hash) + seed.charCodeAt(i);
                  hash |= 0;
                }
                return Math.abs(hash);
              };

              // Assign unique abstract images based on content hash
              return displayItems.map((item, idx) => {
                // Use claim text + company name + reportId + index as seed to ensure uniqueness across reports
                const seed = (item.claim || '') + (data.company_name || '') + reportId + idx.toString();
                const imageIndex = getPseudoRandom(seed) % abstractImages.length;
                const gradientIndex = getPseudoRandom(seed + 'gradient') % fallbackGradients.length;

                return {
                  ...item,
                  _displayImage: abstractImages[imageIndex],
                  _fallbackGradient: fallbackGradients[gradientIndex],
                  _isAbstractVisual: true // Flag that this is an abstract visual representation
                };
              });
            })().map((item, idx) => {
              const severityStyle = item.severity && item.severity >= 4 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]' : 'bg-amber-500';

              return (
                <a
                  key={idx}
                  href={item.source_url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative w-full h-full rounded-[2rem] overflow-hidden shadow-2xl shadow-black/50 border border-white/10 block bg-slate-900"
                >
                  {/* Background: Gradient base */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${idx === 0 ? 'from-slate-800 to-slate-950' : 'from-slate-900 to-slate-950'}`} />

                  {/* Background gradient fallback */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item._fallbackGradient} opacity-80`} />

                  {/* Image - always show (either real or AI-generated fallback) */}
                  <img
                    src={item._displayImage}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-110 opacity-60 group-hover:opacity-40 mix-blend-overlay"
                    alt={item.claim}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center'
                    }}
                    onError={(e) => {
                      // If image fails, hide it and rely on the gradient background
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement?.classList.add('bg-gradient-to-br', item._fallbackGradient);
                    }}
                  />

                  {/* Abstract visual indicator badge */}
                  {item._isAbstractVisual && (
                    <div className="absolute top-4 right-4 z-20 px-2 py-1 rounded-full bg-slate-900/80 border border-white/10 text-[9px] font-mono text-slate-400 uppercase tracking-wider backdrop-blur-sm">
                      Visual Representation
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90" />
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-3 py-1 rounded-full text-black text-[10px] font-black uppercase tracking-widest ${severityStyle}`}>
                        {item.severity && item.severity >= 4 ? 'Level 4 Intelligence' : 'Verified Evidence'}
                      </span>
                      <div className="text-[10px] font-mono text-white/50 uppercase tracking-widest flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full animate-pulse ${item.severity && item.severity >= 4 ? 'bg-rose-500' : 'bg-amber-500'}`} />
                        Live Intel
                      </div>
                    </div>
                    <h4 className="text-3xl font-bold text-white mb-2 leading-tight group-hover:text-amber-400 transition-colors line-clamp-2">
                      {item.claim}
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
                      <span>Source: {item.source || 'Verified Official Record'}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-amber-500/50" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            VERDICT SUMMARY (Demoted - smaller, secondary)
        ═══════════════════════════════════════════════════════════════════ */}
        {data.headline_verdict && (
          <section className="mb-10 p-6 rounded-2xl bg-slate-900/30 border border-white/5">
            <div className="flex items-start gap-4">
              {data.corporate_persona && (
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
                  {data.corporate_persona}
                </span>
              )}
              <p className="text-xl text-slate-300 leading-relaxed">
                {data.headline_verdict}
              </p>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            INTELLIGENCE PILLARS - Premium 3-Column Grid Restoration
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-10">
            <h3 className="flex items-center gap-3 text-base font-black uppercase tracking-[0.3em] text-slate-500">
              <ShieldCheck className="w-6 h-6 text-amber-500" />
              Intelligence Pillars
            </h3>
            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/5">
              Live Investigative Data
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { id: 'labor_ethics', legacy: 'workers' },
              { id: 'consumer_protection', legacy: 'consumers' },
              { id: 'communities', legacy: 'communities_culture' },
              { id: 'environment', legacy: 'environment' },
              { id: 'lobbying_influence', legacy: 'governance_lobbying' },
              { id: 'security_privacy', legacy: 'cybersecurity' },
              { id: 'executive_summary_card', special: true }
            ].map((pill) => {
              if (pill.special) {
                return (
                  <SpotlightCard key="summary-tile" className="rounded-[2.5rem] border border-amber-500/20 bg-amber-500/5 p-10 flex flex-col items-center text-center justify-center">
                    <div className="w-20 h-20 rounded-[2rem] bg-amber-500/20 flex items-center justify-center mb-8 relative">
                      <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full animate-pulse" />
                      <Lightbulb className="w-10 h-10 text-amber-500 relative z-10" />
                    </div>
                    <h3 className="text-2xl font-display font-black text-white mb-4">Investigative Ledger</h3>
                    <p className="text-sm text-slate-400 leading-relaxed italic mb-8 max-w-xs">
                      "Collective analysis across 6 dimensions identifies core ethical trends and systemic risks."
                    </p>
                    <div className="w-full pt-8 border-t border-white/10">
                      <div className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-2 font-display">Verified Evidence Pilled</div>
                      <div className="text-4xl font-display font-black text-white">{data.key_evidence?.length || 0}</div>
                    </div>
                  </SpotlightCard>
                );
              }

              const item = (data.ethics_breakdown || {})[pill.id] || (pill.legacy ? (data.ethics_breakdown || {})[pill.legacy] : undefined) as EthicsBreakdown | undefined;
              const cfg = categoryConfig[pill.id];
              if (!cfg) return null;

              const displaySummary = item?.one_liner ||
                (item?.verified_issues ? (item.verified_issues.split('.')[0] + '.') : null) ||
                null;

              const displayLinks = (item?.links && item.links.length > 0) ? item.links :
                (data.key_evidence || [])
                  .filter(e => e.source_type !== 'reddit_leads' && (e.source || e.source_url))
                  .slice(0, 3)
                  .map(e => ({
                    title: e.source || e.source_type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Official Record',
                    url: e.source_url || '#'
                  }));

              const scoreStyle = item ? getScoreStyle(item.score) : { text: 'text-slate-700', label: 'analyzing' };
              const primaryLink = displayLinks?.[0]?.url || '#';

              return (
                <SpotlightCard key={pill.id} className="rounded-[2.5rem] border border-white/5 bg-slate-900/40 overflow-hidden flex flex-col h-full group">
                  {/* HEADER - CLEAN & ALIGNED */}
                  <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl shadow-inner shadow-black/20 group-hover:bg-white/10 transition-colors">
                        {cfg.emoji}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">{cfg.label}</h4>
                        <div className={`text-sm font-bold uppercase tracking-widest ${scoreStyle.text}`}>
                          {item?.rating || 'Calculating...'}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-4xl font-display font-black leading-none ${scoreStyle.text} mb-1`}>
                        {item ? item.score : '--'}
                      </div>
                      <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest opacity-50">Impact Score</div>
                    </div>
                  </div>

                  <div className="p-8 flex flex-col flex-1">
                    {/* QUOTE - CLICKABLE & PREMIUM */}
                    {displaySummary && (
                      <a
                        href={primaryLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block mb-8 group/quote focus:outline-none"
                      >
                        <div className="relative p-6 rounded-[1.5rem] bg-white/[0.03] border border-white/5 group-hover/quote:border-amber-500/30 group-hover/quote:bg-white/[0.05] transition-all cursor-pointer">
                          <div className="absolute top-4 right-4 opacity-0 group-hover/quote:opacity-100 transition-opacity">
                            <ExternalLink className="w-3 h-3 text-amber-500" />
                          </div>
                          <p className="text-slate-300 text-base leading-relaxed font-medium italic relative z-10">
                            "{displaySummary}"
                          </p>
                        </div>
                      </a>
                    )}

                    {!displaySummary && (
                      <div className="mb-8 p-6 rounded-[1.5rem] bg-white/[0.01] border border-dashed border-white/5 text-center">
                        <p className="text-slate-600 text-sm font-medium italic">
                          Analysis data pending for this pillar
                        </p>
                      </div>
                    )}

                    {/* EVIDENCE LEDGER - SCROLLABLE SOURCES LIST */}
                    <div className="space-y-6 flex-1">
                      {(() => {
                        // Collect all sources from multiple data points
                        const sources: Array<{ title: string; url: string; category?: string }> = [];

                        // 1. Get sources from this category's links
                        if (item?.links && item.links.length > 0) {
                          item.links.forEach(link => {
                            if (link.url && link.url !== '#') {
                              sources.push({
                                title: link.title || 'Source',
                                url: link.url,
                                category: cfg.label
                              });
                            }
                          });
                        }

                        // 2. Get sources from key_evidence that match this category
                        if (data.key_evidence && data.key_evidence.length > 0) {
                          data.key_evidence
                            .filter(e => e.source_url && e.source_url !== '#')
                            .slice(0, 5)
                            .forEach(e => {
                              const sourceTitle = e.source ||
                                e.source_type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) ||
                                'Official Record';
                              sources.push({
                                title: sourceTitle,
                                url: e.source_url!,
                                category: e.source_type || 'Evidence'
                              });
                            });
                        }

                        // 3. Get sources from sources_used if available
                        if (data.sources_used) {
                          const allSourceUrls: string[] = [];

                          if (data.sources_used.official_government) {
                            allSourceUrls.push(...data.sources_used.official_government);
                          }
                          if (data.sources_used.legal_records) {
                            allSourceUrls.push(...data.sources_used.legal_records);
                          }
                          if (data.sources_used.investigative_journalism) {
                            allSourceUrls.push(...data.sources_used.investigative_journalism);
                          }

                          allSourceUrls.slice(0, 5).forEach((url, idx) => {
                            if (url && url !== '#') {
                              // Extract domain name for title
                              try {
                                const domain = new URL(url).hostname.replace('www.', '');
                                sources.push({
                                  title: domain,
                                  url: url,
                                  category: 'Source'
                                });
                              } catch {
                                sources.push({
                                  title: `Source ${idx + 1}`,
                                  url: url,
                                  category: 'Reference'
                                });
                              }
                            }
                          });
                        }

                        // Remove duplicates by URL
                        const uniqueSources = sources.filter((source, index, self) =>
                          index === self.findIndex((s) => s.url === source.url)
                        );

                        // Limit to top 10 sources
                        const displaySources = uniqueSources.slice(0, 10);

                        return displaySources.length > 0 ? (
                          <List2
                            heading="Evidence Ledger"
                            items={displaySources.map(source => ({
                              title: source.title,
                              category: source.category,
                              link: source.url,
                              icon: <Activity className="w-3 h-3 text-amber-500/50" />
                            }))}
                          />
                        ) : (
                          <>
                            <div className="flex items-center gap-4">
                              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] whitespace-nowrap">Evidence Ledger</h4>
                              <div className="h-[1px] w-full bg-white/5" />
                            </div>
                            <div className="text-center py-4 bg-white/[0.01] rounded-2xl border border-dashed border-white/5">
                              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Awaiting Verification...</span>
                            </div>
                          </>
                        );
                      })()}

                      {item?.verified_issues && (
                        <div className="mt-8 pt-6 border-t border-white/5">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Narrative Analysis</div>
                          <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-500">
                            {item.verified_issues}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            EXECUTIVE INTELLIGENCE SUITE - Final Rankings & Risk Metrics
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-12 gap-8 mt-12 pb-20">
          <div className="col-span-12 lg:col-span-7 space-y-8">
            {data.external_ratings && (
              <ExternalRatingsGrid ratings={data.external_ratings} />
            )}
          </div>

          <div className="col-span-12 lg:col-span-5 space-y-8">
            {data.risk_metrics && (
              <LiveRiskPanel metrics={data.risk_metrics as any} />
            )}
          </div>
        </div>

        {/* Unified Footer */}
        <div className="max-w-7xl mx-auto px-6 mb-12">
          <UnifiedFooter />
        </div>
      </main>
    </div>
  )
}
