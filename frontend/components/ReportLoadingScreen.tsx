"use client"

import { SplineScene } from "@/components/ui/splite"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"

const TILES_SCENE_URL = "/genkub_robot.splinecode"

interface ReportLoadingScreenProps {
    message?: string
    sources?: string[]
}

export function ReportLoadingScreen({
    message = "Generating your ethics report...",
    sources = ["News Sources", "Legal Records", "Environmental Data", "Labor Reports", "Financial Filings"]
}: ReportLoadingScreenProps) {
    // Restart animation every 10 seconds for long-running searches
    const [animationKey, setAnimationKey] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setAnimationKey(k => k + 1)
        }, 10000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl">
            <div className="relative w-full max-w-6xl px-8">
                {/* 3D Tiles Scene - Enlarged for better visibility */}
                <div className="relative h-[550px] mb-8">
                    <SplineScene
                        key={animationKey}
                        scene={TILES_SCENE_URL}
                        className="w-full h-full"
                    />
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

                    {/* Pulsing Dots */}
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
                </motion.div>
            </div>
        </div>
    )
}
