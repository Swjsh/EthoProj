"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, ArrowRight, X, Check, Scale, Users, Leaf, Gavel } from "lucide-react"
import { ETHICAL_FRAMEWORKS, EthicalFramework } from "@/lib/ethics"
import { CHANNEL_CONFIGS } from "@/lib/search-data"
import { SplineScene } from "@/components/ui/splite"

const ROBOT_SCENE_URL = "/robot_v2.splinecode"

interface EnhancedOnboardingTourProps {
    isOpen: boolean
    onClose: () => void
}

const FRAMEWORK_ICONS = {
    balanced: Scale,
    labor: Users,
    environment: Leaf,
    governance: Gavel
}

export function EnhancedOnboardingTour({ isOpen, onClose }: EnhancedOnboardingTourProps) {
    const [currentStep, setCurrentStep] = useState(0)
    const [selectedFramework, setSelectedFramework] = useState<EthicalFramework>('balanced')
    const [enabledPhases, setEnabledPhases] = useState<string[]>(Object.values(CHANNEL_CONFIGS).map(p => p.id))

    const handleFinish = () => {
        localStorage.setItem('ethoscan_framework', selectedFramework)
        localStorage.setItem('ethoscan_phases', JSON.stringify(enabledPhases))
        localStorage.setItem('ethoscan_onboarded', 'true')
        onClose()
        window.location.href = '/explore'
    }

    const togglePhase = (id: string) => {
        setEnabledPhases(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        )
    }

    const selectAllPhases = () => setEnabledPhases(Object.values(CHANNEL_CONFIGS).map(p => p.id))
    const deselectAllPhases = () => setEnabledPhases([])

    if (!isOpen) return null

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative max-w-6xl w-full rounded-3xl border border-amber-500/20 shadow-[0_0_80px_rgba(245,158,11,0.2)] overflow-hidden flex bg-slate-950"
                >
                    {/* Left Side - Robot */}
                    <div className="hidden lg:flex w-80 relative items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 border-r border-amber-500/10">
                        <div className="w-full h-full min-h-[600px]">
                            <SplineScene
                                scene={ROBOT_SCENE_URL}
                                className="w-full h-full"
                            />
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="flex-1 p-8 bg-slate-950/95">
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-500 hover:text-white transition-colors z-10"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="relative z-10">
                            {/* Step 0: Welcome */}
                            {currentStep === 0 && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                >
                                    <div className="text-center mb-8">
                                        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-500/20 flex items-center justify-center animate-pulse">
                                            <Sparkles className="w-10 h-10 text-amber-500" />
                                        </div>
                                        <h2 className="text-4xl font-display font-black text-white mb-4">
                                            Welcome to EthoScan
                                        </h2>
                                        <p className="text-lg text-slate-400 leading-relaxed max-w-lg mx-auto">
                                            Your AI-powered companion for investigating corporate ethics. Let's personalize your experience in just a few steps.
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 1: Framework Selection */}
                            {currentStep === 1 && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                >
                                    <div className="mb-6">
                                        <h3 className="text-2xl font-display font-black text-white mb-2">
                                            Choose Your Ethical Lens
                                        </h3>
                                        <p className="text-sm text-slate-400">
                                            Select the framework that matters most to you.
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        {(Object.keys(ETHICAL_FRAMEWORKS) as EthicalFramework[]).map((key) => {
                                            const config = ETHICAL_FRAMEWORKS[key]
                                            const Icon = FRAMEWORK_ICONS[key]
                                            const isSelected = selectedFramework === key

                                            return (
                                                <button
                                                    key={key}
                                                    onClick={() => setSelectedFramework(key)}
                                                    className={`w-full flex items-start gap-4 p-4 rounded-xl transition-all border text-left ${isSelected
                                                        ? "bg-amber-500/10 border-amber-500/30 ring-2 ring-amber-500/20"
                                                        : "bg-slate-900/50 border-slate-800 hover:border-amber-500/30"
                                                        }`}
                                                >
                                                    <div className={`mt-1 ${isSelected ? "text-amber-500" : "text-slate-500"}`}>
                                                        <Icon className="w-6 h-6" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className={`text-base font-bold mb-1 ${isSelected ? "text-amber-200" : "text-slate-300"}`}>
                                                            {config.label}
                                                        </div>
                                                        <div className="text-xs text-slate-500 leading-relaxed">
                                                            {config.description}
                                                        </div>
                                                    </div>
                                                    {isSelected && <Check className="w-5 h-5 text-emerald-500 ml-auto self-center" />}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 2: Search Scope */}
                            {currentStep === 2 && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                >
                                    <div className="mb-6">
                                        <h3 className="text-2xl font-display font-black text-white mb-2">
                                            Configure Intelligence Sources
                                        </h3>
                                        <p className="text-sm text-slate-400">
                                            Choose which data sources to include in your investigations.
                                        </p>
                                    </div>

                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-xs text-amber-500 font-bold">
                                            {enabledPhases.length}/{Object.values(CHANNEL_CONFIGS).length} Active
                                        </span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={selectAllPhases}
                                                className="px-3 py-1 text-xs font-bold bg-amber-500/10 text-amber-500 rounded-lg hover:bg-amber-500/20 transition-colors border border-amber-500/20"
                                            >
                                                Select All
                                            </button>
                                            <button
                                                onClick={deselectAllPhases}
                                                className="px-3 py-1 text-xs font-bold bg-slate-900/50 text-slate-400 rounded-lg hover:bg-slate-800 transition-colors border border-slate-800"
                                            >
                                                None
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                                        {Object.values(CHANNEL_CONFIGS).map((phase) => {
                                            const isEnabled = enabledPhases.includes(phase.id)

                                            return (
                                                <label
                                                    key={phase.id}
                                                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${isEnabled
                                                        ? "bg-amber-500/10 border-amber-500/30"
                                                        : "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                                                        }`}
                                                >
                                                    <div className="relative flex items-center mt-1">
                                                        <input
                                                            type="checkbox"
                                                            checked={isEnabled}
                                                            onChange={() => togglePhase(phase.id)}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${isEnabled ? "bg-amber-500 border-amber-500" : "border-slate-700"
                                                            }`}>
                                                            {isEnabled && <Check className="w-3.5 h-3.5 text-black" />}
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className={`text-sm font-bold mb-0.5 ${isEnabled ? "text-amber-200" : "text-slate-300"}`}>
                                                            {phase.label}
                                                        </div>
                                                        <p className="text-[10px] text-slate-500 leading-tight">
                                                            {/* phase.description is optional in type Source, but checking ChannelConfig type */}
                                                            {/* ChannelConfig has categories and sources, but no direct description in my recent search-data definition? Wait, check search-data */}
                                                            Configured Search Sources
                                                        </p>
                                                    </div>
                                                </label>
                                            )
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 3: Ready */}
                            {currentStep === 3 && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                >
                                    <div className="text-center mb-8">
                                        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-green-500/20 flex items-center justify-center">
                                            <Check className="w-10 h-10 text-green-500" />
                                        </div>
                                        <h2 className="text-3xl font-display font-black text-white mb-4">
                                            You're All Set!
                                        </h2>
                                        <p className="text-lg text-slate-400 leading-relaxed max-w-lg mx-auto mb-6">
                                            Your preferences have been configured. Ready to start investigating corporate ethics?
                                        </p>

                                        <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800 text-left">
                                            <div className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-3">Your Configuration</div>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-400">Ethical Framework:</span>
                                                    <span className="text-amber-400 font-bold">{ETHICAL_FRAMEWORKS[selectedFramework].label}</span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-slate-400">Active Sources:</span>
                                                    <span className="text-emerald-400 font-bold">{enabledPhases.length}/{Object.values(CHANNEL_CONFIGS).length}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Navigation */}
                            <div className="flex flex-col gap-4 mt-8">
                                <button
                                    onClick={() => {
                                        if (currentStep < 3) {
                                            setCurrentStep(currentStep + 1)
                                        } else {
                                            handleFinish()
                                        }
                                    }}
                                    className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold rounded-2xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                                >
                                    {currentStep === 3 ? "Start Investigating" : "Continue"}
                                    <ArrowRight className="w-5 h-5" />
                                </button>

                                {currentStep > 0 && (
                                    <button
                                        onClick={() => setCurrentStep(currentStep - 1)}
                                        className="text-sm text-slate-500 hover:text-white transition-colors"
                                    >
                                        ← Back
                                    </button>
                                )}

                                {/* Progress indicators */}
                                <div className="flex justify-center gap-2">
                                    {[0, 1, 2, 3].map((step) => (
                                        <div
                                            key={step}
                                            className={`h-1.5 rounded-full transition-all duration-300 ${step === currentStep ? "w-8 bg-amber-500" : "w-1.5 bg-slate-800"
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
