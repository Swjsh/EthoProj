'use client'

import { useRef, useCallback, useState } from 'react'
import { SplineScene } from "@/components/ui/splite"
import { Card } from "@/components/ui/card"
import { Spotlight } from "@/components/ui/spotlight"
import { RevealText } from "@/components/ui/reveal-text"
import Link from "next/link"
import { EnhancedOnboardingTour } from "@/components/EnhancedOnboardingTour"

const ROBOT_SCENE_URL = "/robot_v2.splinecode"

export default function LandingPage() {
    const splineRef = useRef<any>(null)
    const [walkthroughOpen, setWalkthroughOpen] = useState(false)

    const handleSplineLoad = useCallback((spline: any) => {
        splineRef.current = spline
        console.log('Spline scene loaded')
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
        <main className="min-h-screen bg-black/[0.96] relative overflow-hidden">
            <Card className="w-full min-h-screen bg-transparent border-0 rounded-none relative">
                {/* Spotlight Effects */}
                <Spotlight
                    className="-top-40 left-0 md:left-60 md:-top-20"
                    fill="#f59e0b"
                />
                <Spotlight
                    className="top-28 left-full md:left-[60%] md:-top-20"
                    fill="#ea580c"
                />

                {/* Top Header Content */}
                <div className="relative z-10 text-center pt-12 lg:pt-16 px-6">


                    {/* Main Heading */}
                    {/* Main Heading */}
                    <div className="flex justify-center items-center mb-10">
                        <RevealText
                            text="EthoScan"
                            fontSize="text-6xl md:text-8xl"
                            overlayColor="text-amber-500"
                        />
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-lg md:text-xl text-neutral-300 leading-relaxed max-w-2xl mx-auto">
                        Your companion for investigating corporate ethics.
                        Uncover the <span className="text-amber-400 font-semibold">real impact</span> of
                        the companies you support.
                    </p>
                </div>

                {/* Main Content: Left Button - Robot Center - Right Button */}
                <div className="relative z-10 flex items-center justify-center gap-4 lg:gap-12 px-4 lg:px-8 mt-4 lg:mt-0" style={{ minHeight: '60vh' }}>

                    {/* Left Button - "Learn How It Works" */}
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24">
                        <button
                            onClick={() => setWalkthroughOpen(true)}
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold rounded-full transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(245,158,11,0.4)] overflow-hidden text-base lg:text-xl whitespace-nowrap"
                        >
                            <span className="relative z-10">Learn How It Works</span>
                            {/* Shine effect */}
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                        </button>
                    </div>

                    {/* Center - 3D Robot */}
                    <div className="flex-1 relative h-[50vh] lg:h-[60vh] max-w-2xl">
                        {/* Ambient glow behind robot */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-64 h-64 lg:w-[400px] lg:h-[400px] rounded-full bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent blur-[80px]" />
                        </div>

                        {/* Spline 3D Scene */}
                        <SplineScene
                            scene={ROBOT_SCENE_URL}
                            className="w-full h-full"
                            onLoad={handleSplineLoad}
                        />
                    </div>

                    {/* Right Button - "Enter EthoScan" */}
                    <div className="flex-shrink-0 flex items-center relative -top-16 lg:-top-24">
                        <Link
                            href="/explore"
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-transparent border-2 border-neutral-600 hover:border-amber-500/50 text-neutral-200 font-semibold rounded-full transition-all duration-300 hover:bg-amber-500/10 flex items-center justify-center gap-3 text-base lg:text-xl whitespace-nowrap"
                        >
                            <span>Enter EthoScan</span>
                            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>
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
        </main>
    )
}
