'use client'

import { Spotlight } from "./Spotlight"
import { motion } from "framer-motion"
import Link from "next/link"
import { useRef, useEffect, useCallback, useState } from "react"
import { SplineScene, ROBOT_SCENE_URL } from "./SplineScene"

interface MascotHeroProps {
    onLaunchWalkthrough?: () => void
}

export function MascotHero({ onLaunchWalkthrough }: MascotHeroProps) {
    const splineRef = useRef<unknown>(null)
    const [isSplineReady, setIsSplineReady] = useState(false)

    const onSplineLoad = useCallback((splineApp: unknown) => {
        splineRef.current = splineApp
        setIsSplineReady(true)

        // Log available variables and objects for debugging
        try {
            // Spline variables logic
        } catch (e) {
            // Silent error
        }
    }, [])

    // Mouse tracking effect - works with scenes that have Look At / Follow events
    useEffect(() => {
        if (!isSplineReady || !splineRef.current) return

        const handleMouseMove = (e: MouseEvent) => {
            if (!splineRef.current) return

            // Normalize coordinates for Spline variables (if the scene uses them)
            const x = (e.clientX / window.innerWidth) * 200 - 100
            const y = (e.clientY / window.innerHeight) * 200 - 100

            try {
                // Try common variable names used in Spline scenes
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const app = splineRef.current as any;
                app.setVariable?.('MouseX', x)
                app.setVariable?.('MouseY', y)
                app.setVariable?.('mouseX', x)
                app.setVariable?.('mouseY', y)
            } catch {
                // Variables may not exist in this scene - that's OK
                // The scene may use built-in Look At / Follow events instead
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [isSplineReady])

    // Button hover effect - emit events to Spline
    const handleButtonHover = useCallback((isHovering: boolean) => {
        if (!splineRef.current) return
        try {
            // Try to emit hover events to the scene
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const app = splineRef.current as any;
            if (isHovering) {
                app.emitEvent?.('mouseHover', 'Robot')
            }
            // Try setting variables for scenes that use them
            app.setVariable?.('LookAtButton', isHovering ? 100 : 0)
            app.setVariable?.('Focus', isHovering)
            app.setVariable?.('Hover', isHovering)
        } catch {
            // Events/variables may not exist
        }
    }, [])

    return (
        <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-background">
            {/* Spotlight effect that follows mouse */}
            <Spotlight className="-top-40 left-0" size={500} />
            <Spotlight className="top-1/2 right-0" size={400} />

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
                    {/* Left Content */}
                    <div className="flex-1 text-center lg:text-left order-2 lg:order-1">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <motion.h1
                                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold leading-tight"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                            >
                                <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground to-foreground/60">
                                    Welcome to
                                </span>
                                <br />
                                <span className="relative">
                                    <span className="text-primary italic drop-shadow-[0_0_30px_rgba(245,158,11,0.4)]">
                                        EthoScan
                                    </span>
                                    {/* Animated underline */}
                                    <motion.span
                                        className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"
                                        initial={{ width: 0 }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 0.8, delay: 0.6 }}
                                    />
                                </span>
                            </motion.h1>

                            <motion.p
                                className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                            >
                                Your AI-powered companion for investigating corporate ethics.
                                Uncover the <span className="text-amber-400 font-semibold">real impact</span> of the companies you support.
                            </motion.p>

                            <motion.div
                                className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                            >
                                <button
                                    onClick={onLaunchWalkthrough}
                                    onMouseEnter={() => handleButtonHover(true)}
                                    onMouseLeave={() => handleButtonHover(false)}
                                    className="group relative inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:scale-105 transition-all duration-300 premium-glow text-center overflow-hidden"
                                >
                                    <span className="relative z-10">Learn How It Works</span>
                                    {/* Shine effect on hover */}
                                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                                </button>
                                <Link
                                    href="/explore"
                                    onMouseEnter={() => handleButtonHover(true)}
                                    onMouseLeave={() => handleButtonHover(false)}
                                    className="group inline-flex items-center gap-2 px-8 py-4 bg-secondary/50 text-secondary-foreground rounded-full font-semibold hover:bg-secondary transition-all duration-300 border border-border hover:border-amber-500/30 text-center"
                                >
                                    <span>Enter EthoScan</span>
                                    <motion.span
                                        className="inline-block"
                                        animate={{ x: [0, 4, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                    >
                                        →
                                    </motion.span>
                                </Link>
                            </motion.div>

                            <motion.p
                                className="mt-6 text-sm text-slate-500 max-w-xl mx-auto lg:mx-0"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: 0.7 }}
                            >
                                First time here? <span className="text-amber-500 font-semibold">Click &quot;Learn How It Works&quot;</span> to personalize your ethical framework and search preferences.
                            </motion.p>
                        </motion.div>
                    </div>

                    {/* Right Content - 3D Robot */}
                    <div className="flex-1 w-full h-[400px] sm:h-[500px] lg:h-[600px] relative order-1 lg:order-2">
                        <motion.div
                            className="w-full h-full"
                            initial={{ opacity: 0, scale: 0.9, x: 50 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                        >
                            {/* Glow effect behind robot */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-amber-500/10 blur-[100px]" />
                            </div>

                            {/* Spline 3D Scene */}
                            <SplineScene
                                scene={ROBOT_SCENE_URL}
                                className="w-full h-full"
                                onLoad={onSplineLoad}
                            />
                        </motion.div>

                        {/* Branding Overlay */}
                        <motion.div
                            className="absolute bottom-4 right-4 px-4 py-2 rounded-lg text-xs font-display tracking-widest uppercase text-muted-foreground/40 backdrop-blur-sm bg-background/20 border border-white/5"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.5 }}
                        >
                            Powered by AI
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Background Texture */}
            <div className="absolute inset-0 texture-overlay pointer-events-none opacity-30" />

            {/* Bottom gradient fade */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        </section>
    )
}
