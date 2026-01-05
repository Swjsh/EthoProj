import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    X, Check, RotateCcw, Filter, Power
} from "lucide-react"
import { SourceConfigModal } from "./SourceConfigModal"
import { RevealText } from "./ui/reveal-text"
import { CHANNEL_CONFIGS } from "@/lib/search-data"

interface DeepDiveModalProps {
    enabledPhases: string[]
    selectedSources: string[]
    onPhaseToggle: (id: string) => void
    onSourcesChange: (sources: string[]) => void
    onReset: () => void
}

export function DeepDiveModal({
    enabledPhases,
    selectedSources,
    onPhaseToggle,
    onSourcesChange,
    onReset
}: DeepDiveModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeChannelId, setActiveChannelId] = useState<string | null>(null)

    // A channel is active if ANY of its sources are selected
    const isChannelActive = (channelId: string) => {
        const config = CHANNEL_CONFIGS[channelId]
        if (!config) return false
        return config.sources.some(s => selectedSources.includes(s.id))
    }

    const openChannelConfig = (channelId: string) => {
        setActiveChannelId(channelId)
    }

    const toggleChannelPower = (channelId: string, e: React.MouseEvent) => {
        e.stopPropagation()
        const config = CHANNEL_CONFIGS[channelId]
        if (!config) return

        const channelSourceIds = config.sources.map(s => s.id)
        const isActive = isChannelActive(channelId)

        let next = [...selectedSources]
        if (isActive) {
            // Turn OFF: Remove all sources of this channel
            next = next.filter(id => !channelSourceIds.includes(id))
        } else {
            // Turn ON: Add all sources of this channel that aren't already there
            channelSourceIds.forEach(id => {
                if (!next.includes(id)) next.push(id)
            })
        }
        onSourcesChange(next)
    }

    const handleToggleSource = (id: string) => {
        const next = selectedSources.includes(id)
            ? selectedSources.filter(s => s !== id)
            : [...selectedSources, id]
        onSourcesChange(next)
    }

    // Determine active count based on channel configs with at least one source selected
    const activeCount = Object.keys(CHANNEL_CONFIGS).filter(id => isChannelActive(id)).length

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-3 px-10 py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-lg font-bold transition-all hover:border-amber-500/30 group"
            >
                <Filter className="w-4 h-4 text-amber-500 group-hover:rotate-12 transition-transform" />
                <span>Filters</span>
                {activeCount > 0 && (
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-[10px] font-black text-black">
                        {activeCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative max-w-4xl w-full bg-slate-950 rounded-[2rem] p-8 lg:p-10 border border-white/10 shadow-2xl overflow-hidden"
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-8 right-8 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-colors z-20"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="mb-8 relative z-10 flex items-end justify-between">
                                <div>
                                    <div className="mb-2 -ml-1">
                                        <RevealText
                                            text="Search Deep-Dive"
                                            fontSize="text-4xl"
                                            className="font-display !justify-start"
                                            overlayColor="text-amber-500"
                                        />
                                    </div>
                                    <p className="text-slate-400">Configure real-time scraping sources for this investigation.</p>
                                </div>

                                {/* Master Toggle */}
                                <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md p-2 rounded-2xl border border-white/10">
                                    <span className="text-xs font-bold text-slate-400 px-2 uppercase tracking-wider">
                                        All Sources
                                    </span>
                                    <button
                                        onClick={() => {
                                            const allSources = Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources.map(s => s.id))
                                            const isAllActive = activeCount === 8 // Simple heuristic: if all channels active (even partially), toggle off. Or full strict?
                                            // Better UX: If ANY are active, toggle OFF. If NONE active, toggle ON.
                                            // User requested "toggle all on/off". 
                                            // Let's go with: If all channels are active (at least 1 source each), turn OFF. Else turn ON ALL.
                                            // Actually standard toggle behavior: If toggle is "ON" position (all selected?), click turns off.

                                            // Let's use strict total coverage for the visual toggle state
                                            const totalSourceCount = allSources.length
                                            const currentCount = selectedSources.length
                                            const isFullyOn = currentCount === totalSourceCount

                                            if (isFullyOn) {
                                                onSourcesChange([])
                                            } else {
                                                onSourcesChange(allSources)
                                            }
                                        }}
                                        className={`
                                            relative w-14 h-8 rounded-full transition-all duration-300 shadow-inner
                                            ${selectedSources.length === Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources).length
                                                ? "bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                                                : "bg-slate-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"}
                                        `}
                                    >
                                        <motion.div
                                            className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center"
                                            animate={{
                                                x: selectedSources.length === Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources).length ? 24 : 0
                                            }}
                                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                        >
                                            <Power className={`w-3 h-3 ${selectedSources.length === Object.values(CHANNEL_CONFIGS).flatMap(c => c.sources).length ? "text-emerald-500" : "text-slate-400"}`} />
                                        </motion.div>
                                    </button>
                                </div>
                            </div>

                            {/* Grid of Channels */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 perspective-1000">
                                {Object.values(CHANNEL_CONFIGS).map((channel) => {
                                    const isActive = isChannelActive(channel.id)
                                    // Count active sources for this channel
                                    const activeSourceCount = channel.sources.filter(s => selectedSources.includes(s.id)).length

                                    // Get the first category icon as the channel icon
                                    const Icon = channel.categories[0].icon

                                    return (
                                        <motion.div
                                            key={channel.id}
                                            whileHover={{ scale: 1.02, rotateX: 2, rotateY: 2, z: 10 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                            className="group relative"
                                        >
                                            <div
                                                onClick={() => openChannelConfig(channel.id)}
                                                className={`
                                                    relative h-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left overflow-hidden cursor-pointer
                                                    ${isActive
                                                        ? `bg-${channel.themeColor}-950/20 border-${channel.themeColor}-500 shadow-[0_0_30px_rgba(255,255,255,0.05)]`
                                                        : "bg-black/40 border-white/10 hover:border-white/20 hover:bg-white/[0.02]"}
                                                `}
                                            >
                                                {/* Holographic Gradient Overlay */}
                                                <div className={`absolute inset-0 bg-gradient-to-br from-transparent via-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

                                                {/* Checkbox / Icon Area */}
                                                <div className={`
                                                    relative z-10 flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                                                    ${isActive
                                                        ? `bg-${channel.themeColor}-500 text-black shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-100`
                                                        : "bg-white/5 text-slate-500 scale-90 group-hover:scale-95 group-hover:bg-white/10 group-hover:text-white"}
                                                `}>
                                                    {isActive ? <Check className="w-6 h-6 stroke-[3px]" /> : <Icon className="w-5 h-5" />}
                                                </div>

                                                <div className="relative z-10 flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-base font-black uppercase tracking-wider truncate ${isActive ? `text-${channel.themeColor}-500` : "text-white"}`}>
                                                                {channel.label}
                                                            </span>
                                                            {isActive && (
                                                                <span className={`px-1.5 py-0.5 rounded bg-${channel.themeColor}-500/20 text-${channel.themeColor}-500 text-[9px] font-black uppercase border border-${channel.themeColor}-500/20`}>
                                                                    {activeSourceCount}/{channel.sources.length}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p className="text-xs text-slate-400 font-medium leading-relaxed line-clamp-2 pr-8">
                                                        {activeSourceCount > 0
                                                            ? `${activeSourceCount} sources active • Click to customize`
                                                            : "Click to configure sources"}
                                                    </p>
                                                </div>

                                                {/* Channel Toggle Button */}
                                                <button
                                                    onClick={(e) => toggleChannelPower(channel.id, e)}
                                                    className={`
                                                        absolute top-5 right-5 z-20 p-2 rounded-lg transition-all duration-300
                                                        ${isActive
                                                            ? `text-${channel.themeColor}-500 hover:bg-${channel.themeColor}-500/10`
                                                            : "text-slate-600 hover:text-white hover:bg-white/10"}
                                                    `}
                                                    title={isActive ? "Disable Channel" : "Enable Channel"}
                                                >
                                                    <Power className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : ""}`} />
                                                </button>

                                                {/* Glow Effect for active cards */}
                                                {isActive && (
                                                    <div className={`absolute inset-0 bg-gradient-to-r from-${channel.themeColor}-500/10 to-transparent pointer-events-none`} />
                                                )}
                                            </div>
                                        </motion.div>
                                    )
                                })}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-8 border-t border-white/10 relative z-10">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Search Coverage</span>
                                    <span className="text-xl font-display font-black text-emerald-500">
                                        {activeCount}/{Object.keys(CHANNEL_CONFIGS).length} Channels
                                    </span>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        onClick={onReset}
                                        className="flex items-center gap-2 px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-amber-500 text-xs font-black uppercase tracking-widest transition-all border border-transparent hover:border-amber-500/30"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        Reset Defaults
                                    </button>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="px-10 py-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-black font-black uppercase tracking-widest rounded-xl shadow-xl shadow-amber-500/20 transition-all flex items-center gap-2 transform active:scale-95"
                                    >
                                        Apply Filters
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <SourceConfigModal
                isOpen={!!activeChannelId}
                onClose={() => setActiveChannelId(null)}
                activeChannelId={activeChannelId}
                selectedSources={selectedSources}
                onUpdateSelectedSources={onSourcesChange}
            />
        </>
    )
}
