"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, ArrowRight, X, Check, Scale, Users, Leaf, Gavel, Info, ChevronDown, List, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import { ETHICAL_FRAMEWORKS, EthicalFramework } from "@/lib/ethics"
import { CHANNEL_CONFIGS } from "@/lib/search-data"
import { SplineScene, SplineApp, SplineSceneHandle } from "@/components/ui/splite"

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
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(0)
    const [selectedFramework, setSelectedFramework] = useState<EthicalFramework>('balanced')
    const [enabledPhases, setEnabledPhases] = useState<string[]>(Object.values(CHANNEL_CONFIGS).map(p => p.id))
    const [expandedPhase, setExpandedPhase] = useState<string | null>(null)
    const [hoveredFramework, setHoveredFramework] = useState<EthicalFramework | null>(null)
    const [isSplineReady, setIsSplineReady] = useState(false)
    const [enabledSources, setEnabledSources] = useState<Set<string>>(new Set(
        Object.values(CHANNEL_CONFIGS).flatMap(p => p.sources.map(s => s.id))
    ))

    // Spline integration with proper typing
    const splineRef = useRef<SplineApp | null>(null)
    const splineSceneRef = useRef<SplineSceneHandle | null>(null)
    const splineContainerRef = useRef<HTMLDivElement | null>(null)

    const handleSplineLoad = (spline: SplineApp) => {
        splineRef.current = spline
        setIsSplineReady(true)
    }

    // Reset to Step 0 whenever the tour is opened and handle body overflow
    useEffect(() => {
        if (isOpen) {
            setCurrentStep(0) // eslint-disable-line react-hooks/set-state-in-effect
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }

        return () => {
            document.body.style.overflow = ''
        }
    }, [isOpen])

    // Global mouse tracking - dispatch synthetic mouse events to Spline canvas
    useEffect(() => {
        if (!isSplineReady || !splineRef.current) return

        const handleMouseMove = (e: MouseEvent) => {
            if (!splineRef.current) return

            // Get the canvas element from the Spline scene
            const canvas = splineSceneRef.current?.canvas

            if (canvas) {
                // Dispatch the actual mouse event directly to the canvas
                // This allows Spline's internal tracking to work properly
                const syntheticEvent = new MouseEvent('mousemove', {
                    bubbles: true,
                    cancelable: true,
                    clientX: e.clientX,
                    clientY: e.clientY,
                    screenX: e.screenX,
                    screenY: e.screenY,
                    view: window
                })
                canvas.dispatchEvent(syntheticEvent)
            }

            // Also set variables using window-relative coordinates (like landing page)
            const x = (e.clientX / window.innerWidth) * 200 - 100
            const y = (e.clientY / window.innerHeight) * 200 - 100

            try {
                splineRef.current.setVariable?.('MouseX', x)
                splineRef.current.setVariable?.('MouseY', y)
                splineRef.current.setVariable?.('mouseX', x)
                splineRef.current.setVariable?.('mouseY', y)
            } catch {
                // Ignore variable setting errors
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [isSplineReady])

    const handleHover = (isHovering: boolean) => {
        if (!splineRef.current) return
        try {
            if (isHovering) {
                splineRef.current.emitEvent?.('mouseHover', 'Robot')
            }
            splineRef.current.setVariable?.('LookAtButton', isHovering ? 100 : 0)
            splineRef.current.setVariable?.('Focus', isHovering)
            splineRef.current.setVariable?.('Hover', isHovering)
        } catch (e) {
            console.warn('Spline event error:', e)
        }
    }

    const handleFinish = () => {
        localStorage.setItem('ethoscan_framework', selectedFramework)
        localStorage.setItem('ethoscan_phases', JSON.stringify(enabledPhases))
        localStorage.setItem('ethoscan_onboarded', 'true')
        localStorage.setItem('ethoscan_tour_seen', 'true')
        onClose()
        router.push('/explore')
    }

    const togglePhase = (id: string) => {
        setEnabledPhases(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        )
    }

    const toggleSource = (sourceId: string) => {
        setEnabledSources(prev => {
            const newSet = new Set(prev)
            if (newSet.has(sourceId)) {
                newSet.delete(sourceId)
            } else {
                newSet.add(sourceId)
            }
            return newSet
        })
    }

    const selectAllSourcesForPhase = (phaseId: string) => {
        const phase = Object.values(CHANNEL_CONFIGS).find(p => p.id === phaseId)
        if (!phase) return
        setEnabledSources(prev => {
            const newSet = new Set(prev)
            phase.sources.forEach(source => newSet.add(source.id))
            return newSet
        })
    }

    const deselectAllSourcesForPhase = (phaseId: string) => {
        const phase = Object.values(CHANNEL_CONFIGS).find(p => p.id === phaseId)
        if (!phase) return
        setEnabledSources(prev => {
            const newSet = new Set(prev)
            phase.sources.forEach(source => newSet.delete(source.id))
            return newSet
        })
    }

    const selectAllPhases = () => {
        setEnabledPhases(Object.values(CHANNEL_CONFIGS).map(p => p.id))
        setEnabledSources(new Set(Object.values(CHANNEL_CONFIGS).flatMap(p => p.sources.map(s => s.id))))
    }
    const deselectAllPhases = () => {
        setEnabledPhases([])
        setEnabledSources(new Set())
    }

    if (!isOpen) return null

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl pointer-events-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative max-w-6xl w-full rounded-[2rem] border border-amber-500/20 shadow-[0_0_100px_rgba(245,158,11,0.15)] overflow-hidden flex bg-slate-950 h-[80vh] max-h-[800px]"
                >
                    {/* Left Side - Robot */}
                    <div
                        ref={splineContainerRef}
                        className="hidden lg:flex w-[48%] relative bg-gradient-to-br from-slate-900 via-slate-925 to-slate-950 border-r border-white/5 overflow-hidden items-end justify-center pb-4"
                    >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.05),transparent_70%)]" />
                        <div className="w-[90%] h-[95%] flex items-end justify-center">
                            <SplineScene
                                ref={splineSceneRef}
                                scene={ROBOT_SCENE_URL}
                                className="w-full h-full"
                                onLoad={handleSplineLoad}
                            />
                        </div>
                    </div>

                    {/* Right Side - Content */}
                    <div className="flex-1 relative bg-slate-950/95 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
                        {/* Logo Header - Hidden on Step 0 */}
                        {currentStep !== 0 && (
                            <div className="px-10 py-3 border-b border-white/5 flex items-center justify-between">
                                <div className="text-2xl font-display font-black tracking-tighter flex items-center gap-1.5">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600">Etho</span>
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600">Scan</span>
                                </div>

                                {/* Header Controls */}
                                <div className="flex items-center gap-3 z-50">
                                    {currentStep > 0 && (
                                        <button
                                            onClick={() => setCurrentStep(currentStep - 1)}
                                            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all border border-white/5 hover:border-white/20"
                                            title="Go Back"
                                        >
                                            <ArrowRight className="w-5 h-5 rotate-180" />
                                        </button>
                                    )}

                                    {/* Close Button */}
                                    <button
                                        onClick={() => {
                                            onClose()
                                            router.push('/')
                                        }}
                                        className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white hover:scale-110 transition-all border border-white/5 hover:border-white/20"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Close Button for Step 0 - positioned absolutely */}
                        {currentStep === 0 && (
                            <button
                                onClick={() => {
                                    onClose()
                                    router.push('/')
                                }}
                                className="absolute top-6 right-6 p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white hover:scale-110 transition-all z-50 border border-white/5 hover:border-white/20"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}

                        <div className="flex-1 px-8 py-4 flex flex-col min-h-0">
                            <div className={`mx-auto flex flex-col w-full min-h-0 ${currentStep === 2 ? "max-w-3xl justify-start" : currentStep === 1 ? "max-w-xl justify-start" : "max-w-xl justify-center"}`}>
                                {/* Step Indicator Removed */}

                                {/* Step 0: Welcome */}
                                {currentStep === 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex flex-col gap-6 lg:gap-8 justify-center h-full py-4"
                                    >
                                        {/* Logo - Extra Large on Step 0 */}
                                        <div className="flex flex-col items-center justify-center mb-4">
                                            <div className="text-6xl font-display font-black tracking-widest flex items-center gap-3 mb-4">
                                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600">Etho</span>
                                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600">Scan</span>
                                            </div>
                                            <p className="text-lg text-slate-400 leading-relaxed text-center max-w-lg mx-auto font-medium">
                                                Configure your personal ethics engine in three steps.
                                            </p>
                                        </div>

                                        {/* Steps Overview - More Prominent Tiles */}
                                        <div className="w-full flex flex-col gap-5 max-w-xl mx-auto">
                                            {[
                                                { step: 1, icon: Scale, text: "Set Your Ethical Lens", sub: "Define how we weight different scoring pillars" },
                                                { step: 2, icon: List, text: "Select Intelligence Sources", sub: "Choose the specific data pools we query" },
                                                { step: 3, icon: Sparkles, text: "Launch Terminal", sub: "Get real-time insights into corporate impact" }
                                            ].map((item, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-6 px-6 py-5 rounded-2xl bg-gradient-to-r from-white/10 via-white/5 to-transparent border border-white/10 hover:border-amber-500/30 hover:bg-white/10 text-left w-full transition-all group"
                                                >
                                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/20 to-purple-500/20 border border-orange-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 group-hover:scale-110 transition-transform">
                                                        <item.icon className="w-7 h-7" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-lg font-bold text-white leading-snug mb-1">{item.text}</div>
                                                        <div className="text-sm text-slate-400 leading-tight">{item.sub}</div>
                                                    </div>
                                                </div>
                                            ))}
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
                                        <div className="mb-4 text-center max-w-lg mx-auto pt-8">
                                            <h3 className="text-4xl lg:text-5xl font-display font-black mb-2 tracking-tight">
                                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-500 leading-tight">
                                                    Choose Your Lens
                                                </span>
                                            </h3>
                                            <p className="text-base text-slate-400 leading-relaxed font-medium">
                                                Select a <strong className="text-amber-400 font-bold">preset configuration</strong> to weight the ethical pillars. This shapes every score you see.
                                            </p>
                                        </div>

                                        <div className="grid gap-2.5 max-w-2xl mx-auto">
                                            {(Object.keys(ETHICAL_FRAMEWORKS) as EthicalFramework[]).map((key) => {
                                                const config = ETHICAL_FRAMEWORKS[key]
                                                const Icon = FRAMEWORK_ICONS[key]
                                                const isSelected = selectedFramework === key

                                                return (
                                                    <button
                                                        key={key}
                                                        onClick={() => setSelectedFramework(key)}
                                                        onMouseEnter={() => {
                                                            handleHover(true)
                                                            setHoveredFramework(key)
                                                        }}
                                                        onMouseLeave={() => {
                                                            handleHover(false)
                                                            setHoveredFramework(null)
                                                        }}
                                                        className={`relative w-full flex items-center gap-4 p-4 rounded-2xl transition-all border text-left group overflow-hidden ${isSelected
                                                            ? "bg-gradient-to-r from-amber-500/20 via-purple-500/10 to-transparent border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.2)]"
                                                            : "bg-slate-900/30 border-white/10 hover:border-purple-500/30 hover:bg-slate-900/50"
                                                            }`}
                                                    >
                                                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-purple-500/0 to-transparent opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none" />
                                                        <div className={`flex-shrink-0 p-3 rounded-xl transition-all relative z-10 ${isSelected
                                                            ? "bg-gradient-to-br from-orange-500 to-amber-600 text-black scale-105 shadow-md"
                                                            : "bg-slate-800 text-slate-400 group-hover:text-purple-400"}`}>
                                                            <Icon className="w-6 h-6" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 relative z-10">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className={`text-lg font-bold transition-colors ${isSelected ? "bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent" : "text-slate-100 group-hover:text-white"}`}>
                                                                        {config.label}
                                                                    </div>
                                                                    <div className={`text-[10px] font-mono font-black px-1.5 py-0.5 rounded-md border ${isSelected
                                                                        ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                                                        : "bg-white/5 border-white/10 text-slate-500"
                                                                        }`}>
                                                                        {key === 'balanced' ? '1x ALL' :
                                                                            key === 'labor' ? '2.5x LABOR' :
                                                                                key === 'environment' ? '2.5x ECO' : '2.5x GOV'}
                                                                    </div>
                                                                </div>
                                                                {isSelected && <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />}
                                                            </div>
                                                            <div className="text-sm text-slate-400 leading-snug mt-0.5 font-medium italic">
                                                                {config.description}
                                                            </div>
                                                        </div>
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
                                        className="flex-1 min-h-0 flex flex-col"
                                    >
                                        <div className="mb-2 text-center max-w-lg mx-auto pt-0 flex-shrink-0">
                                            <h3 className="text-4xl lg:text-5xl font-display font-black mb-1 tracking-tight">
                                                <div className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 mt-1 pb-1">Intelligence Sources</div>
                                            </h3>
                                            <p className="text-sm text-slate-400 leading-relaxed font-medium">
                                                Customize which databases and news sources we query during investigations.
                                            </p>
                                        </div>

                                        <div className="flex justify-between items-center mb-4 bg-slate-900/50 p-2 rounded-2xl border border-white/10 backdrop-blur-md flex-shrink-0">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                                                <span className="text-sm font-black text-slate-100 uppercase tracking-widest">
                                                    <span className="text-amber-500">{enabledPhases.length}</span> Ready Sources
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={selectAllPhases}
                                                    className="px-3 py-1.5 text-[10px] font-black bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg transition-all border border-white/5"
                                                >
                                                    Select All
                                                </button>
                                                <button
                                                    onClick={deselectAllPhases}
                                                    className="px-3 py-1.5 text-[10px] font-black bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-lg transition-all border border-white/5"
                                                >
                                                    Clear Selection
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar">
                                            <div className="flex gap-2 items-start px-1 pr-1">
                                                {[0, 1].map((colIndex) => (
                                                    <div key={colIndex} className="flex-1 flex flex-col gap-3 min-w-0">
                                                        {Object.values(CHANNEL_CONFIGS)
                                                            .filter((_, index) => index % 2 === colIndex)
                                                            .map((phase) => {
                                                                const isEnabled = enabledPhases.includes(phase.id)
                                                                const isExpanded = expandedPhase === phase.id

                                                                return (
                                                                    <div
                                                                        key={phase.id}
                                                                        className={`w-full rounded-[1.25rem] border transition-all duration-300 overflow-hidden ${isEnabled
                                                                            ? "bg-gradient-to-br from-orange-500/15 via-purple-500/10 to-transparent border-orange-500/40 shadow-[0_0_20px_rgba(245,158,11,0.12)]"
                                                                            : "bg-white/5 border-white/10 hover:border-purple-500/20 hover:bg-white/8"
                                                                            }`}
                                                                    >
                                                                        <div className="flex items-center gap-4 p-4.5">
                                                                            {/* Enhanced Toggle Switch */}
                                                                            <button
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation()
                                                                                    if (isEnabled) {
                                                                                        togglePhase(phase.id)
                                                                                        deselectAllSourcesForPhase(phase.id)
                                                                                    } else {
                                                                                        togglePhase(phase.id)
                                                                                        selectAllSourcesForPhase(phase.id)
                                                                                    }
                                                                                }}
                                                                                className={`relative w-12 h-7 rounded-full transition-all duration-300 ease-in-out flex-shrink-0 ${isEnabled
                                                                                    ? "bg-gradient-to-r from-orange-500 to-purple-600 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                                                                                    : "bg-slate-700 hover:bg-slate-600 border border-white/5"
                                                                                    }`}
                                                                            >
                                                                                <span
                                                                                    className={`block w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 mt-1 ml-1 ${isEnabled ? "translate-x-5" : "translate-x-0"
                                                                                        }`}
                                                                                >
                                                                                    {isEnabled && (
                                                                                        <div className="w-full h-full flex items-center justify-center">
                                                                                            <Check className="w-2.5 h-2.5 text-orange-600" />
                                                                                        </div>
                                                                                    )}
                                                                                </span>
                                                                            </button>

                                                                            <div className="flex-1 cursor-pointer" onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}>
                                                                                <div className={`text-base font-black tracking-tight ${isEnabled ? "bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent" : "text-slate-100"}`}>
                                                                                    {phase.label}
                                                                                </div>
                                                                            </div>

                                                                            <button
                                                                                onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                                                                                className={`p-2.5 rounded-xl transition-all ${isExpanded ? "bg-white/10 text-white scale-110 shadow-lg" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"}`}
                                                                            >
                                                                                <ChevronDown className={`w-4 h-4 transition-transform duration-500 ${isExpanded ? "rotate-180" : ""}`} />
                                                                            </button>
                                                                        </div>

                                                                        <AnimatePresence>
                                                                            {isExpanded && (
                                                                                <motion.div
                                                                                    initial={{ height: 0, opacity: 0 }}
                                                                                    animate={{ height: "auto", opacity: 1 }}
                                                                                    exit={{ height: 0, opacity: 0 }}
                                                                                    className="border-t border-white/5 bg-black/20"
                                                                                >
                                                                                    <div className="p-4 grid grid-cols-1 gap-2 bg-white/5 backdrop-blur-sm">
                                                                                        {phase.sources.slice(0, 8).map(source => {
                                                                                            const isSourceEnabled = enabledSources.has(source.id)
                                                                                            return (
                                                                                                <button
                                                                                                    key={source.id}
                                                                                                    onClick={() => toggleSource(source.id)}
                                                                                                    className={`flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl transition-all border cursor-pointer group/source w-full ${isSourceEnabled
                                                                                                        ? "bg-amber-500/20 border-amber-500/40 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.08)]"
                                                                                                        : "bg-slate-900/50 border-white/10 text-slate-400 hover:bg-white/10 hover:border-white/20"
                                                                                                        }`}
                                                                                                >
                                                                                                    <div className="flex items-center gap-2">
                                                                                                        <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${isSourceEnabled ? "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.8)]" : "bg-slate-600 group-hover/source:bg-slate-400"
                                                                                                            }`} />
                                                                                                        <span className="font-medium text-left">{source.label}</span>
                                                                                                    </div>
                                                                                                    {isSourceEnabled && <Check className="w-3.5 h-3.5 text-amber-500" />}
                                                                                                </button>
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
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Step 3: Ready */}
                                {currentStep === 3 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex flex-col justify-center gap-4"
                                    >
                                        <div className="text-center">
                                            <div className="w-32 h-32 mx-auto mb-8 relative">
                                                <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-2xl animate-pulse" />
                                                <div className="relative w-full h-full bg-gradient-to-br from-slate-900 to-black border-2 border-emerald-500/40 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                                                    <Check className="w-14 h-14 text-emerald-400" />
                                                </div>
                                            </div>

                                            <h2 className="text-4xl lg:text-5xl font-display font-black mb-3 tracking-tight">
                                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500 leading-tight">
                                                    System Ready
                                                </span>
                                            </h2>
                                            <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto leading-relaxed">
                                                Your ethical parameters have been locked in. You&apos;re ready to start your first investigation.
                                            </p>

                                            <div className="bg-slate-900/80 rounded-3xl p-8 border border-white/10 text-left max-w-md mx-auto backdrop-blur-md shadow-2xl relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                    <ShieldCheck className="w-12 h-12 text-emerald-500" />
                                                </div>
                                                <div className="text-sm font-black text-slate-300 uppercase tracking-[0.2em] mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
                                                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                                    Verification Certificate
                                                </div>
                                                <div className="space-y-5">
                                                    <div className="flex items-center justify-between group">
                                                        <span className="text-slate-400 font-medium">Active Framework</span>
                                                        <span className="text-amber-400 font-black bg-amber-500/10 px-4 py-1.5 rounded-xl border border-amber-500/30 group-hover:bg-amber-500/20 transition-all text-sm shadow-inner">
                                                            {ETHICAL_FRAMEWORKS[selectedFramework].label}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between group">
                                                        <span className="text-slate-400 font-medium">Intelligence Scope</span>
                                                        <span className="text-emerald-400 font-black bg-emerald-500/10 px-4 py-1.5 rounded-xl border border-emerald-500/30 group-hover:bg-emerald-500/20 transition-all text-sm shadow-inner">
                                                            {enabledPhases.length} Active Channels
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </div>

                        {/* Footer Navigation */}
                        <div className="px-10 py-8 border-t border-white/5 flex items-center justify-between flex-shrink-0 bg-slate-950/95 relative z-50">
                            <div className="flex gap-2 items-center">
                                {[0, 1, 2, 3].map((step) => (
                                    <div
                                        key={step}
                                        className={`h-1.5 rounded-full transition-all duration-500 ${step === currentStep ? "w-8 bg-amber-500" : "w-1.5 bg-slate-800"
                                            }`}
                                    />
                                ))}

                                {currentStep !== 3 && (
                                    <span className="ml-4 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-600/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider animate-in fade-in slide-in-from-left-2 duration-500">
                                        Getting Started
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                {currentStep > 0 && (
                                    <button
                                        onClick={() => setCurrentStep(currentStep - 1)}
                                        className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-white transition-colors"
                                    >
                                        Back
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (currentStep < 3) {
                                            setCurrentStep(currentStep + 1)
                                        } else {
                                            handleFinish()
                                        }
                                    }}
                                    className={`group relative px-10 py-4 font-black transition-all flex items-center gap-3 overflow-hidden rounded-xl shadow-2xl hover:scale-[1.02] active:scale-[0.98] ${currentStep === 3
                                        ? "bg-gradient-to-r from-orange-500 via-amber-500 to-indigo-600 text-white text-xl px-12 py-5"
                                        : "bg-amber-500 hover:bg-amber-400 text-black text-lg"
                                        }`}
                                >
                                    <span className="relative z-10">{currentStep === 3 ? "Initialize System" : "Continue"}</span>
                                    <ArrowRight className={`relative z-10 group-hover:translate-x-1.5 transition-transform ${currentStep === 3 ? "w-6 h-6" : "w-5 h-5"}`} />
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                    {currentStep === 3 && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
