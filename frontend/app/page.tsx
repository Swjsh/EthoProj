'use client'

import { useRef, useCallback, useState, useEffect, Suspense } from 'react'
import dynamic from 'next/dynamic'
import { Card } from "@/components/ui/card"
import Link from "next/link"

// Dynamic imports to prevent HMR issues
const AntiGravityParticle = dynamic(
    () => import('@/components/visuals/AntiGravityParticle').then(mod => mod.AntiGravityParticle),
    { ssr: false, loading: () => null }
)

const EnhancedOnboardingTour = dynamic(
    () => import('@/components/EnhancedOnboardingTour').then(mod => mod.EnhancedOnboardingTour),
    { ssr: false, loading: () => null }
)

const SplineScene = dynamic(
    () => import('@/components/ui/splite').then(mod => mod.SplineScene),
    { ssr: false, loading: () => null }
)

// Type for SplineApp (defined locally to avoid import issues)
interface SplineApp {
    emitEvent: (eventName: string, objectName: string) => void;
    setVariable: (variableName: string, value: unknown) => void;
    findObjectByName: (name: string) => unknown;
}

const ROBOT_SCENE_URL = "/robot_v2.splinecode"

// Separate component for the main content to isolate HMR scope
function MainContent() {
    const splineRef = useRef<SplineApp | null>(null)
    const [walkthroughOpen, setWalkthroughOpen] = useState(false)
    const [isSplineReady, setIsSplineReady] = useState(false)

    const handleSplineLoad = useCallback((spline: SplineApp) => {
        splineRef.current = spline
        setIsSplineReady(true)
    }, [])

    // Enhanced mouse tracking effect - tracks across entire landing page
    useEffect(() => {
        if (!isSplineReady || !splineRef.current) return

        let mouseX = 0
        let mouseY = 0
        let rafId: number | null = null
        let isTracking = true

        const handleMouseMove = (e: MouseEvent) => {
            if (!isTracking) return

            // Calculate normalized coordinates across entire viewport
            // This ensures robot tracks mouse anywhere on the landing page
            const normalizedX = (e.clientX / window.innerWidth) * 2 - 1  // -1 to 1
            const normalizedY = (e.clientY / window.innerHeight) * 2 - 1  // -1 to 1

            // Scale to Spline's expected range (-100 to 100)
            mouseX = normalizedX * 100
            mouseY = normalizedY * 100
        }

        const updateSplineVariables = () => {
            if (!splineRef.current || !isTracking) return

            // Update Spline variables synchronized with browser refresh rate
            try {
                // Try multiple variable names for maximum compatibility
                splineRef.current.setVariable?.('MouseX', mouseX)
                splineRef.current.setVariable?.('MouseY', mouseY)
                splineRef.current.setVariable?.('mouseX', mouseX)
                splineRef.current.setVariable?.('mouseY', mouseY)
                splineRef.current.setVariable?.('globalMouseX', mouseX)
                splineRef.current.setVariable?.('globalMouseY', mouseY)
                splineRef.current.setVariable?.('cursorX', mouseX)
                splineRef.current.setVariable?.('cursorY', mouseY)
                splineRef.current.setVariable?.('targetX', mouseX)
                splineRef.current.setVariable?.('targetY', mouseY)
                splineRef.current.setVariable?.('lookX', mouseX)
                splineRef.current.setVariable?.('lookY', mouseY)
            } catch {
                // Variables may not exist - that's OK
            }

            rafId = requestAnimationFrame(updateSplineVariables)
        }

        // Listen to mouse movements across entire document
        window.addEventListener('mousemove', handleMouseMove)
        rafId = requestAnimationFrame(updateSplineVariables)

        // Add subtle visual indicator that tracking is active (optional enhancement)
        const handleMouseEnter = () => { isTracking = true }
        const handleMouseLeave = () => { isTracking = false }

        window.addEventListener('mouseenter', handleMouseEnter)
        window.addEventListener('mouseleave', handleMouseLeave)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseenter', handleMouseEnter)
            window.removeEventListener('mouseleave', handleMouseLeave)
            if (rafId !== null) cancelAnimationFrame(rafId)
            isTracking = false
        }
    }, [isSplineReady])

    // Add visual indicator for tracking status (optional debug feature)
    const [showTrackingIndicator, setShowTrackingIndicator] = useState(false)

    useEffect(() => {
        // Toggle indicator with Ctrl+Shift+T for debugging
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault()
                setShowTrackingIndicator(prev => !prev)
            }
        }

        window.addEventListener('keydown', handleKeyPress)
        return () => window.removeEventListener('keydown', handleKeyPress)
    }, [])

    // Emit hover events to Spline scene
    const handleButtonHover = useCallback((isHovering: boolean) => {
        if (!splineRef.current) return
        try {
            if (isHovering) {
                splineRef.current.emitEvent?.('mouseHover', 'Robot')
            }
            splineRef.current.setVariable?.('LookAtButton', isHovering ? 100 : 0)
            splineRef.current.setVariable?.('Focus', isHovering)
            splineRef.current.setVariable?.('Hover', isHovering)
        } catch {
            // Variables may not exist in this scene
        }
    }, [])

    return (
        <main className="h-screen bg-black relative flex flex-col overflow-hidden">
            {/* AntiGravity Particle Background - Fixed to viewport */}
            <AntiGravityParticle className="fixed inset-0 z-0" />

            <Card className="min-h-screen w-full bg-transparent border-0 rounded-none relative z-10 pointer-events-none flex flex-col justify-between">

                {/* Top Header Content - Enable pointer events for text selection */}
                <div className="relative z-10 text-center pt-12 lg:pt-16 px-6 pointer-events-auto">


                    {/* Main Heading - CSS Recreated Logo for Perfect Transparency */}
                    <div className="flex justify-center items-center mb-8 animate-space-float relative z-20">
                        {/* Glow effect behind text */}
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-blue-500/20 blur-[60px] opacity-50 rounded-full pointer-events-none" />

                        <h1 className="relative text-6xl md:text-8xl lg:text-9xl font-display font-black tracking-tighter flex items-center gap-0.5 md:gap-2 select-none z-10">
                            {/* Etho Side - Warm */}
                            <span className="relative">
                                {/* Blur Layer */}
                                <span className="absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-400 blur-md opacity-50 select-none" aria-hidden="true">Etho</span>
                                {/* Main Text */}
                                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-b from-orange-200 via-amber-500 to-orange-600 drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]">
                                    Etho
                                </span>
                            </span>

                            {/* Scan Side - Cool */}
                            <span className="relative">
                                {/* Blur Layer */}
                                <span className="absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 blur-md opacity-50 select-none" aria-hidden="true">Scan</span>
                                {/* Main Text */}
                                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-b from-blue-200 via-indigo-500 to-purple-600 drop-shadow-[0_0_25px_rgba(79,70,229,0.6)]">
                                    Scan
                                </span>
                            </span>
                        </h1>

                        {/* Electric Bolt SVG Overlay - connects the two words */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[150%] pointer-events-none mix-blend-screen z-20 opacity-80 overflow-visible">
                            <svg viewBox="0 0 800 200" className="w-full h-full overflow-visible">
                                <path
                                    d="M100,100 L150,95 L200,105 L250,90 L300,110 L350,95 L400,105 L450,90 L500,110 L550,95 L600,105 L700,100"
                                    stroke="url(#bolt-gradient)"
                                    fill="none"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    className="animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                    style={{ filter: 'blur(1px)' }}
                                />
                                <defs>
                                    <linearGradient id="bolt-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="transparent" />
                                        <stop offset="20%" stopColor="#f59e0b" stopOpacity="0.8" />
                                        <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
                                        <stop offset="80%" stopColor="#8b5cf6" stopOpacity="0.8" />
                                        <stop offset="100%" stopColor="transparent" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                    </div>

                    {/* Description */}
                    <p className="mt-8 text-xl md:text-2xl text-neutral-200 leading-relaxed max-w-3xl mx-auto font-display tracking-wide drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                        Illuminating Ethics. <br className="hidden md:block" />
                        Discover the <span className="text-amber-400 font-bold">real-world impact</span> of the brands you support.
                    </p>
                </div>

                {/* Main Content: Left Button - Robot Center - Right Button */}
                <div className="relative z-10 flex-1 flex items-center justify-center gap-4 lg:gap-8 px-4 lg:px-8 pointer-events-auto min-h-0">

                    {/* Left Button - "Learn How It Works" */}
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24 animate-float" style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
                        <button
                            onClick={() => setWalkthroughOpen(true)}
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 text-white font-extrabold rounded-full transition-all duration-700 hover:scale-110 text-lg lg:text-2xl whitespace-nowrap border border-amber-500/20"
                            style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
                        >
                            {/* Nebula Background Layers - with overflow clipping */}
                            <div className="absolute inset-0 rounded-full overflow-hidden">
                                <div className="absolute -inset-20 bg-[radial-gradient(circle_at_50%_50%,#f59e0b_0%,transparent_60%)] opacity-25 animate-nebula" />
                                <div className="absolute -inset-20 bg-[radial-gradient(circle_at_20%_80%,#ea580c_0%,transparent_50%)] opacity-15 animate-nebula [animation-delay:-2s]" />
                                <div className="absolute -inset-20 bg-[radial-gradient(circle_at_80%_20%,#fbbf24_0%,transparent_50%)] opacity-15 animate-nebula [animation-delay:-5s]" />
                            </div>

                            {/* Outer Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_30px_rgba(245,158,11,0.3),0_0_60px_rgba(245,158,11,0.1)]" />

                            {/* Inner Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full border border-amber-400/30 group-hover:border-amber-400/60 transition-colors duration-500" />

                            <span className="relative z-10 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                                <span className="text-xl">↑</span> Learn How It Works
                            </span>

                            {/* Ethereal Shine */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/3 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
                        </button>
                    </div>

                    {/* Center - 3D Robot scene */}
                    {!walkthroughOpen && (
                        <div className="flex-1 relative h-[500px] lg:h-[600px] w-full max-w-4xl min-w-[300px] flex justify-center items-center pointer-events-auto">
                            {/* Ambient glow behind robot */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-64 h-64 lg:w-[400px] lg:h-[400px] rounded-full bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent blur-[80px]" />
                            </div>

                            {/* Spline Scene */}
                            <div className="relative w-full h-full flex items-center justify-center">
                                <SplineScene
                                    scene={ROBOT_SCENE_URL}
                                    className="w-full h-full"
                                    onLoad={handleSplineLoad}
                                />
                            </div>
                        </div>
                    )}

                    {/* Right Button - "Enter EthoScan" */}
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24 animate-float [animation-delay:-3s]" style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
                        <a
                            href="/explore"
                            onClick={(e) => {
                                e.preventDefault()
                                window.location.href = '/explore'
                            }}
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 text-white font-bold rounded-full transition-all duration-700 hover:scale-110 flex items-center justify-center gap-3 text-lg lg:text-2xl whitespace-nowrap border border-blue-500/20 cursor-pointer"
                            style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
                        >
                            {/* Nebula Background Layers - Blue/Indigo/Purple - with overflow clipping */}
                            <div className="absolute inset-0 rounded-full overflow-hidden">
                                <div className="absolute -inset-12 bg-[radial-gradient(circle_at_50%_50%,#4f46e5_0%,transparent_60%)] opacity-20 animate-nebula" />
                                <div className="absolute -inset-12 bg-[radial-gradient(circle_at_80%_80%,#7c3aed_0%,transparent_50%)] opacity-15 animate-nebula [animation-delay:-3s]" />
                                <div className="absolute -inset-12 bg-[radial-gradient(circle_at_20%_20%,#2563eb_0%,transparent_50%)] opacity-15 animate-nebula [animation-delay:-6s]" />
                            </div>

                            {/* Outer Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_30px_rgba(79,70,229,0.3),0_0_60px_rgba(79,70,229,0.1)]" />

                            {/* Inner Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full border border-blue-400/30 group-hover:border-blue-400/60 transition-colors duration-500" />

                            <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Enter EthoScan</span>
                            <span className="relative z-10 inline-block transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>

                            {/* Ethereal Shine */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/3 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
                        </a>
                    </div>
                </div>

                {/* Trust Badge - Bottom */}
                <div className="relative z-10 text-center pb-8 flex flex-col items-center gap-3 -mt-6">
                    <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-semibold mb-2">
                        Intelligence backed by reputable open data
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-4xl px-4 text-sm md:text-base font-medium text-neutral-400">
                        <span className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-help">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            EPA ECHO
                        </span>
                        <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-help">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                            OSHA
                        </span>
                        <span className="flex items-center gap-2 hover:text-amber-400 transition-colors cursor-help">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            OpenSecrets
                        </span>
                        <span className="flex items-center gap-2 hover:text-red-400 transition-colors cursor-help">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            Violation Tracker
                        </span>
                        <span className="flex items-center gap-2 hover:text-purple-400 transition-colors cursor-help">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                            Climate TRACE
                        </span>
                    </div>
                </div>

                {/* Legal Disclaimer - Bottom Left Corner */}
                <div
                    className="absolute bottom-4 left-4 z-20 text-[10px] text-neutral-400 max-w-xs pointer-events-auto bg-black/60 backdrop-blur-sm p-3 rounded-lg border border-white/10"
                    suppressHydrationWarning
                >
                    <div className="font-bold text-neutral-300 mb-1">⚠️ Legal Notice</div>
                    <ul className="space-y-0.5 opacity-80">
                        <li>• Independent research tool</li>
                        <li>• Abstract logos (not official trademarks)</li>
                        <li>• Public data only</li>
                        <li>• Not professional advice</li>
                    </ul>
                    <div className="mt-2 pt-2 border-t border-white/10 flex gap-2">
                        <a href="/legal/terms" className="hover:text-amber-400 transition-colors">Terms</a>
                        <span>•</span>
                        <a href="/legal/privacy" className="hover:text-amber-400 transition-colors">Privacy</a>
                    </div>
                </div>

                {/* Bottom gradient fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />

                {/* Tracking Status Indicator (Debug Feature - Ctrl+Shift+T to toggle) */}
                {showTrackingIndicator && (
                    <div className="absolute top-4 right-4 z-30 bg-black/80 backdrop-blur-sm p-3 rounded-lg border border-amber-500/30 text-xs font-mono text-amber-400">
                        <div className="font-bold mb-1">🤖 Robot Tracking Active</div>
                        <div>Mouse moves anywhere on page</div>
                        <div className="opacity-70 mt-1">Press Ctrl+Shift+T to hide</div>
                    </div>
                )}

                {/* Onboarding Tour */}
                <EnhancedOnboardingTour
                    isOpen={walkthroughOpen}
                    onClose={() => setWalkthroughOpen(false)}
                />
            </Card>
        </main>
    )
}

export default function LandingPage() {
    return (
        <Suspense fallback={null}>
            <MainContent />
        </Suspense>
    )
}
