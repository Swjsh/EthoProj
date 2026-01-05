"use client"

import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, X, Shield, Activity, AlertTriangle, CheckCircle } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { UnifiedFooter } from "./LegalDisclaimer"

interface HeroReportSlideProps {
    companyName: string
    overallScore: number
    keyFindings: string[]
    onContinue: () => void
    onBack: () => void
    sourcesData?: {
        sources?: string[]
        sources_used?: {
            government?: number
            court?: number
            journalism?: number
            reddit_leads?: number
            official_government?: string[]
            legal_records?: string[]
            investigative_journalism?: string[]
        }
    }
}

export function HeroReportSlide({
    companyName,
    overallScore,
    keyFindings,
    onContinue,
    onBack,
    sourcesData
}: HeroReportSlideProps) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [])

    // Get score style based on the score
    const getScoreStyle = (score: number) => {
        if (score >= 80) return { label: "Excellent", text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" }
        if (score >= 60) return { label: "Good", text: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" }
        if (score >= 40) return { label: "Fair", text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" }
        if (score >= 20) return { label: "Poor", text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30" }
        return { label: "Critical", text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/30" }
    }

    const scoreStyle = getScoreStyle(overallScore)

    // Calculate total sources from data
    const calculateTotalSources = () => {
        if (!sourcesData) return 0

        // Try to sum from sources_used object first
        if (sourcesData.sources_used) {
            const { government = 0, court = 0, journalism = 0, reddit_leads = 0 } = sourcesData.sources_used
            const numericTotal = government + court + journalism + reddit_leads

            // Also count array sources if available
            const officialGov = sourcesData.sources_used.official_government?.length || 0
            const legalRecords = sourcesData.sources_used.legal_records?.length || 0
            const journalism_sources = sourcesData.sources_used.investigative_journalism?.length || 0
            const arrayTotal = officialGov + legalRecords + journalism_sources

            // Use whichever is larger
            const total = Math.max(numericTotal, arrayTotal)
            if (total > 0) return total
        }

        // Fallback to sources array length
        if (sourcesData.sources && sourcesData.sources.length > 0) {
            return sourcesData.sources.length
        }

        return 0
    }

    const totalSources = calculateTotalSources()
    const sourcesText = totalSources > 100 ? `${totalSources}+ Sources Analyzed` : totalSources > 0 ? `${totalSources} Sources Analyzed` : "Multiple Sources Analyzed"

    // Format key findings into big squares (show first 3-4)
    const displayFindings = keyFindings.slice(0, 4)

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl"
            >
                <div className="relative max-w-6xl w-full glass-card rounded-[2.5rem] border border-white/10 shadow-[0_0_100px_rgba(245,158,11,0.2)] overflow-hidden bg-slate-950/95">

                    {/* Background Effects */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 blur-[100px] translate-y-1/2 -translate-x-1/2" />

                    {/* Close Button */}
                    <button
                        onClick={() => {
                            if (isProcessing) return
                            setIsProcessing(true)
                            onBack()
                        }}
                        className="absolute top-6 right-6 p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all z-50 border border-white/10 hover:border-white/20"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* Header Section */}
                    <div className="relative z-10 px-10 py-8 border-b border-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                                    <Shield className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-display font-black text-white tracking-tight">
                                        {companyName}
                                    </h2>
                                    <p className="text-sm text-slate-400 font-medium">
                                        Ethics Intelligence Report
                                    </p>
                                </div>
                            </div>
                            <div className={`flex items-center gap-3 px-5 py-2 rounded-2xl border ${scoreStyle.bg} ${scoreStyle.border}`}>
                                <div className="text-right">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Overall Score</div>
                                    <div className={`text-lg font-bold ${scoreStyle.text}`}>{scoreStyle.label}</div>
                                </div>
                                <div className="h-8 w-[1px] bg-white/10" />
                                <div className="flex flex-col items-center leading-none">
                                    <span className="text-3xl font-display font-black text-white">{overallScore}</span>
                                    <span className="text-[9px] text-slate-500 font-bold">/100</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="relative z-10 px-10 py-8">
                        <div className="text-center mb-10">
                            <h3 className="text-5xl font-display font-black text-white mb-3 tracking-tight">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-blue-400">
                                    Here's What We Found
                                </span>
                            </h3>
                            <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-6">
                                Click any tile below to reveal the full investigation. Each square represents a key finding backed by verified evidence.
                            </p>

                            <div className="flex items-center justify-center gap-2 mb-2">
                                <div className="h-px w-12 bg-white/10"></div>
                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">{sourcesText}</span>
                                <div className="h-px w-12 bg-white/10"></div>
                            </div>

                            {/* Horizontal Scrolling Article Tiles */}
                            <div className="relative h-24 my-8 overflow-hidden">
                                {/* Gradient overlays for fade effect */}
                                <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-slate-950/95 to-transparent z-10 pointer-events-none" />
                                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-slate-950/95 to-transparent z-10 pointer-events-none" />

                                {/* Scrolling container */}
                                <div className="flex gap-4 animate-scroll-left">
                                    {/* First set of tiles */}
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-lg flex-shrink-0">🌐</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-0.5 truncate">Web Intelligence</div>
                                            <div className="text-xs font-bold text-white truncate">Google News</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-lg flex-shrink-0">💬</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-0.5 truncate">Public Sentiment</div>
                                            <div className="text-xs font-bold text-white truncate">Reddit Discussion</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-lg flex-shrink-0">📰</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-0.5 truncate">Media Coverage</div>
                                            <div className="text-xs font-bold text-white truncate">ProPublica</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-lg flex-shrink-0">🏛️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-0.5 truncate">Regulatory Filings</div>
                                            <div className="text-xs font-bold text-white truncate">SEC EDGAR</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-lg flex-shrink-0">🛡️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-0.5 truncate">Digital Integrity</div>
                                            <div className="text-xs font-bold text-white truncate">NIST NVD</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-lg flex-shrink-0">⚖️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-amber-400 uppercase tracking-widest mb-0.5 truncate">Political Lean</div>
                                            <div className="text-xs font-bold text-white truncate">OpenSecrets</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center text-lg flex-shrink-0">👥</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-pink-400 uppercase tracking-widest mb-0.5 truncate">Internal Health</div>
                                            <div className="text-xs font-bold text-white truncate">Glassdoor</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-lime-500/10 to-transparent border border-lime-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-lime-500/20 flex items-center justify-center text-lg flex-shrink-0">🌱</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-lime-400 uppercase tracking-widest mb-0.5 truncate">Eco-Footprint</div>
                                            <div className="text-xs font-bold text-white truncate">EPA ECHO</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-violet-500/10 to-transparent border border-violet-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center text-lg flex-shrink-0">📊</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-violet-400 uppercase tracking-widest mb-0.5 truncate">Performance</div>
                                            <div className="text-xs font-bold text-white truncate">Yahoo Finance</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-lg flex-shrink-0">🔗</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-0.5 truncate">Ethical Sourcing</div>
                                            <div className="text-xs font-bold text-white truncate">Walk Free</div>
                                        </div>
                                    </div>

                                    {/* Duplicate set for seamless loop */}
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-lg flex-shrink-0">🌐</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-0.5 truncate">Web Intelligence</div>
                                            <div className="text-xs font-bold text-white truncate">Google News</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-lg flex-shrink-0">💬</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-0.5 truncate">Public Sentiment</div>
                                            <div className="text-xs font-bold text-white truncate">Reddit Discussion</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-lg flex-shrink-0">📰</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-0.5 truncate">Media Coverage</div>
                                            <div className="text-xs font-bold text-white truncate">ProPublica</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-lg flex-shrink-0">🏛️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-0.5 truncate">Regulatory Filings</div>
                                            <div className="text-xs font-bold text-white truncate">SEC EDGAR</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-lg flex-shrink-0">🛡️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-0.5 truncate">Digital Integrity</div>
                                            <div className="text-xs font-bold text-white truncate">NIST NVD</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-lg flex-shrink-0">⚖️</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-amber-400 uppercase tracking-widest mb-0.5 truncate">Political Lean</div>
                                            <div className="text-xs font-bold text-white truncate">OpenSecrets</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center text-lg flex-shrink-0">👥</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-pink-400 uppercase tracking-widest mb-0.5 truncate">Internal Health</div>
                                            <div className="text-xs font-bold text-white truncate">Glassdoor</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-lime-500/10 to-transparent border border-lime-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-lime-500/20 flex items-center justify-center text-lg flex-shrink-0">🌱</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-lime-400 uppercase tracking-widest mb-0.5 truncate">Eco-Footprint</div>
                                            <div className="text-xs font-bold text-white truncate">EPA ECHO</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-violet-500/10 to-transparent border border-violet-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center text-lg flex-shrink-0">📊</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-violet-400 uppercase tracking-widest mb-0.5 truncate">Performance</div>
                                            <div className="text-xs font-bold text-white truncate">Yahoo Finance</div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-64 h-20 rounded-xl bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-lg flex-shrink-0">🔗</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-0.5 truncate">Ethical Sourcing</div>
                                            <div className="text-xs font-bold text-white truncate">Walk Free</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Key Finding Squares */}
                        <div className={`grid gap-4 mb-8 transition-all duration-500 ${isExpanded ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'}`}>
                            {displayFindings.map((finding, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`group relative rounded-2xl border overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${isExpanded ? 'bg-slate-900/50 border-white/10 hover:border-amber-500/40' : 'bg-gradient-to-br from-white/5 to-transparent border-white/10 hover:border-amber-500/30 hover:bg-white/10'}`}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        if (isProcessing) return

                                        if (!isExpanded) {
                                            setIsExpanded(true)
                                            setIsProcessing(true)
                                            // Delay to show expansion before loading full report
                                            timeoutRef.current = setTimeout(() => {
                                                if (!isProcessing) {
                                                    onContinue()
                                                }
                                            }, 800)
                                        } else {
                                            setIsProcessing(true)
                                            onContinue()
                                        }
                                    }}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 via-transparent to-blue-500/0 opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none" />

                                    <div className="relative z-10 p-6 flex flex-col h-full">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${index % 3 === 0 ? 'bg-amber-500/20 text-amber-400' : index % 3 === 1 ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                {index === 0 ? <Activity className="w-5 h-5" /> :
                                                    index === 1 ? <Shield className="w-5 h-5" /> :
                                                        index === 2 ? <AlertTriangle className="w-5 h-5" /> :
                                                            <CheckCircle className="w-5 h-5" />}
                                            </div>
                                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                Finding {index + 1}
                                            </div>
                                        </div>
                                        <div className="text-sm font-bold text-white leading-snug mb-2 line-clamp-3">
                                            {finding}
                                        </div>
                                        <div className="mt-auto flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <span className="group-hover:text-amber-400 transition-colors">Click to Explore</span>
                                            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-center gap-4 mb-10">
                            <button
                                onClick={() => {
                                    if (isProcessing) return
                                    setIsProcessing(true)
                                    onBack()
                                }}
                                className="px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                Back to Search
                            </button>
                            <button
                                onClick={() => {
                                    if (isProcessing) return
                                    setIsProcessing(true)
                                    onContinue()
                                }}
                                className="group relative px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white font-bold shadow-lg shadow-amber-500/30 hover:from-amber-600 hover:via-amber-700 hover:to-amber-800 transition-all hover:scale-[1.02] active:scale-[0.98] overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                <span className="relative z-10 flex items-center gap-2">
                                    View Full Report
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </span>
                            </button>
                        </div>

                        {/* Redesigned Official Disclaimer */}
                        <UnifiedFooter />
                    </div>

                    {/* Progress Indicator */}

                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-blue-500 to-purple-500 animate-pulse" />
                </div>
            </motion.div>
        </AnimatePresence>
    )
}