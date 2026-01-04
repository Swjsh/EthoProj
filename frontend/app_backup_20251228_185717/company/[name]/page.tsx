'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/* ═══════════════════════════════════════════════════════════════════════════
   ETHOSCAN — Company Report Page (Vibe-Coded)
   Editorial, human, confident. Not muted — alive.
   ═══════════════════════════════════════════════════════════════════════════ */

// ─── Types ───
interface EthicsBreakdown {
  rating: string
  verified_issues?: string
  source_quality?: string
  summary?: string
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
  key_evidence?: Array<{
    claim: string
    source_type: string
    source?: string
    human_impact?: string
    verification_status?: string
  }>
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
}

// ─── Category Configuration ───
const categoryConfig: Record<string, { 
  label: string
  emoji: string
  color: string
  bg: string
  description: string
}> = {
  labor: { 
    label: 'Labor Ethics', 
    emoji: '👷', 
    color: '#059669',
    bg: '#d1fae5',
    description: 'Worker treatment, wages, working conditions'
  },
  environment: { 
    label: 'Environment', 
    emoji: '🌱', 
    color: '#16a34a',
    bg: '#dcfce7',
    description: 'Environmental impact, sustainability'
  },
  legal: { 
    label: 'Legal History', 
    emoji: '⚖️', 
    color: '#7c3aed',
    bg: '#ede9fe',
    description: 'Lawsuits, settlements, regulatory actions'
  },
  ip: { 
    label: 'IP Integrity', 
    emoji: '🔐', 
    color: '#0891b2',
    bg: '#cffafe',
    description: 'Intellectual property practices'
  },
  employee: { 
    label: 'Employee Values', 
    emoji: '💼', 
    color: '#db2777',
    bg: '#fce7f3',
    description: 'Company culture, diversity, welfare'
  },
  consumers: { 
    label: 'Consumer Protection', 
    emoji: '🛒', 
    color: '#ea580c',
    bg: '#ffedd5',
    description: 'Product safety, customer treatment'
  },
  communities: { 
    label: 'Communities', 
    emoji: '🌍', 
    color: '#ca8a04',
    bg: '#fef9c3',
    description: 'Cultural impact, community relations'
  },
  governance: { 
    label: 'Governance', 
    emoji: '🏛️', 
    color: '#4f46e5',
    bg: '#e0e7ff',
    description: 'Leadership ethics, transparency'
  },
  supply_chain: { 
    label: 'Supply Chain', 
    emoji: '🏭', 
    color: '#6b7280',
    bg: '#f3f4f6',
    description: 'Manufacturing ethics, suppliers'
  }
}

// ─── Category Mapping ───
const categoryMapping: Record<string, string> = {
  'workers': 'labor',
  'employee_treatment': 'employee',
  'labor_practices': 'labor',
  'sweatshop_use': 'supply_chain',
  'environment': 'environment',
  'legal_record': 'legal',
  'ip_theft': 'ip',
  'ip_integrity': 'ip',
  'small_business_impact': 'ip',
  'consumers': 'consumers',
  'communities_culture': 'communities',
  'governance': 'governance',
  'values': 'employee',
  'ethics': 'governance'
}

// ─── Utilities ───
function ratingToScore(rating: string): number {
  const map: Record<string, number> = {
    'Positive': 90, 'Mostly Positive': 75, 'Good': 80,
    'Mixed': 50, 'Moderate': 45, 'Unknown': 40,
    'Mostly Negative': 30, 'Concerning': 25,
    'Negative': 15, 'Poor': 10
  }
  return map[rating] || 50
}

function getScoreStyle(score: number): { bg: string; text: string; label: string; glow: string } {
  if (score >= 80) return { bg: '#d1fae5', text: '#059669', label: 'Excellent', glow: 'rgba(5, 150, 105, 0.2)' }
  if (score >= 60) return { bg: '#dcfce7', text: '#16a34a', label: 'Good', glow: 'rgba(22, 163, 74, 0.2)' }
  if (score >= 40) return { bg: '#fef9c3', text: '#ca8a04', label: 'Moderate', glow: 'rgba(202, 138, 4, 0.2)' }
  if (score >= 20) return { bg: '#ffedd5', text: '#ea580c', label: 'Concerning', glow: 'rgba(234, 88, 12, 0.2)' }
  return { bg: '#fee2e2', text: '#dc2626', label: 'Poor', glow: 'rgba(220, 38, 38, 0.2)' }
}

