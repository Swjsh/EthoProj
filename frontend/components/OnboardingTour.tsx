"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Info, ArrowRight, X } from "lucide-react"

const STEPS = [
    {
        title: "Welcome to EthoScan",
        description: "Your terminal for real-time corporate ethics intelligence. We illuminate the hidden impact of the brands you interact with.",
        icon: <Sparkles className="w-6 h-6 text-amber-500" />,
    },
    {
        title: "Search & Deep-Dive",
        description: "Enter any company name. Our neural vision scans web news, Reddit discussions, and government records instantly.",
        icon: <Info className="w-6 h-6 text-amber-500" />,
    },
    {
        title: "Intelligence Pillars",
        description: "We analyze 5 core areas: Labor, Consumer, Communities, Environment, and Lobbying. Every score is backed by verified evidence.",
        icon: <ArrowRight className="w-6 h-6 text-amber-500" />,
    },
    {
        title: "Advanced Search",
        description: "Use the toggle to select specific investigation channels like 'Regulatory Filings' or 'Internal Health' for a tailored report.",
        icon: <SettingsIcon />,
    }
]

function SettingsIcon() {
    return (
        <div className="p-1 rounded bg-amber-500/20">
            <Sparkles className="w-4 h-4 text-amber-500" />
        </div>
    )
}

export function OnboardingTour() {
    const [currentStep, setCurrentStep] = useState(0)
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const hasOnboarded = localStorage.getItem("ethoscan_onboarded")
        if (!hasOnboarded) {
            const timer = setTimeout(() => setIsVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleFinish = () => {
        localStorage.setItem("ethoscan_onboarded", "true")
        setIsVisible(false)
    }

    if (!isVisible) return null

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative max-w-md w-full glass-card rounded-[2.5rem] p-8 border border-white/10 shadow-[0_0_50px_rgba(245,158,11,0.15)] overflow-hidden"
                >
                    {/* Background Highlight */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[80px] -translate-y-1/2 translate-x-1/2" />

                    <button
                        onClick={handleFinish}
                        className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    <div className="relative z-10">
                        <div className="mb-6 flex items-center justify-center">
                            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center animate-pulse">
                                {STEPS[currentStep].icon}
                            </div>
                        </div>

                        <h3 className="text-2xl font-display font-black text-white text-center mb-3">
                            {STEPS[currentStep].title}
                        </h3>

                        <p className="text-slate-400 text-center leading-relaxed mb-8">
                            {STEPS[currentStep].description}
                        </p>

                        <div className="flex flex-col gap-4">
                            <button
                                onClick={() => {
                                    if (currentStep < STEPS.length - 1) {
                                        setCurrentStep(currentStep + 1)
                                    } else {
                                        handleFinish()
                                    }
                                }}
                                className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                            >
                                {currentStep === STEPS.length - 1 ? "Start Investigating" : "Next Step"}
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <div className="flex justify-center gap-1.5">
                                {STEPS.map((_, i) => (
                                    <div
                                        key={i}
                                        className={`h-1 rounded-full transition-all duration-300 ${i === currentStep ? "w-6 bg-amber-500" : "w-1.5 bg-white/10"}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
