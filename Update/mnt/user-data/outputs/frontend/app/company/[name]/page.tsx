'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useRef, useCallback } from 'react'
import LoadingTile from '../../components/LoadingTile'

// EthoScan Company Report Page - MEMORY LEAK FIXES APPLIED

interface EthicsBreakdown {
  rating: string
  verified_issues?: string
  source_quality?: string
  summary?: string
}

interface KeyEvidence {
  claim: string
  source_type: string
  source?: string
  source_url?: string
  human_impact?: string
  verification_status?: string
  image_url?: string
}

interface SummaryData {
  company: string
  company_name?: string
  overall_score: number
  overall_ethics_rating?: string
  ethics_confidence?: string
  headline_verdict?: string
  human_cost_summary?: string
  short_summary?: string
  category_scores?: Record<string, number>
  ethics_breakdown?: Record<string, EthicsBreakdown>
  verified_findings?: string[] | Record<string, string[]>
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
  }
  verification_score?: number
  official_sources_count?: number
  is_template?: boolean
}

const categoryConfig: Record<string, {label: string; emoji: string; color: string; bg: string; description: string}> = {
  labor: {label: 'Labor Ethics', emoji: '👷', color: '#059669', bg: '#d1fae5', description: 'Worker treatment'},
  environment: {label: 'Environment', emoji: '🌱', color: '#16a34a', bg: '#dcfce7', description: 'Environmental impact'},
  legal: {label: 'Legal History', emoji: '⚖️', color: '#7c3aed', bg: '#ede9fe', description: 'Legal issues'},
  ip: {label: 'IP Integrity', emoji: '🔐', color: '#0891b2', bg: '#cffafe', description: 'IP practices'},
  employee: {label: 'Employee Values', emoji: '💼', color: '#db2777', bg: '#fce7f3', description: 'Company culture'},
  consumers: {label: 'Consumer Protection', emoji: '🛒', color: '#ea580c', bg: '#ffedd5', description: 'Product safety'},
  communities: {label: 'Communities', emoji: '🌍', color: '#ca8a04', bg: '#fef9c3', description: 'Community impact'},
  governance: {label: 'Governance', emoji: '🏛️', color: '#4f46e5', bg: '#e0e7ff', description: 'Leadership ethics'},
  supply_chain: {label: 'Supply Chain', emoji: '🏭', color: '#6b7280', bg: '#f3f4f6', description: 'Supply chain'}
}

const categoryMapping: Record<string, string> = {
  workers: 'labor', employee_treatment: 'employee', labor_practices: 'labor', sweatshop_use: 'supply_chain',
  environment: 'environment', legal_record: 'legal', ip_theft: 'ip', ip_integrity: 'ip', small_business_impact: 'ip',
  consumers: 'consumers', communities_culture: 'communities', governance: 'governance', values: 'employee', ethics: 'governance'
}

function ratingToScore(rating: string): number {
  const map: Record<string, number> = {Positive: 90, 'Mostly Positive': 75, Good: 80, Mixed: 50, Moderate: 45, Unknown: 40, 'Mostly Negative': 30, Concerning: 25, Negative: 15, Poor: 10}
  return map[rating] || 50
}

function getScoreStyle(score: number) {
  if (score >= 80) return { bg: '#d1fae5', text: '#059669', label: 'Excellent', glow: 'rgba(5, 150, 105, 0.3)' }
  if (score >= 60) return { bg: '#dcfce7', text: '#16a34a', label: 'Good', glow: 'rgba(22, 163, 74, 0.3)' }
  if (score >= 40) return { bg: '#fef9c3', text: '#ca8a04', label: 'Moderate', glow: 'rgba(202, 138, 4, 0.3)' }
  if (score >= 20) return { bg: '#ffedd5', text: '#ea580c', label: 'Concerning', glow: 'rgba(234, 88, 12, 0.4)' }
  return { bg: '#fee2e2', text: '#dc2626', label: 'Poor', glow: 'rgba(220, 38, 38, 0.5)' }
}

function ArrowLeftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6"/>
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function ExternalLinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
      <polyline points="15,3 21,3 21,9"/>
      <line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
  )
}

