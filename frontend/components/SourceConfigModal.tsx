"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react"
import { CHANNEL_CONFIGS, ChannelConfig } from "@/lib/search-data"

interface SourceConfigModalProps {
    isOpen: boolean
    onClose: () => void
    activeChannelId: string | null
    selectedSources: string[]
    onUpdateSelectedSources: (sources: string[]) => void
}

export function SourceConfigModal({ isOpen, onClose, activeChannelId, selectedSources, onUpdateSelectedSources }: SourceConfigModalProps) {
    const [expandedCats, setExpandedCats] = useState<string[]>([])

    // Get the config for the active channel
    const config = activeChannelId ? CHANNEL_CONFIGS[activeChannelId] : null

    // Reset expanded cats when channel changes or modal opens
    useEffect(() => {

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setExpandedCats([])
    }, [activeChannelId, isOpen])

    if (!isOpen || !config) return null

    const activeCount = config.sources.filter(s => selectedSources.includes(s.id)).length
    const totalCount = config.sources.length
    const percentage = totalCount > 0 ? (activeCount / totalCount) * 100 : 0

    const toggleCategory = (catId: string) => {
        setExpandedCats(prev =>
            prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
        )
    }

    const toggleSingleSource = (id: string) => {
        const next = selectedSources.includes(id)
            ? selectedSources.filter(s => s !== id)
            : [...selectedSources, id]
        onUpdateSelectedSources(next)
    }

    // Helper to toggle all in a category
    const toggleAllInCategory = (catId: string, turnOn: boolean) => {
        const catSourceIds = config.sources.filter(s => s.category === catId).map(s => s.id)
        let next = [...selectedSources]

        if (turnOn) {
            // Add any that aren't already there
            catSourceIds.forEach(id => {
                if (!next.includes(id)) next.push(id)
            })
        } else {
            // Remove checks
            next = next.filter(id => !catSourceIds.includes(id))
        }
        onUpdateSelectedSources(next)
    }

    // Helper to toggle all in the entire channel
    const toggleAllInChannel = (turnOn: boolean) => {
        const channelSourceIds = config.sources.map(s => s.id)
        let next = [...selectedSources]

        if (turnOn) {
            channelSourceIds.forEach(id => {
                if (!next.includes(id)) next.push(id)
            })
        } else {
            next = next.filter(id => !channelSourceIds.includes(id))
        }
        onUpdateSelectedSources(next)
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
                            <div className={`w-12 h-12 rounded-2xl bg-${config.themeColor}-500/10 flex items-center justify-center text-${config.themeColor}-500 shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]`}>
                                <span className="text-2xl">✨</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-display font-black text-white leading-tight">{config.label} Sources</h3>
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

                    {/* Segmented Progress Bar */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2 gap-4">
                            <div className="flex-1 flex gap-1 h-2">
                                {Array.from({ length: totalCount }).map((_, i) => (
                                    <div
                                        key={i}
                                        className={`flex-1 rounded-full transition-all duration-300 ${i < activeCount
                                            ? `bg-${config.themeColor}-500 shadow-[0_0_8px_rgba(255,255,255,0.4)]`
                                            : "bg-white/10"
                                            }`}
                                    />
                                ))}
                            </div>
                            <span className="text-xs font-black text-white whitespace-nowrap min-w-[60px] text-right">
                                {activeCount}/{totalCount} Active
                            </span>
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar mb-8">
                        {config.categories.map(cat => {
                            const catSources = config.sources.filter(s => s.category === cat.id)
                            const activeInCat = catSources.filter(s => selectedSources.includes(s.id)).length
                            const allActive = activeInCat === catSources.length && catSources.length > 0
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
                                                    toggleAllInCategory(cat.id, !allActive)
                                                }}
                                                className={`
                                                    px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
                                                    ${allActive
                                                        ? `bg-${config.themeColor}-500 text-black shadow-lg shadow-${config.themeColor}-500/20`
                                                        : `bg-white/5 text-${config.themeColor}-500 hover:bg-${config.themeColor}-500/10 border border-${config.themeColor}-500/30`}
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
                                                <div className="p-5 pt-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                                    {catSources.map(source => {
                                                        const isSelected = selectedSources.includes(source.id)
                                                        return (
                                                            <motion.button
                                                                key={source.id}
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.96 }}
                                                                onClick={() => toggleSingleSource(source.id)}
                                                                className={`
                                                                    relative group py-3 px-3 rounded-xl text-[11px] font-bold text-center transition-all duration-300 overflow-hidden border backdrop-blur-sm
                                                                    ${isSelected
                                                                        ? `bg-gradient-to-br from-${config.themeColor}-600 to-${config.themeColor}-500 border-${config.themeColor}-400 text-white shadow-lg shadow-${config.themeColor}-500/25`
                                                                        : `bg-white/5 border-white/10 text-slate-400 hover:bg-white/[0.08] hover:border-white/20 hover:text-white`}
                                                                `}
                                                            >
                                                                {/* Selection Glow Effect */}
                                                                {isSelected && (
                                                                    <motion.div
                                                                        layoutId={`glow-${source.id}`}
                                                                        className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-50"
                                                                        transition={{ duration: 0.3 }}
                                                                    />
                                                                )}

                                                                {/* Hover Shine Effect (Inactive Only) */}
                                                                {!isSelected && (
                                                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                                                )}

                                                                <span className="relative z-10 truncate flex items-center justify-center gap-1.5 w-full">
                                                                    {source.label}
                                                                    {isSelected && (
                                                                        <motion.span
                                                                            initial={{ scale: 0 }}
                                                                            animate={{ scale: 1 }}
                                                                            className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                                                                        />
                                                                    )}
                                                                </span>
                                                            </motion.button>
                                                        )
                                                    })}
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
                            onClick={() => toggleAllInChannel(true)}
                            className="px-6 py-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all"
                        >
                            Enable All
                        </button>
                        <button
                            onClick={onClose}
                            className={`flex-1 py-4 bg-gradient-to-r from-${config.themeColor}-600 to-${config.themeColor}-500 hover:from-${config.themeColor}-500 hover:to-${config.themeColor}-400 text-black font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-${config.themeColor}-600/20 transition-all`}
                        >
                            Apply Sources
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
