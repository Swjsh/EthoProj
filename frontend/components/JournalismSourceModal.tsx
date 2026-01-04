"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Check, Shield, Newspaper, TrendingUp, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react"

export const JOURNALISM_SOURCES = [
    // Independent
    { id: 'propublica', label: 'ProPublica', domain: 'propublica.org', category: 'independent' },
    { id: 'intercept', label: 'The Intercept', domain: 'theintercept.com', category: 'independent' },
    { id: 'reveal', label: 'Reveal', domain: 'revealnews.org', category: 'independent' },
    { id: 'icij', label: 'ICIJ', domain: 'icij.org', category: 'independent' },
    { id: 'cij', label: 'Cij', domain: 'cij.org', category: 'independent' },

    // National
    { id: 'nytimes', label: 'NY Times', domain: 'nytimes.com', category: 'national' },
    { id: 'washpost', label: 'Washington Post', domain: 'washingtonpost.com', category: 'national' },
    { id: 'ap', label: 'Associated Press', domain: 'apnews.com', category: 'national' },
    { id: 'reuters', label: 'Reuters', domain: 'reuters.com', category: 'national' },
    { id: 'bbc', label: 'BBC', domain: 'bbc.com', category: 'national' },
    { id: 'guardian_investigates', label: 'Guardian Investigative', domain: 'theguardian.com', category: 'national' },
    { id: 'npr', label: 'NPR', domain: 'npr.org', category: 'national' },

    // Business
    { id: 'bloomberg', label: 'Bloomberg', domain: 'bloomberg.com', category: 'business' },
    { id: 'wsj', label: 'WSJ', domain: 'wsj.com', category: 'business' },
    { id: 'cnbc', label: 'CNBC', domain: 'cnbc.com', category: 'business' },
    { id: 'forbes', label: 'Forbes', domain: 'forbes.com', category: 'business' }
]

const CATEGORIES = [
    {
        id: 'independent',
        label: 'Independent Journalism',
        description: 'Non-profit investigative organizations',
        icon: Shield,
        color: 'emerald',
        bg: 'bg-emerald-500',
        text: 'text-emerald-500',
        border: 'border-emerald-500'
    },
    {
        id: 'national',
        label: 'News - National',
        description: 'Major wire services & outlets',
        icon: Newspaper,
        color: 'blue',
        bg: 'bg-blue-500',
        text: 'text-blue-500',
        border: 'border-blue-500'
    },
    {
        id: 'business',
        label: 'News - Business',
        description: 'Financial & business reporting',
        icon: TrendingUp,
        color: 'pink',
        bg: 'bg-pink-500',
        text: 'text-pink-500',
        border: 'border-pink-500'
    }
]

interface JournalismSourceModalProps {
    isOpen: boolean
    onClose: () => void
    selectedSources: string[]
    onToggleSource: (id: string) => void
}

export function JournalismSourceModal({ isOpen, onClose, selectedSources, onToggleSource }: JournalismSourceModalProps) {
    // Keep track of expanded categories (accordion style)
    const [expandedCats, setExpandedCats] = useState<string[]>([])

    if (!isOpen) return null

    const activeCount = selectedSources.length
    const totalCount = JOURNALISM_SOURCES.length
    const percentage = (activeCount / totalCount) * 100

    const toggleCategory = (catId: string) => {
        setExpandedCats(prev =>
            prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
        )
    }

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative max-w-2xl w-full glass-card rounded-[2.5rem] p-8 border border-white/10 shadow-2xl overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-[inset_0_0_20px_rgba(245,158,11,0.1)]">
                                <span className="text-2xl">✨</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-display font-black text-white leading-tight">Journalism Sources</h3>
                                <p className="text-sm text-slate-500 font-medium">Customize which outlets to search</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Unified Progress Bar */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <div className="h-2 flex-1 bg-white/5 rounded-full overflow-hidden mr-4">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    className="h-full bg-gradient-to-r from-orange-600 to-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                                />
                            </div>
                            <span className="text-xs font-black text-white whitespace-nowrap">{activeCount}/{totalCount} Active</span>
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar mb-8">
                        {CATEGORIES.map(cat => {
                            const catSources = JOURNALISM_SOURCES.filter(s => s.category === cat.id)
                            const activeInCat = catSources.filter(s => selectedSources.includes(s.id)).length
                            const allActive = activeInCat === catSources.length
                            const isExpanded = expandedCats.includes(cat.id)

                            return (
                                <div
                                    key={cat.id}
                                    className={`
                                        rounded-3xl border transition-all duration-300 overflow-hidden
                                        ${isExpanded ? "bg-white/[0.02] border-white/10" : "bg-transparent border-white/5 hover:bg-white/[0.02]"}
                                    `}
                                >
                                    {/* Card Header */}
                                    <div className="p-5 flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl ${cat.bg}/10 flex items-center justify-center ${cat.text} shadow-[inset_0_0_15px_rgba(0,0,0,0.2)]`}>
                                            <cat.icon className="w-6 h-6" />
                                        </div>

                                        <div className="flex-1 min-w-0" onClick={() => toggleCategory(cat.id)}>
                                            <div className="flex items-center gap-3 cursor-pointer">
                                                <h4 className="text-lg font-black text-white tracking-tight">{cat.label}</h4>
                                                <span className={`text-xs font-bold ${cat.text} bg-white/5 px-2 py-0.5 rounded-full`}>
                                                    {activeInCat}/{catSources.length}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium mt-0.5">{cat.description}</p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    if (allActive) {
                                                        catSources.forEach(s => {
                                                            if (selectedSources.includes(s.id)) onToggleSource(s.id)
                                                        })
                                                    } else {
                                                        catSources.forEach(s => {
                                                            if (!selectedSources.includes(s.id)) onToggleSource(s.id)
                                                        })
                                                    }
                                                }}
                                                className={`
                                                    px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
                                                    ${allActive
                                                        ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                                                        : "bg-white/5 text-amber-500 hover:bg-amber-500/10 border border-amber-500/30"}
                                                `}
                                            >
                                                {allActive ? "All On" : "Select All"}
                                            </button>

                                            <button
                                                onClick={() => toggleCategory(cat.id)}
                                                className="p-2 text-slate-500 hover:text-white transition-colors"
                                            >
                                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Card Body (Source Chips) */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="p-5 pt-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                                    {catSources.map(source => (
                                                        <button
                                                            key={source.id}
                                                            onClick={() => onToggleSource(source.id)}
                                                            className={`
                                                                py-3 px-2 rounded-xl border text-[10px] font-bold text-center transition-all
                                                                ${selectedSources.includes(source.id)
                                                                    ? `bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.1)]`
                                                                    : "bg-black/20 border-white/5 text-slate-500 hover:border-white/10 hover:text-slate-400"}
                                                            `}
                                                        >
                                                            {source.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )
                        })}
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => {
                                JOURNALISM_SOURCES.forEach(s => {
                                    if (!selectedSources.includes(s.id)) onToggleSource(s.id)
                                })
                            }}
                            className="px-6 py-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all"
                        >
                            Enable All
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 py-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-black font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-orange-600/20 transition-all"
                        >
                            Apply Sources
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}

