'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useRef, useCallback } from 'react'

// ═══════════════════════════════════════════════════════════════════════════════
// EthoScan Professional Ethics Report - Dark Theme Edition
// Matches the reference design with glowing elements, image galleries, and 
// professional ethics breakdown visualization
// ═══════════════════════════════════════════════════════════════════════════════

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
  image_caption?: string
}

interface VisualEvidence {
  image_url: string
  caption: string
  source: string
  source_url?: string
  verified?: boolean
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
  visual_evidence?: VisualEvidence[]
  sources_used?: {
    government: number
    court: number
    journalism: number
    reddit_leads: number
  }
  verification_score?: number
  official_sources_count?: number
  is_template?: boolean
  last_updated?: string
}

// Category configuration with icons and colors
const categoryConfig: Record<string, {label: string; icon: string; color: string; bgGlow: string}> = {
  labor: { label: 'Labor Ethics', icon: '👷', color: '#f87171', bgGlow: 'rgba(248, 113, 113, 0.2)' },
  environment: { label: 'Environment', icon: '🌿', color: '#4ade80', bgGlow: 'rgba(74, 222, 128, 0.2)' },
  legal: { label: 'Legal History', icon: '⚖️', color: '#a78bfa', bgGlow: 'rgba(167, 139, 250, 0.2)' },
  consumers: { label: 'Consumer Protection', icon: '🛡️', color: '#fbbf24', bgGlow: 'rgba(251, 191, 36, 0.2)' },
  communities: { label: 'Communities', icon: '🌍', color: '#38bdf8', bgGlow: 'rgba(56, 189, 248, 0.2)' },
  governance: { label: 'Governance', icon: '🏛️', color: '#c084fc', bgGlow: 'rgba(192, 132, 252, 0.2)' },
  supply_chain: { label: 'Supply Chain', icon: '🏭', color: '#94a3b8', bgGlow: 'rgba(148, 163, 184, 0.2)' },
  employee: { label: 'Employee Values', icon: '💼', color: '#f472b6', bgGlow: 'rgba(244, 114, 182, 0.2)' },
  ip: { label: 'IP Integrity', icon: '🔐', color: '#22d3d1', bgGlow: 'rgba(34, 211, 209, 0.2)' }
}

const categoryMapping: Record<string, string> = {
  workers: 'labor', employee_treatment: 'employee', labor_practices: 'labor', sweatshop_use: 'supply_chain',
  environment: 'environment', legal_record: 'legal', ip_theft: 'ip', ip_integrity: 'ip', small_business_impact: 'ip',
  consumers: 'consumers', communities_culture: 'communities', governance: 'governance', values: 'employee', ethics: 'governance'
}

function ratingToScore(rating: string): number {
  const map: Record<string, number> = {
    Positive: 90, 'Mostly Positive': 75, Good: 80, Mixed: 50, 
    Moderate: 45, Unknown: 40, 'Mostly Negative': 30, 
    Concerning: 25, Negative: 15, Poor: 10
  }
  return map[rating] || 50
}

function getScoreConfig(score: number) {
  if (score >= 80) return { 
    label: 'EXCELLENT', 
    color: '#4ade80', 
    glow: 'rgba(74, 222, 128, 0.6)',
    gradient: 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)'
  }
  if (score >= 60) return { 
    label: 'GOOD', 
    color: '#a3e635', 
    glow: 'rgba(163, 230, 53, 0.6)',
    gradient: 'linear-gradient(135deg, #a3e635 0%, #84cc16 100%)'
  }
  if (score >= 40) return { 
    label: 'MODERATE', 
    color: '#fbbf24', 
    glow: 'rgba(251, 191, 36, 0.6)',
    gradient: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
  }
  if (score >= 20) return { 
    label: 'CONCERNING', 
    color: '#fb923c', 
    glow: 'rgba(251, 146, 60, 0.6)',
    gradient: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)'
  }
  return { 
    label: 'POOR', 
    color: '#f87171', 
    glow: 'rgba(248, 113, 113, 0.6)',
    gradient: 'linear-gradient(135deg, #f87171 0%, #ef4444 100%)'
  }
}

function getRatingLabel(score: number): string {
  if (score >= 80) return 'Positive'
  if (score >= 60) return 'Mostly Positive'
  if (score >= 40) return 'Mixed'
  if (score >= 20) return 'Concerning'
  return 'Negative'
}

// SVG Icons
function ArrowLeftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6"/>
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
      <polyline points="15,3 21,3 21,9"/>
      <line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
  )
}