// ─── Icons ───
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

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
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

  useEffect(() => {
    if (!companyName) return

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const summaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`)

        if (summaryRes.ok) {
          const summaryData = await summaryRes.json()
          
          if (summaryData.is_template === true) {
            setAnalyzing(true)
            setAnalyzeStatus('Running comprehensive ethics analysis...')
            
            const analyzeRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/analyze`, {
              method: 'POST'
            })
            
            if (analyzeRes.ok) {
              const newSummaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`)
              if (newSummaryRes.ok) {
                const newData = await newSummaryRes.json()
                setData(newData)
              } else {
                setData(summaryData)
              }
            } else {
              setData(summaryData)
            }
            setAnalyzing(false)
          } else {
            setData(summaryData)
          }
        } else {
          setAnalyzing(true)
          setAnalyzeStatus('Initiating ethics investigation...')
          
          const analyzeRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/analyze`, {
            method: 'POST'
          })
          
          if (analyzeRes.ok) {
            const newSummaryRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/summary`)
            if (newSummaryRes.ok) {
              const newData = await newSummaryRes.json()
              setData(newData)
            } else {
              setError('Analysis completed but data not found')
            }
          } else {
            const errorData = await analyzeRes.json().catch(() => ({}))
            setError(`Analysis failed: ${errorData.error || 'Unknown error'}`)
          }
          setAnalyzing(false)
        }

        const reportRes = await fetch(`/api/company/${encodeURIComponent(companyName)}/report`)
        if (reportRes.ok) {
          const reportData = await reportRes.json()
          setReport(reportData.report)
        }
      } catch {
        setError('Network error')
      } finally {
        setLoading(false)
        setAnalyzing(false)
      }
    }

    fetchData()
  }, [companyName])

  // ═══ Loading State ═══
  if (loading || analyzing) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f5f3ff' }}>
        <div 
          className="text-center px-12 py-14 rounded-3xl max-w-md mx-4"
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(124, 58, 237, 0.1)',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.12)'
          }}
        >
          <div 
            className="w-24 h-24 mx-auto mb-8 rounded-2xl flex items-center justify-center"
            style={{ 
              background: 'linear-gradient(135deg, #ede9fe 0%, #fce7f3 100%)',
            }}
          >
            <span className="text-5xl">{analyzing ? '🔬' : '🔍'}</span>
          </div>
          <h2 className="text-2xl font-bold mb-3" style={{ color: '#1e1b4b' }}>
            {analyzing ? `Analyzing ${companyName}` : `Loading ${companyName}`}
          </h2>
          <p className="text-base mb-4" style={{ color: '#6b7280' }}>
            {analyzeStatus || 'Gathering ethics data...'}
          </p>
          {analyzing && (
            <p className="text-sm" style={{ color: '#9ca3af' }}>This may take 30-60 seconds</p>
          )}
          <div className="mt-8 flex justify-center gap-2">
            {[0, 1, 2].map(i => (
              <div 
                key={i}
                className="w-3 h-3 rounded-full animate-pulse"
                style={{ 
                  background: '#7c3aed',
                  animationDelay: `${i * 150}ms`
                }}
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ═══ Error State ═══
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f5f3ff' }}>
        <div 
          className="text-center px-12 py-14 rounded-3xl max-w-md mx-4"
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(124, 58, 237, 0.1)',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.12)'
          }}
        >
          <span className="text-6xl mb-8 block">📋</span>
          <h2 className="text-2xl font-bold mb-3" style={{ color: '#1e1b4b' }}>Not Found</h2>
          <p className="text-base mb-8" style={{ color: '#6b7280' }}>
            {error || 'This company has not been analyzed yet.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(124, 58, 237, 0.3)'
            }}
          >
            <ArrowLeftIcon />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    )
  }

  // ═══ Process Data ═══
  const score = data.overall_score || (data.overall_ethics_rating ? ratingToScore(data.overall_ethics_rating) : 50)
  const displayName = data.company || data.company_name || companyName
  const scoreStyle = getScoreStyle(score)

  // Build category data
  const categoryData: Array<{
    key: string
    config: typeof categoryConfig[string]
    score: number
    rating: string
    details: string
  }> = []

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
    <div className="min-h-screen" style={{ background: '#f5f3ff' }}>
      {/* ═══ Ambient Background ═══ */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute rounded-full"
          style={{
            width: '500px',
            height: '500px',
            background: `radial-gradient(circle, ${scoreStyle.glow} 0%, transparent 70%)`,
            top: '-150px',
            right: '-150px',
            filter: 'blur(60px)',
          }}
        />
      </div>

      {/* ═══ Sticky Header ═══ */}
      <div 
        className="sticky top-0 z-50"
        style={{ 
          background: 'rgba(245, 243, 255, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(124, 58, 237, 0.1)'
        }}
      >
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all"
            style={{ 
              color: '#4c1d95',
              background: 'rgba(255, 255, 255, 0.8)',
              border: '1px solid rgba(124, 58, 237, 0.15)'
            }}
          >
            <ArrowLeftIcon />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#7c3aed' }}>
            Ethics Report
          </span>
        </div>
      </div>

      {/* ═══ Main Content ═══ */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-10">
        
        {/* ═══ Hero Section ═══ */}
        <div 
          className="report-section mb-8"
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="p-8 md:p-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Score Circle */}
              <div className="flex-shrink-0">
                <div 
                  className="w-40 h-40 rounded-full flex items-center justify-center relative"
                  style={{ 
                    background: scoreStyle.bg,
                    boxShadow: `0 0 0 6px ${scoreStyle.glow}, 0 8px 32px ${scoreStyle.glow}`
                  }}
                >
                  <div className="text-center">
                    <div 
                      className="text-5xl font-extrabold"
                      style={{ color: scoreStyle.text, letterSpacing: '-0.03em' }}
                    >
                      {score}
                    </div>
                    <div 
                      className="text-sm font-bold uppercase tracking-wide mt-1"
                      style={{ color: scoreStyle.text }}
                    >
                      {scoreStyle.label}
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 
                  className="text-4xl md:text-5xl font-extrabold mb-4"
                  style={{ color: '#1e1b4b', letterSpacing: '-0.03em' }}
                >
                  {displayName}
                </h1>
                
                {data.headline_verdict && (
                  <p className="text-lg leading-relaxed mb-6" style={{ color: '#4c1d95' }}>
                    {data.headline_verdict}
                  </p>
                )}
                
                {/* Source Badges */}
                {data.sources_used && (
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    {data.sources_used.government > 0 && (
                      <span className="category-tag">🏛️ {data.sources_used.government} Gov</span>
                    )}
                    {data.sources_used.court > 0 && (
                      <span className="category-tag">⚖️ {data.sources_used.court} Court</span>
                    )}
                    {data.sources_used.journalism > 0 && (
                      <span className="category-tag">📰 {data.sources_used.journalism} News</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ Human Cost ═══ */}
        {data.human_cost_summary && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">💔</span>Human Impact
            </h2>
            <p className="report-section-content">{data.human_cost_summary}</p>
          </div>
        )}

        {/* ═══ Category Breakdown ═══ */}
        {categoryData.length > 0 && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">📊</span>Ethics Breakdown
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {categoryData.map(({ key, config, score: catScore, rating, details }) => {
                const catStyle = getScoreStyle(catScore)
                return (
                  <div 
                    key={key}
                    className="rounded-2xl overflow-hidden transition-all"
                    style={{ 
                      background: config.bg,
                      border: `1px solid ${config.color}20`,
                    }}
                  >
                    <div className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{config.emoji}</span>
                          <span className="font-bold" style={{ color: config.color }}>
                            {config.label}
                          </span>
                        </div>
                        <div 
                          className="text-2xl font-extrabold"
                          style={{ color: config.color }}
                        >
                          {catScore}
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div 
                        className="h-2 rounded-full overflow-hidden mb-3"
                        style={{ background: 'rgba(255, 255, 255, 0.6)' }}
                      >
                        <div 
                          className="h-full rounded-full transition-all"
                          style={{ 
                            width: `${catScore}%`,
                            background: config.color
                          }}
                        />
                      </div>
                      
                      <div 
                        className="inline-block px-3 py-1 rounded-lg text-xs font-bold mb-2"
                        style={{ background: catStyle.bg, color: catStyle.text }}
                      >
                        {rating}
                      </div>
                      
                      <p className="text-sm" style={{ color: '#6b7280' }}>
                        {details || config.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ═══ Key Evidence ═══ */}
        {data.key_evidence && data.key_evidence.length > 0 && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">🔍</span>Key Evidence
            </h2>
            <div className="space-y-4 mt-6">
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
                  <div 
                    key={idx}
                    className="rounded-2xl p-5"
                    style={{ 
                      background: 'rgba(124, 58, 237, 0.04)',
                      border: '1px solid rgba(124, 58, 237, 0.1)'
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-2xl flex-shrink-0">{icon}</span>
                      <div className="flex-1">
                        <p className="font-semibold mb-2" style={{ color: '#1e1b4b' }}>
                          {evidence.claim}
                        </p>
                        {evidence.human_impact && (
                          <p className="text-sm mb-3" style={{ color: '#6b7280' }}>
                            {evidence.human_impact}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="category-tag">
                            {evidence.source_type?.replace('_', ' ')}
                          </span>
                          {evidence.source && evidence.source.startsWith('http') && (
                            <a 
                              href={evidence.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-semibold transition-colors"
                              style={{ color: '#7c3aed' }}
                            >
                              View Source →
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
        )}

        {/* ═══ Key Findings ═══ */}
        {(data.key_findings || data.key_evidence_bullets) && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">📋</span>Key Findings
            </h2>
            <ul className="space-y-3 mt-6">
              {(data.key_findings || data.key_evidence_bullets || []).map((finding, idx) => (
                <li 
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl"
                  style={{ 
                    background: 'rgba(124, 58, 237, 0.04)',
                    border: '1px solid rgba(124, 58, 237, 0.1)'
                  }}
                >
                  <span style={{ color: '#7c3aed' }}><CheckIcon /></span>
                  <span style={{ color: '#312e81' }}>{finding}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ═══ Issues & Controversies ═══ */}
        {(data.ethics_tags || data.controversies) && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">🏷️</span>Issues & Controversies
            </h2>
            <div className="flex flex-wrap gap-3 mt-6">
              {data.ethics_tags?.map((tag, idx) => (
                <span 
                  key={`tag-${idx}`}
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ 
                    background: '#fef9c3',
                    color: '#ca8a04',
                    border: '1px solid rgba(202, 138, 4, 0.2)'
                  }}
                >
                  {tag}
                </span>
              ))}
              {data.controversies?.map((c, idx) => (
                <span 
                  key={`cont-${idx}`}
                  className="px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ 
                    background: '#fee2e2',
                    color: '#dc2626',
                    border: '1px solid rgba(220, 38, 38, 0.2)'
                  }}
                >
                  ⚠️ {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ═══ Community Concerns ═══ */}
        {(data.reddit_concerns || data.unverified_leads) && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">💬</span>Community Concerns
              <span className="text-sm font-normal ml-2" style={{ color: '#9ca3af' }}>(Unverified)</span>
            </h2>
            <p className="text-sm mb-4 mt-2" style={{ color: '#9ca3af' }}>
              These concerns from community discussions require official verification.
            </p>
            <ul className="space-y-3 mt-4">
              {[...(data.reddit_concerns || []), ...(data.unverified_leads || [])].map((concern, idx) => (
                <li 
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl"
                  style={{ 
                    background: '#fef9c3',
                    border: '1px solid rgba(202, 138, 4, 0.2)'
                  }}
                >
                  <span style={{ color: '#ca8a04' }}>❓</span>
                  <span style={{ color: '#713f12' }}>{concern}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ═══ Sources ═══ */}
        {data.sources && data.sources.length > 0 && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">📚</span>Sources Cited
            </h2>
            <ul className="space-y-2 mt-6">
              {data.sources.map((source, idx) => {
                const urlMatch = source.match(/(https?:\/\/[^\s]+)/)
                const url = urlMatch ? urlMatch[1] : null
                
                return (
                  <li 
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl text-sm"
                    style={{ 
                      background: 'rgba(124, 58, 237, 0.04)',
                      border: '1px solid rgba(124, 58, 237, 0.1)'
                    }}
                  >
                    <span style={{ color: '#7c3aed' }}>🔗</span>
                    {url ? (
                      <a 
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium"
                        style={{ color: '#7c3aed' }}
                      >
                        {source.replace(url, '').replace(/:\s*$/, '').trim() || url}
                      </a>
                    ) : (
                      <span style={{ color: '#6b7280' }}>{source}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* ═══ Full Report ═══ */}
        {report && (
          <div className="report-section mb-8">
            <h2 className="report-section-title">
              <span className="mr-2">📄</span>Full Investigation Report
            </h2>
            <div 
              className="rounded-xl p-6 mt-6"
              style={{ 
                background: 'rgba(124, 58, 237, 0.04)',
                border: '1px solid rgba(124, 58, 237, 0.1)'
              }}
            >
              <pre 
                className="whitespace-pre-wrap text-sm leading-relaxed font-sans"
                style={{ color: '#312e81' }}
              >
                {report}
              </pre>
            </div>
          </div>
        )}

        {/* ═══ Footer ═══ */}
        <div className="text-center py-10">
          <p className="text-sm mb-2" style={{ color: '#9ca3af' }}>
            Research compiled from official records, news, and community sources.
          </p>
          <p className="text-sm font-bold" style={{ color: '#7c3aed' }}>
            EthoScan — Evidence-based corporate ethics intelligence
          </p>
        </div>
      </div>
    </div>
  )
}