export default function CompanyPage() {
  const params = useParams()
  const router = useRouter()
  const companyName = typeof params?.name === 'string' ? decodeURIComponent(params.name) : ''
  
  const [data, setData] = useState<SummaryData | null>(null)
  const [report, setReport] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeStatus, setAnalyzeStatus] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  
  // ═══════════════════════════════════════════════════════════════════════════
  // MEMORY LEAK FIX #1: AbortController for fetch cancellation
  // ═══════════════════════════════════════════════════════════════════════════
  const abortControllerRef = useRef<AbortController | null>(null)
  const isMountedRef = useRef(true)

  // ═══════════════════════════════════════════════════════════════════════════
  // MEMORY LEAK FIX #2: Memoized fetch function with proper cleanup
  // ═══════════════════════════════════════════════════════════════════════════
  const fetchData = useCallback(async (signal: AbortSignal) => {
    if (!companyName) return

    try {
      setLoading(true)
      setError(null)
      
      // Helper to check if we should continue
      const shouldContinue = () => !signal.aborted && isMountedRef.current
      
      const summaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`, { signal })

      if (!shouldContinue()) return

      if (summaryRes.ok) {
        const summaryData = await summaryRes.json()
        
        if (!shouldContinue()) return
        
        if (summaryData.is_template === true) {
          setAnalyzing(true)
          setAnalyzeStatus('Running comprehensive ethics analysis...')
          
          try {
            const analyzeRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/analyze`, {
              method: 'POST',
              signal
            })
            
            if (!shouldContinue()) return
            
            if (analyzeRes.ok) {
              const newSummaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`, { signal })
              if (!shouldContinue()) return
              
              if (newSummaryRes.ok) {
                const newData = await newSummaryRes.json()
                if (shouldContinue()) setData(newData)
              } else {
                if (shouldContinue()) setData(summaryData)
              }
            } else {
              if (shouldContinue()) setData(summaryData)
            }
          } catch (e) {
            // If aborted, don't update state
            if (e instanceof Error && e.name === 'AbortError') return
            if (shouldContinue()) setData(summaryData)
          }
          if (shouldContinue()) setAnalyzing(false)
        } else {
          if (shouldContinue()) setData(summaryData)
        }
      } else {
        setAnalyzing(true)
        setAnalyzeStatus('Initiating ethics investigation...')
        
        try {
          const analyzeRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/analyze`, {
            method: 'POST',
            signal
          })
          
          if (!shouldContinue()) return
          
          if (analyzeRes.ok) {
            const newSummaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`, { signal })
            if (!shouldContinue()) return
            
            if (newSummaryRes.ok) {
              const newData = await newSummaryRes.json()
              if (shouldContinue()) setData(newData)
            } else {
              if (shouldContinue()) setError('Analysis completed but data not found')
            }
          } else {
            const errorData = await analyzeRes.json().catch(() => ({}))
            if (shouldContinue()) setError(`Analysis failed: ${errorData.error || 'Unknown error'}`)
          }
        } catch (e) {
          if (e instanceof Error && e.name === 'AbortError') return
          throw e
        }
        if (shouldContinue()) setAnalyzing(false)
      }

      // Fetch report (non-critical, don't block on errors)
      if (shouldContinue()) {
        try {
          const reportRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/report`, { signal })
          if (shouldContinue() && reportRes.ok) {
            const reportData = await reportRes.json()
            if (shouldContinue()) setReport(reportData.report)
          }
        } catch (e) {
          // Ignore report fetch errors - it's optional
          if (e instanceof Error && e.name !== 'AbortError') {
            console.warn('Report fetch failed:', e)
          }
        }
      }
    } catch (e) {
      // Don't update state if aborted
      if (e instanceof Error && e.name === 'AbortError') return
      if (isMountedRef.current) setError('Network error')
    } finally {
      if (isMountedRef.current) {
        setLoading(false)
        setAnalyzing(false)
      }
    }
  }, [companyName])

  // ═══════════════════════════════════════════════════════════════════════════
  // MEMORY LEAK FIX #3: Proper useEffect cleanup
  // ═══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    // Reset mounted ref on mount
    isMountedRef.current = true
    
    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    // Create new AbortController for this request
    const controller = new AbortController()
    abortControllerRef.current = controller
    
    // Start fetch
    fetchData(controller.signal)
    
    // Cleanup function - CRITICAL for preventing memory leaks
    return () => {
      isMountedRef.current = false
      controller.abort()
      abortControllerRef.current = null
    }
  }, [fetchData])

  // Loading State
  if (loading || analyzing) {
    return (
      <div className="min-h-screen metal-texture-bg">
        <div className="fixed inset-0 pointer-events-none metal-texture-overlay" style={{ opacity: 0.5 }} />
        
        <div className="relative z-10 max-w-6xl mx-auto px-8 py-16">
          <div className="text-center mb-16">
            <div className="w-32 h-8 mx-auto mb-4 rounded-lg animate-pulse" style={{ background: 'rgba(255, 255, 255, 0.1)' }} />
            <div className="w-80 h-12 mx-auto mb-6 rounded-lg animate-pulse" style={{ background: 'rgba(255, 255, 255, 0.08)' }} />
            <div className="w-96 h-6 mx-auto rounded-lg animate-pulse" style={{ background: 'rgba(255, 255, 255, 0.06)' }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (<LoadingTile key={i} />))}
          </div>

          <div className="text-center mt-12 px-8 py-6 rounded-2xl mx-auto max-w-lg glassmorphism-card" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)' }}>
            <div className="text-4xl mb-4">{analyzing ? '🔬' : '🔍'}</div>
            <h2 className="text-xl font-bold mb-2" style={{ color: '#ffffff' }}>
              {analyzing ? `Analyzing ${companyName}` : `Loading ${companyName}`}
            </h2>
            <p className="text-lg leading-relaxed mb-4" style={{ color: '#94a3b8' }}>
              {analyzeStatus || 'Preparing comprehensive ethics analysis...'}
            </p>
            {analyzing && <p className="text-base" style={{ color: '#64748b' }}>This may take 30-60 seconds</p>}
          </div>
        </div>
      </div>
    )
  }

  // Error State
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center metal-texture-bg">
        <div className="text-center px-12 py-14 rounded-3xl max-w-md mx-4 glassmorphism-card" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)' }}>
          <span className="text-6xl mb-8 block">📋</span>
          <h2 className="text-2xl font-bold mb-3" style={{ color: '#ffffff' }}>Not Found</h2>
          <p className="text-lg leading-relaxed mb-8" style={{ color: '#94a3b8' }}>
            {error || 'This company has not been analyzed yet.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)',
              border: 'none'
            }}
          >
            <ArrowLeftIcon />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    )
  }

  // Process Data
  const score = data.overall_score || (data.overall_ethics_rating ? ratingToScore(data.overall_ethics_rating) : 50)
  const displayName = data.company || data.company_name || companyName
  const scoreStyle = getScoreStyle(score)

  // Build category data
  const categoryData: Array<{key: string; config: typeof categoryConfig[string]; score: number; rating: string; details: string}> = []

  if (data.ethics_breakdown) {
    Object.entries(data.ethics_breakdown).forEach(([apiKey, breakdown]) => {
      const catKey = categoryMapping[apiKey] || apiKey
      const config = categoryConfig[catKey]
      if (config) {
        categoryData.push({
          key: catKey,
          config,
          score: ratingToScore(breakdown.rating),
          rating: breakdown.rating,
          details: breakdown.verified_issues || breakdown.summary || ''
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

  return (
    <div className="min-h-screen metal-texture-bg">
      <div className="fixed inset-0 pointer-events-none metal-texture-overlay" />

      {/* Status Glow Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute rounded-full"
          style={{
            width: '600px',
            height: '600px',
            background: `radial-gradient(circle, ${scoreStyle.glow} 0%, transparent 70%)`,
            top: '-200px',
            right: '-200px',
            filter: 'blur(80px)',
          }}
        />
      </div>

      {/* Navigation Header */}
      <div className="sticky top-0 z-50 nav-glassmorphism">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <button onClick={() => router.push('/')} className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all hover:scale-105 nav-button">
            <ArrowLeftIcon />
            <span>Back to Search</span>
          </button>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#3b82f6' }}>
            Security Intelligence Report
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-8 py-12">
        
        {/* Hero Header */}
        <div className="rounded-2xl mb-12 overflow-hidden transition-all hover:scale-[1.01] hover:-translate-y-1 glassmorphism-card" style={{ boxShadow: `0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px ${scoreStyle.glow}` }}>
          <div className="p-12">
            <div className="flex flex-col lg:flex-row items-center gap-12">
              {/* Score Gauge */}
              <div className="flex-shrink-0">
                <div 
                  className="w-56 h-56 rounded-full flex items-center justify-center relative glassmorphism-score"
                  style={{ 
                    border: `4px solid ${scoreStyle.text}`,
                    boxShadow: `0 0 20px ${scoreStyle.glow}, 0 0 40px ${scoreStyle.glow}, inset 0 0 20px rgba(255, 255, 255, 0.1)`
                  }}
                >
                  <div className="absolute inset-4 rounded-full glassmorphism-inner-ring" />
                  <div className="text-center relative z-10">
                    <div 
                      className="text-7xl font-black mb-2"
                      style={{ 
                        color: scoreStyle.text, 
                        letterSpacing: '-0.03em',
                        textShadow: `0 0 20px ${scoreStyle.glow}, 0 0 40px ${scoreStyle.glow}`
                      }}
                    >
                      {score}
                    </div>
                    <div className="text-lg font-bold uppercase tracking-wide" style={{ color: '#ffffff', fontFamily: 'Inter' }}>
                      {scoreStyle.label}
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Info */}
              <div className="flex-1 text-center lg:text-left">
                <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-4">
                  <span className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)', backdropFilter: 'blur(10px)' }}>
                    Verified Source
                  </span>
                  <span className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)', backdropFilter: 'blur(10px)' }}>
                    Last Updated: Today
                  </span>
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-black mb-6" style={{ color: '#ffffff', letterSpacing: '-0.03em', lineHeight: '1.1', fontFamily: 'Inter', textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)' }}>
                  {displayName}
                </h1>
                
                {data.headline_verdict && (
                  <p className="text-xl lg:text-2xl leading-relaxed mb-8" style={{ color: '#e2e8f0', fontWeight: '500', fontSize: '1.1rem', lineHeight: '1.6' }}>
                    {data.headline_verdict}
                  </p>
                )}

                {data.short_summary && (
                  <p className="text-lg leading-relaxed mb-8" style={{ color: '#94a3b8', lineHeight: '1.75', fontSize: '1.1rem' }}>
                    {data.short_summary}
                  </p>
                )}
                
                {/* Source Tags */}
                {data.sources_used && (
                  <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                    {data.sources_used.government > 0 && (
                      <span className="px-6 py-3 rounded-full text-sm font-bold transition-all hover:scale-105" style={{ background: 'rgba(0, 0, 0, 0.4)', color: '#ffffff', border: '1px solid #334155', backdropFilter: 'blur(10px)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                        🏛️ {data.sources_used.government} GOV
                      </span>
                    )}
                    {data.sources_used.court > 0 && (
                      <span className="px-6 py-3 rounded-full text-sm font-bold transition-all hover:scale-105" style={{ background: 'rgba(0, 0, 0, 0.4)', color: '#ffffff', border: '1px solid #334155', backdropFilter: 'blur(10px)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                        ⚖️ {data.sources_used.court} COURT
                      </span>
                    )}
                    {data.sources_used.journalism > 0 && (
                      <span className="px-6 py-3 rounded-full text-sm font-bold transition-all hover:scale-105" style={{ background: 'rgba(0, 0, 0, 0.4)', color: '#ffffff', border: '1px solid #334155', backdropFilter: 'blur(10px)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                        📰 {data.sources_used.journalism} NEWS
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Ethics Breakdown */}
        {categoryData.length > 0 && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-8 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">📊</span>
                Ethics Breakdown
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {categoryData.map(({ key, config, score: catScore, rating, details }) => (
                  <div key={key} className="rounded-xl overflow-hidden transition-all hover:scale-105" style={{ background: config.bg, border: `2px solid ${config.color}30`, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{config.emoji}</span>
                          <span className="font-bold text-lg" style={{ color: config.color }}>
                            {config.label}
                          </span>
                        </div>
                        <div className="text-2xl font-extrabold" style={{ color: config.color }}>
                          {catScore}
                        </div>
                      </div>
                      
                      <div className="h-3 rounded-full overflow-hidden mb-4" style={{ background: 'rgba(255, 255, 255, 0.7)' }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${catScore}%`, background: config.color }} />
                      </div>
                      
                      <div className="inline-block px-4 py-2 rounded-full text-sm font-bold mb-4" style={{ background: getScoreStyle(catScore).bg, color: getScoreStyle(catScore).text }}>
                        {rating}
                      </div>
                      
                      <p className="text-lg leading-relaxed" style={{ color: '#6b7280', lineHeight: '1.75' }}>
                        {details || config.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Human Impact */}
        {data.human_cost_summary && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">💔</span>
                Human Impact Assessment
              </h2>
              <div className="flex-1">
                <p className="text-lg leading-relaxed" style={{ color: '#312e81', lineHeight: '1.75' }}>
                  {data.human_cost_summary}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Key Evidence */}
        {data.key_evidence && data.key_evidence.length > 0 && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-8 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">🔍</span>
                Key Evidence
              </h2>
              <div className="space-y-8">
                {data.key_evidence.map((evidence, idx) => {
                  const sourceIcons: Record<string, string> = {
                    'government': '🏛️',
                    'court_record': '⚖️',
                    'journalism': '📰',
                    'community_discussion': '💬',
                    'web_source': '🌐'
                  }
                  const icon = sourceIcons[evidence.source_type] || '📋'
                  
                  return (
                    <div key={idx} className="rounded-2xl p-6 transition-all hover:scale-105 evidence-item">
                      <div>
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 evidence-icon mb-4">
                          <span className="text-2xl">{icon}</span>
                        </div>
                        
                        <div>
                          <p className="font-bold mb-3 text-lg leading-relaxed" style={{ color: '#1e1b4b', lineHeight: '1.75' }}>
                            {evidence.claim}
                          </p>
                          
                          {evidence.human_impact && (
                            <p className="text-lg mb-4 leading-relaxed" style={{ color: '#6b7280', lineHeight: '1.75' }}>
                              {evidence.human_impact}
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-4">
                            <span className="px-4 py-2 rounded-full text-sm font-bold source-badge">
                              {evidence.source_type?.replace('_', ' ').toUpperCase()}
                            </span>
                            
                            {(evidence.source_url || evidence.source) && (
                              <a 
                                href={evidence.source_url || evidence.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 source-button"
                              >
                                <ExternalLinkIcon />
                                View Source
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Key Findings */}
        {(data.key_findings || data.key_evidence_bullets) && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-8 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">📋</span>
                Key Findings
              </h2>
              <div className="space-y-4">
                {(data.key_findings || data.key_evidence_bullets || []).map((finding, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-6 rounded-xl transition-all hover:scale-105 hover:bg-purple-50 finding-item">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 finding-check">
                      <CheckIcon />
                    </div>
                    <div className="flex-1 flex items-center justify-between">
                      <span className="text-lg leading-relaxed font-medium" style={{ color: '#312e81', lineHeight: '1.75' }}>
                        {finding}
                      </span>
                      <button className="ml-4 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all hover:scale-105 finding-source-btn">
                        <ExternalLinkIcon />
                        Source
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Issues & Controversies */}
        {(data.ethics_tags || data.controversies) && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-8 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">🏷️</span>
                Issues & Controversies
              </h2>
              <div className="flex flex-wrap gap-4">
                {data.ethics_tags?.map((tag, idx) => (
                  <span key={`tag-${idx}`} className="px-6 py-3 rounded-full text-sm font-bold transition-all hover:scale-105 tag-warning">
                    {tag}
                  </span>
                ))}
                {data.controversies?.map((c, idx) => (
                  <span key={`cont-${idx}`} className="px-6 py-3 rounded-full text-sm font-bold transition-all hover:scale-105 tag-controversy">
                    ⚠️ {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Community Concerns */}
        {(data.reddit_concerns || data.unverified_leads) && (
          <div className="rounded-2xl overflow-hidden mb-12 category-card-light">
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-4 flex items-center" style={{ color: '#1e1b4b', letterSpacing: '-0.02em' }}>
                <span className="mr-3 text-3xl">💬</span>
                Community Concerns
                <span className="text-sm font-normal ml-4 px-3 py-1 rounded-full" style={{ color: '#9ca3af', background: 'rgba(156, 163, 175, 0.15)', border: '1px solid rgba(156, 163, 175, 0.3)' }}>
                  Requires Verification
                </span>
              </h2>
              <p className="text-lg mb-6 leading-relaxed" style={{ color: '#6b7280', lineHeight: '1.75' }}>
                These concerns from community discussions require official verification.
              </p>
              <div className="space-y-4">
                {[...(data.reddit_concerns || []), ...(data.unverified_leads || [])].map((concern, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-5 rounded-xl transition-all hover:scale-105 concern-item">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1 concern-badge">
                      <span className="text-sm font-bold">?</span>
                    </div>
                    <span className="text-lg leading-relaxed font-medium" style={{ color: '#713f12', lineHeight: '1.75' }}>
                      {concern}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center py-12">
          <div className="inline-block px-8 py-4 rounded-2xl mb-6 footer-card">
            <p className="text-lg mb-2 leading-relaxed" style={{ color: '#6b7280' }}>
              Research compiled from official records, investigative journalism, and community sources.
            </p>
            <p className="text-lg font-bold" style={{ color: '#7c3aed' }}>
              EthoScan — Evidence-based corporate ethics intelligence
            </p>
          </div>
          
          <button onClick={() => router.push('/')} className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-lg transition-all hover:scale-105 footer-button">
            <ArrowLeftIcon />
            <span>Search Another Company</span>
          </button>
        </div>
      </div>
    </div>
  )
}
