'use client'

import { useRef, useCallback, useState, useEffect } from 'react'
import { SplineScene, SplineApp } from "@/components/ui/splite"
import { Card } from "@/components/ui/card"
import { AntiGravityParticle } from "@/components/visuals/AntiGravityParticle"
import Link from "next/link"
import Image from "next/image"
import { EnhancedOnboardingTour } from "@/components/EnhancedOnboardingTour"

const ROBOT_SCENE_URL = "/robot_v2.splinecode"

export default function LandingPage() {
    const splineRef = useRef<SplineApp | null>(null)
    const [walkthroughOpen, setWalkthroughOpen] = useState(false)
    const [isSplineReady, setIsSplineReady] = useState(false)

    const handleSplineLoad = useCallback((spline: SplineApp) => {
        splineRef.current = spline
        setIsSplineReady(true)
    }, [])

    // Mouse tracking effect - Spline handles native tracking on full viewport
    useEffect(() => {
        if (!isSplineReady || !splineRef.current) return

        const handleMouseMove = (e: MouseEvent) => {
            if (!splineRef.current) return

            // Let Spline handle the native mouse tracking within its canvas
            // Update variables for any custom animations that listen to them
            const x = (e.clientX / window.innerWidth) * 200 - 100
            const y = (e.clientY / window.innerHeight) * 200 - 100

            try {
                splineRef.current.setVariable?.('MouseX', x)
                splineRef.current.setVariable?.('MouseY', y)
                splineRef.current.setVariable?.('mouseX', x)
                splineRef.current.setVariable?.('mouseY', y)
            } catch {
                // Variables may not exist - that's OK
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [isSplineReady])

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
        <main className="min-h-screen bg-black relative overflow-hidden">
            {/* AntiGravity Particle Background */}
            <AntiGravityParticle />

            <Card className="w-full min-h-screen bg-transparent border-0 rounded-none relative z-20 pointer-events-none">

                {/* Top Header Content - Enable pointer events for text selection if needed */}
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
                                {/* Inner stroke simulation using text-shadow usually, but simplified here for cleanness */}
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
                <div className="relative z-10 flex items-center justify-center gap-4 lg:gap-8 px-4 lg:px-8 mt-4 lg:mt-0 pointer-events-auto" style={{ minHeight: '60vh' }}>

                    {/* Left Button - "Learn How It Works" */}
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24 animate-float">
                        <button
                            onClick={() => setWalkthroughOpen(true)}
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-extrabold rounded-full transition-all duration-700 hover:scale-110 overflow-hidden text-lg lg:text-2xl whitespace-nowrap border border-amber-500/20"
                        >
                            {/* Nebula Background Layers - Even larger inset for total coverage */}
                            <div className="absolute inset-0 bg-[#0c0600]" />
                            <div className="absolute -inset-20 bg-[radial-gradient(circle_at_50%_50%,#f59e0b_0%,transparent_60%)] opacity-35 animate-nebula" />
                            <div className="absolute -inset-20 bg-[radial-gradient(circle_at_20%_80%,#ea580c_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-2s]" />
                            <div className="absolute -inset-20 bg-[radial-gradient(circle_at_80%_20%,#fbbf24_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-5s]" />

                            {/* Outer Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(245,158,11,0.4),0_0_100px_rgba(245,158,11,0.2)]" />


                            {/* Inner Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full border border-amber-400/30 group-hover:border-amber-400/60 transition-colors duration-500" />

                            <span className="relative z-10 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
                                <span className="text-xl">↑</span> Learn How It Works
                            </span>

                            {/* Ethereal Shine */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
                        </button>
                    </div>

                    {/* Center - 3D Robot scene in proper layout flow */}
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
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24 animate-float [animation-delay:-3s]">
                        <Link
                            href="/explore"
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-bold rounded-full transition-all duration-700 hover:scale-110 flex items-center justify-center gap-3 text-lg lg:text-2xl whitespace-nowrap overflow-hidden border border-blue-500/20"
                        >
                            {/* Nebula Background Layers - Blue/Indigo/Purple */}
                            <div className="absolute inset-0 bg-[#000212]" />
                            <div className="absolute -inset-12 bg-[radial-gradient(circle_at_50%_50%,#4f46e5_0%,transparent_60%)] opacity-30 animate-nebula" />
                            <div className="absolute -inset-12 bg-[radial-gradient(circle_at_80%_80%,#7c3aed_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-3s]" />
                            <div className="absolute -inset-12 bg-[radial-gradient(circle_at_20%_20%,#2563eb_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-6s]" />

                            <div className="absolute -inset-12 bg-[radial-gradient(circle_at_20%_20%,#2563eb_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-6s]" />

                            {/* Outer Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(79,70,229,0.4),0_0_100px_rgba(79,70,229,0.2)]" />

                            {/* Inner Ethereal Glow */}
                            <div className="absolute inset-0 rounded-full border border-blue-400/30 group-hover:border-blue-400/60 transition-colors duration-500" />

                            <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Enter EthoScan</span>
                            <span className="relative z-10 inline-block transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>

                            {/* Ethereal Shine */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
                        </Link>
                    </div>
                </div>

                {/* Trust Badge - Bottom */}
                <div className="relative z-10 text-center pb-8">
                    <p className="text-sm text-neutral-500">
                        ✓ 100+ companies analyzed • ✓ Real-time ethics scoring
                    </p>
                </div>



                {/* Bottom gradient fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />

                {/* Onboarding Tour */}
                <EnhancedOnboardingTour
                    isOpen={walkthroughOpen}
                    onClose={() => setWalkthroughOpen(false)}
                />
            </Card>
        </main >
    )
}
