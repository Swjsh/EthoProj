"use client"

import { SplineScene } from "@/components/ui/splite"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"

const TILES_SCENE_URL = "/genkub_robot.splinecode"

interface ReportLoadingScreenProps {
    message?: string
    sources?: string[]
    enforceMinimumTime?: number // Minimum time in milliseconds to show loading screen
}

export function ReportLoadingScreen({
    message = "Generating your ethics report...",
    sources = ["News Sources", "Legal Records", "Environmental Data", "Labor Reports", "Financial Filings"],
    enforceMinimumTime = 10000 // Default 10 seconds
}: ReportLoadingScreenProps) {
    // Restart animation every 10 seconds for long-running searches
    const [animationKey, setAnimationKey] = useState(0)
    const [isMinimumTimeMet, setIsMinimumTimeMet] = useState(false)

    useEffect(() => {
        const interval = setInterval(() => {
            setAnimationKey(k => k + 1)
        }, 10000)
        return () => clearInterval(interval)
    }, [])

    // Enforce minimum display time
    useEffect(() => {
        if (enforceMinimumTime > 0) {
            const timer = setTimeout(() => {
                setIsMinimumTimeMet(true)
            }, enforceMinimumTime)
            return () => clearTimeout(timer)
        } else {
            setIsMinimumTimeMet(true)
        }
    }, [enforceMinimumTime])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl">
            <div className="relative w-full max-w-6xl px-8">
                {/* 3D Tiles Scene with Text Overlay */}
                <div className="relative h-[550px] mb-8">
                    {/* Spline Scene */}
                    <SplineScene
                        key={animationKey}
                        scene={TILES_SCENE_URL}
                        className="w-full h-full"
                    />

                    {/* Text Overlay on Spline Scene */}
                    <div className="absolute inset-0 pointer-events-none">
                        {/* Phase 1 - Top Left */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="absolute top-[35%] left-[20%] bg-black/80 backdrop-blur-md border border-amber-500/40 rounded-2xl p-4 text-center min-w-[200px]"
                        >
                            <div className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
                                Phase 1
                            </div>
                            <div className="text-white text-sm font-semibold">
                                Web Intelligence Gathering
                            </div>
                        </motion.div>

                        {/* Phase 2 - Top Right */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                            className="absolute top-[35%] right-[20%] bg-black/80 backdrop-blur-md border border-blue-500/40 rounded-2xl p-4 text-center min-w-[200px]"
                        >
                            <div className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-1">
                                Phase 2
                            </div>
                            <div className="text-white text-sm font-semibold">
                                Source Verification
                            </div>
                        </motion.div>

                        {/* Framework - Center Left */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="absolute top-[50%] left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-purple-500/40 rounded-2xl p-3 text-center min-w-[220px]"
                        >
                            <div className="text-purple-400 text-xs font-bold uppercase tracking-widest mb-1">
                                Framework
                            </div>
                            <div className="text-white text-xs font-medium">
                                Multi-dimensional Ethics Analysis
                            </div>
                        </motion.div>

                        {/* Phase 3 - Bottom Left */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.9 }}
                            className="absolute top-[70%] left-[10%] bg-black/80 backdrop-blur-md border border-emerald-500/40 rounded-2xl p-4 text-center min-w-[200px]"
                        >
                            <div className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">
                                Phase 3
                            </div>
                            <div className="text-white text-sm font-semibold">
                                Data Analysis
                            </div>
                        </motion.div>

                        {/* Phase 4 - Bottom Right */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.1 }}
                            className="absolute top-[70%] right-[10%] bg-black/80 backdrop-blur-md border border-pink-500/40 rounded-2xl p-4 text-center min-w-[200px]"
                        >
                            <div className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-1">
                                Phase 4
                            </div>
                            <div className="text-white text-sm font-semibold">
                                Report Generation
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Loading Message */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <h2 className="text-2xl font-bold text-white mb-4">
                        {message}
                    </h2>

                    {/* Animated Source List */}
                    <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
                        {sources.map((source, index) => (
                            <motion.div
                                key={source}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium"
                            >
                                {source}
                            </motion.div>
                        ))}
                    </div>

                    {/* Progress Indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                        {[0, 1, 2].map((i) => (
                            <motion.div
                                key={i}
                                className="w-2 h-2 rounded-full bg-amber-500"
                                animate={{
                                    opacity: [0.3, 1, 0.3],
                                    scale: [0.8, 1.2, 0.8],
                                }}
                                transition={{
                                    duration: 1.5,
                                    repeat: Infinity,
                                    delay: i * 0.2,
                                }}
                            />
                        ))}
                    </div>

                    {/* Minimum Time Indicator */}
                    {!isMinimumTimeMet && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-4 text-xs text-slate-400 font-medium"
                        >
                            <span className="inline-block mr-2">⏱️</span>
                            Ensuring comprehensive analysis...
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </div>
    )
}