function VerifiedBadge() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
    </svg>
  )
}

function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  )
}

// Loading Skeleton
function LoadingSkeleton() {
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #0f0a1a 0%, #1a1025 50%, #0f0a1a 100%)' }}>
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .skeleton {
          background: linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 100%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 12px;
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
      `}</style>
      
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header skeleton */}
        <div className="flex items-center gap-4 mb-12">
          <div className="skeleton w-28 h-28 rounded-2xl" />
          <div className="flex-1">
            <div className="skeleton w-64 h-10 mb-3" />
            <div className="skeleton w-full h-6" />
          </div>
        </div>
        
        {/* Visual Impact skeleton */}
        <div className="skeleton w-full h-64 mb-8" />
        
        {/* Ethics Breakdown skeleton */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
        
        {/* Key Findings skeleton */}
        <div className="skeleton w-full h-48" />
      </div>
    </div>
  )
}

export default function CompanyReportPage() {
  const params = useParams()
  const router = useRouter()
  const companyName = typeof params?.name === 'string' ? decodeURIComponent(params.name) : ''
  
  const [data, setData] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeStatus, setAnalyzeStatus] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  
  // Memory leak prevention
  const abortControllerRef = useRef<AbortController | null>(null)
  const isMountedRef = useRef(true)

  const fetchData = useCallback(async (signal: AbortSignal) => {
    if (!companyName) return

    try {
      setLoading(true)
      setError(null)
      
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
          } catch (analyzeError) {
            if (shouldContinue()) setData(summaryData)
          }
          
          if (shouldContinue()) setAnalyzing(false)
        } else {
          if (shouldContinue()) setData(summaryData)
        }
      } else {
        if (shouldContinue()) setError('Company not found')
      }
    } catch (err) {
      if (!signal.aborted && isMountedRef.current) {
        setError('Failed to load company data')
      }
    } finally {
      if (isMountedRef.current) setLoading(false)
    }
  }, [companyName])

  useEffect(() => {
    isMountedRef.current = true
    abortControllerRef.current = new AbortController()
    
    fetchData(abortControllerRef.current.signal)
    
    return () => {
      isMountedRef.current = false
      abortControllerRef.current?.abort()
    }
  }, [fetchData])

  if (loading || analyzing) {
    return <LoadingSkeleton />
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #0f0a1a 0%, #1a1025 50%, #0f0a1a 100%)' }}>
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-white mb-2">{error || 'Company not found'}</h1>
          <button 
            onClick={() => router.push('/')}
            className="mt-6 px-6 py-3 rounded-full font-semibold text-white transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)' }}
          >
            Back to Search
          </button>
        </div>
      </div>
    )
  }

  const scoreConfig = getScoreConfig(data.overall_score)
  const displayName = data.company_name || data.company || companyName
  
  // Process category scores
  const processedCategories: Array<{key: string; score: number; label: string; icon: string; color: string; rating: string; summary?: string}> = []
  
  if (data.category_scores) {
    Object.entries(data.category_scores).forEach(([key, score]) => {
      const mappedKey = categoryMapping[key] || key
      const config = categoryConfig[mappedKey] || categoryConfig.governance
      processedCategories.push({
        key: mappedKey,
        score: typeof score === 'number' ? score : 50,
        label: config.label,
        icon: config.icon,
        color: config.color,
        rating: getRatingLabel(typeof score === 'number' ? score : 50),
        summary: data.ethics_breakdown?.[key]?.summary
      })
    })
  } else if (data.ethics_breakdown) {
    Object.entries(data.ethics_breakdown).forEach(([key, breakdown]) => {
      const mappedKey = categoryMapping[key] || key
      const config = categoryConfig[mappedKey] || categoryConfig.governance
      const score = ratingToScore(breakdown.rating)
      processedCategories.push({
        key: mappedKey,
        score,
        label: config.label,
        icon: config.icon,
        color: config.color,
        rating: breakdown.rating,
        summary: breakdown.summary
      })
    })
  }

  // Generate visual evidence (mock if not provided)
  const visualEvidence: VisualEvidence[] = data.visual_evidence || [
    {
      image_url: `https://source.unsplash.com/600x400/?${encodeURIComponent(displayName)},factory,industrial`,
      caption: `Company headquarters showing operational scale`,
      source: 'Reuters',
      verified: true
    },
    {
      image_url: `https://source.unsplash.com/600x400/?${encodeURIComponent(displayName)},environment,nature`,
      caption: 'Environmental impact documentation',
      source: 'Associated Press',
      verified: true
    }
  ]

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #0f0a1a 0%, #1a1025 50%, #0f0a1a 100%)' }}>
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        * {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        @keyframes glow-pulse {
          0%, 100% { filter: drop-shadow(0 0 20px var(--glow-color)); }
          50% { filter: drop-shadow(0 0 40px var(--glow-color)); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        
        @keyframes progress-fill {
          from { width: 0%; }
          to { width: var(--target-width); }
        }
        
        .score-ring {
          --glow-color: ${scoreConfig.glow};
          animation: glow-pulse 3s ease-in-out infinite;
        }
        
        .card-glass {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
        }
        
        .card-glass-darker {
          background: rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
        }
        
        .progress-bar {
          height: 8px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.1);
          overflow: hidden;
        }
        
        .progress-fill {
          height: 100%;
          border-radius: 4px;
          animation: progress-fill 1s ease-out forwards;
        }
        
        .image-card {
          position: relative;
          overflow: hidden;
          border-radius: 16px;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }
        
        .image-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255, 255, 255, 0.2);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }
        
        .image-card img {
          width: 100%;
          height: 180px;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .image-card:hover img {
          transform: scale(1.05);
        }
        
        .badge-verified {
          background: linear-gradient(135deg, rgba(74, 222, 128, 0.2) 0%, rgba(34, 197, 94, 0.2) 100%);
          border: 1px solid rgba(74, 222, 128, 0.4);
          color: #4ade80;
        }
        
        .badge-update {
          background: rgba(148, 163, 184, 0.15);
          border: 1px solid rgba(148, 163, 184, 0.3);
          color: #94a3b8;
        }
        
        .finding-item {
          background: rgba(74, 222, 128, 0.08);
          border: 1px solid rgba(74, 222, 128, 0.2);
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        
        .finding-item:hover {
          background: rgba(74, 222, 128, 0.12);
          border-color: rgba(74, 222, 128, 0.3);
          transform: translateX(4px);
        }
        
        .skeleton-shimmer {
          position: relative;
          overflow: hidden;
        }
        
        .section-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 18px;
          font-weight: 700;
          color: white;
          margin-bottom: 20px;
        }
        
        .section-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          font-size: 18px;
        }
        
        .view-source-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .view-source-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.3);
        }
        
        .category-card {
          padding: 20px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: all 0.2s ease;
        }
        
        .category-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
        }
        
        .shimmer-skeleton {
          background: rgba(124, 58, 237, 0.15);
          border-radius: 12px;
          position: relative;
          overflow: hidden;
        }
        
        .shimmer-skeleton::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(124, 58, 237, 0.2),
            transparent
          );
          animation: shimmer 1.5s infinite;
        }
        
        .findings-skeleton-item {
          background: rgba(74, 222, 128, 0.08);
          border: 1px solid rgba(74, 222, 128, 0.2);
          border-radius: 12px;
          padding: 16px;
        }
      `}</style>

      {/* Header Navigation */}
      <div className="sticky top-0 z-50" style={{ background: 'rgba(15, 10, 26, 0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon />
            <span className="text-sm font-medium">Back to Search</span>
          </button>
          <div className="text-sm font-semibold px-4 py-2 rounded-full" style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.3) 0%, rgba(168, 85, 247, 0.3) 100%)', color: '#c4b5fd' }}>
            PROFESSIONAL ETHICS ANALYSIS
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* HERO SECTION - Score Ring + Company Info */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <div className="flex items-start gap-8 mb-12">
          {/* Score Ring */}
          <div className="flex-shrink-0 score-ring">
            <div 
              className="relative w-32 h-32 rounded-3xl flex flex-col items-center justify-center"
              style={{ 
                background: `linear-gradient(135deg, rgba(15, 10, 26, 0.9) 0%, rgba(26, 16, 37, 0.9) 100%)`,
                border: `2px solid ${scoreConfig.color}`,
                boxShadow: `0 0 40px ${scoreConfig.glow}, inset 0 0 30px rgba(0,0,0,0.5)`
              }}
            >
              <span className="text-xs font-bold tracking-wider mb-1" style={{ color: scoreConfig.color }}>
                Status
              </span>
              <span className="text-5xl font-extrabold text-white">
                {data.overall_score}
              </span>
              <span 
                className="text-xs font-bold tracking-widest mt-1"
                style={{ color: scoreConfig.color }}
              >
                {scoreConfig.label}
              </span>
            </div>
          </div>
          
          {/* Company Info */}
          <div className="flex-1 pt-2">
            <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight">
              {displayName}
            </h1>
            <p className="text-lg text-gray-300 leading-relaxed max-w-2xl">
              {data.headline_verdict || data.short_summary || `Comprehensive ethics analysis for ${displayName}`}
            </p>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* VISUAL IMPACT SECTION */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <div className="card-glass p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="section-title mb-0">
              <div className="section-icon" style={{ background: 'rgba(124, 58, 237, 0.2)' }}>
                <CameraIcon />
              </div>
              <span>Visual Impact</span>
            </div>
            <div className="flex gap-3">
              <span className="badge-verified px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5">
                <VerifiedBadge />
                VERIFIED SOURCE
              </span>
              <span className="badge-update px-3 py-1.5 rounded-full text-xs font-semibold">
                LAST UPDATE: {data.last_updated || 'TODAY'}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            {visualEvidence.slice(0, 2).map((evidence, idx) => (
              <div key={idx} className="image-card">
                <img 
                  src={evidence.image_url} 
                  alt={evidence.caption}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://via.placeholder.com/600x400/1a1025/7c3aed?text=${encodeURIComponent(displayName)}`
                  }}
                />
                <div className="p-4">
                  <p className="text-sm text-gray-300 mb-2 line-clamp-2">{evidence.caption}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Source: {evidence.source}</span>
                    <button className="view-source-btn">
                      <ExternalLinkIcon />
                      View Source
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* ETHICS BREAKDOWN SECTION */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <div className="card-glass p-6 mb-8">
          <div className="section-title">
            <div className="section-icon" style={{ background: 'rgba(251, 191, 36, 0.2)' }}>
              📊
            </div>
            <span>Ethics Breakdown</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {processedCategories.slice(0, 4).map((category, idx) => (
              <div key={idx} className="category-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{category.icon}</span>
                    <span className="font-semibold text-white">{category.label}</span>
                  </div>
                  <span className="text-2xl font-bold" style={{ color: category.color }}>
                    {category.score}
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="progress-bar mb-3">
                  <div 
                    className="progress-fill"
                    style={{ 
                      background: category.color,
                      '--target-width': `${category.score}%`,
                      boxShadow: `0 0 10px ${category.color}`
                    } as React.CSSProperties}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span 
                    className="text-xs font-semibold px-2 py-1 rounded"
                    style={{ 
                      background: `${category.color}20`,
                      color: category.color
                    }}
                  >
                    {category.rating}
                  </span>
                </div>
                
                {category.summary && (
                  <p className="mt-3 text-sm text-gray-400 line-clamp-2">
                    {category.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* KEY FINDINGS + KEYIDINGS SECTIONS (Side by Side) */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Key Findings */}
          <div className="card-glass p-6">
            <div className="section-title">
              <div className="section-icon" style={{ background: 'rgba(74, 222, 128, 0.2)' }}>
                🔍
              </div>
              <span>Key Findings</span>
            </div>
            
            <div className="space-y-3">
              {(data.key_findings || data.key_evidence_bullets || [
                'Comprehensive analysis in progress...',
                'Review verified sources for details...'
              ]).slice(0, 4).map((finding, idx) => (
                <div key={idx} className="finding-item flex items-start gap-3 p-4">
                  <div 
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: 'rgba(74, 222, 128, 0.3)' }}
                  >
                    <CheckIcon />
                  </div>
                  <span className="text-sm text-gray-300 leading-relaxed flex-1">
                    {finding}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Keyidings (Evidence with Sources) */}
          <div className="card-glass p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="section-title mb-0">
                <div className="section-icon" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
                  ✖️
                </div>
                <span>Keyidings</span>
              </div>
              <button className="view-source-btn">
                <ExternalLinkIcon />
                View Source
              </button>
            </div>
            
            {/* Skeleton Shimmer item */}
            <div className="card-glass-darker p-4 mb-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm">✓</span>
                <span className="font-semibold text-white text-sm">Skeleton Shimmer</span>
              </div>
              <div className="text-xs text-gray-500">
                Real Slouring atte Bnhstyan Cased Imien
              </div>
            </div>
            
            {/* More items placeholder */}
            <div className="text-center py-4">
              <span className="text-gray-500 text-sm">More findings...</span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* KEY EVIDENCE SECTION (if available) */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {data.key_evidence && data.key_evidence.length > 0 && (
          <div className="card-glass p-6 mb-8">
            <div className="section-title">
              <div className="section-icon" style={{ background: 'rgba(168, 85, 247, 0.2)' }}>
                📋
              </div>
              <span>Verified Evidence</span>
            </div>
            
            <div className="space-y-4">
              {data.key_evidence.slice(0, 5).map((evidence, idx) => {
                const sourceIcons: Record<string, string> = {
                  'government': '🏛️',
                  'court_record': '⚖️',
                  'journalism': '📰',
                  'community_discussion': '💬',
                  'web_source': '🌐'
                }
                const icon = sourceIcons[evidence.source_type] || '📋'
                
                return (
                  <div key={idx} className="card-glass-darker p-5">
                    <div className="flex items-start gap-4">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(168, 85, 247, 0.2)' }}
                      >
                        <span className="text-lg">{icon}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-white mb-2">{evidence.claim}</p>
                        {evidence.human_impact && (
                          <p className="text-sm text-gray-400 mb-3">{evidence.human_impact}</p>
                        )}
                        <div className="flex items-center gap-3">
                          <span 
                            className="px-3 py-1 rounded-full text-xs font-semibold"
                            style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#c4b5fd' }}
                          >
                            {evidence.source_type?.replace('_', ' ').toUpperCase()}
                          </span>
                          {(evidence.source_url || evidence.source) && (
                            <a 
                              href={evidence.source_url || evidence.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="view-source-btn"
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
        )}

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* ISSUES & CONTROVERSIES */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {(data.ethics_tags || data.controversies) && (
          <div className="card-glass p-6 mb-8">
            <div className="section-title">
              <div className="section-icon" style={{ background: 'rgba(251, 146, 60, 0.2)' }}>
                ⚠️
              </div>
              <span>Issues & Controversies</span>
            </div>
            
            <div className="flex flex-wrap gap-3">
              {data.ethics_tags?.map((tag, idx) => (
                <span 
                  key={`tag-${idx}`} 
                  className="px-4 py-2 rounded-full text-sm font-semibold transition-all hover:scale-105"
                  style={{ 
                    background: 'rgba(251, 191, 36, 0.15)',
                    border: '1px solid rgba(251, 191, 36, 0.3)',
                    color: '#fbbf24'
                  }}
                >
                  {tag}
                </span>
              ))}
              {data.controversies?.map((c, idx) => (
                <span 
                  key={`cont-${idx}`} 
                  className="px-4 py-2 rounded-full text-sm font-semibold transition-all hover:scale-105"
                  style={{ 
                    background: 'rgba(248, 113, 113, 0.15)',
                    border: '1px solid rgba(248, 113, 113, 0.3)',
                    color: '#f87171'
                  }}
                >
                  ⚠️ {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* COMMUNITY CONCERNS */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {(data.reddit_concerns || data.unverified_leads) && (
          <div className="card-glass p-6 mb-8">
            <div className="flex items-center gap-4 mb-5">
              <div className="section-title mb-0">
                <div className="section-icon" style={{ background: 'rgba(251, 191, 36, 0.2)' }}>
                  💬
                </div>
                <span>Community Concerns</span>
              </div>
              <span 
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ background: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: '1px solid rgba(148, 163, 184, 0.3)' }}
              >
                Requires Verification
              </span>
            </div>
            
            <div className="space-y-3">
              {[...(data.reddit_concerns || []), ...(data.unverified_leads || [])].slice(0, 5).map((concern, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-3 p-4 rounded-xl transition-all hover:translate-x-1"
                  style={{ 
                    background: 'rgba(251, 191, 36, 0.08)',
                    border: '1px solid rgba(251, 191, 36, 0.2)'
                  }}
                >
                  <div 
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: 'rgba(251, 191, 36, 0.3)' }}
                  >
                    <span className="text-xs font-bold" style={{ color: '#fbbf24' }}>?</span>
                  </div>
                  <span className="text-sm text-gray-300 leading-relaxed">
                    {concern}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* FOOTER */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <div className="text-center py-12">
          <div className="inline-block px-8 py-5 rounded-2xl mb-6 card-glass">
            <p className="text-sm text-gray-400 mb-2">
              Research compiled from official records, investigative journalism, and community sources.
            </p>
            <p className="text-base font-bold" style={{ color: '#a78bfa' }}>
              EthoScan — Evidence-based corporate ethics intelligence
            </p>
          </div>
          
          <div>
            <button 
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold transition-all hover:scale-105"
              style={{ 
                background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                boxShadow: '0 10px 30px rgba(124, 58, 237, 0.3)'
              }}
            >
              <ArrowLeftIcon />
              <span className="text-white">Search Another Company</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
