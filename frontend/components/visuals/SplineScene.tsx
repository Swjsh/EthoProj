'use client'

import React, { useState, useEffect, useCallback, Component, ReactNode, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Sparkles, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'

// Default robot scene URL - this one has Look At / Follow events built-in
export const ROBOT_SCENE_URL = "/robot_v2.splinecode"

// Track if the dynamic import failed (module level)
let splineImportFailed = false
let splineImportError: Error | null = null

// Error Boundary to catch render-time errors from Spline
class SplineErrorBoundary extends Component<
    { children: ReactNode; fallback: ReactNode; onError?: () => void },
    { hasError: boolean }
> {
    constructor(props: { children: ReactNode; fallback: ReactNode; onError?: () => void }) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('SplineScene Error Boundary caught:', error.message)
        console.error('Component stack:', errorInfo.componentStack)
        this.props.onError?.()
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback
        }
        return this.props.children
    }
}

// Use next/dynamic with ssr: false to prevent server-side rendering issues
const Spline = dynamic(
    () =>
        import('@splinetool/react-spline')
            .then((mod) => {
                console.log('Spline module loaded successfully')
                splineImportFailed = false
                splineImportError = null
                return mod.default
            })
            .catch((err) => {
                console.error('Failed to load Spline module:', err)
                splineImportFailed = true
                splineImportError = err
                // Return a dummy component that signals failure
                return function SplineLoadFailed() {
                    return null
                }
            }),
    {
        ssr: false,
        loading: () => null, // We handle loading state ourselves
    }
)

interface SplineSceneProps {
    scene?: string
    className?: string
    onLoad?: (splineApp: unknown) => void
    onSplineMouseDown?: (e: unknown) => void
    onSplineMouseUp?: (e: unknown) => void
}

function SplineLoader() {
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative"
            >
                {/* Animated glow ring */}
                <motion.div
                    className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl"
                    animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center border border-amber-500/30">
                    <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                </div>
            </motion.div>
            <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-4 text-sm text-amber-500/70 font-medium"
            >
                Initializing EthoScan AI...
            </motion.p>
        </div>
    )
}

function SplineFallback({ className, errorMessage }: { className?: string; errorMessage?: string }) {
    return (
        <div className={`${className} flex flex-col items-center justify-center text-center p-8`}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative"
            >
                {/* Animated fallback visual */}
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-transparent flex items-center justify-center border border-amber-500/20">
                    <motion.div
                        animate={{
                            rotate: 360,
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: 'linear',
                        }}
                    >
                        <Sparkles className="w-16 h-16 text-amber-500/60" />
                    </motion.div>
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-full bg-amber-500/10 blur-2xl" />
            </motion.div>
            {errorMessage && process.env.NODE_ENV === 'development' && (
                <p className="mt-4 text-xs text-red-400/70 max-w-xs">{errorMessage}</p>
            )}
        </div>
    )
}

export function SplineScene({
    scene = ROBOT_SCENE_URL,
    className,
    onLoad,
    onSplineMouseDown,
    onSplineMouseUp,
}: SplineSceneProps) {
    const [isClient, setIsClient] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string>('')
    const hasLoadedRef = useRef(false)
    const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsClient(true)

        // Check if import already failed
        if (splineImportFailed) {
            console.error('Spline import had previously failed:', splineImportError)
            setErrorMessage(`Import failed: ${splineImportError?.message || 'Unknown error'}`)
            setLoadError(true)
            setIsLoading(false)
            return
        }

        // Set a timeout to detect silent failures (scene won't load, no error thrown)
        loadTimeoutRef.current = setTimeout(() => {
            if (!hasLoadedRef.current && !loadError) {
                console.warn('Spline load timeout - checking for silent failure')
                if (splineImportFailed) {
                    setErrorMessage(`Module failed to load: ${splineImportError?.message || 'Unknown'}`)
                    setLoadError(true)
                    setIsLoading(false)
                }
                // Don't auto-fail on timeout alone - the scene might just be large
            }
        }, 20000) // 20 second timeout

        return () => {
            if (loadTimeoutRef.current) {
                clearTimeout(loadTimeoutRef.current)
            }
        }
    }, [loadError])

    const handleLoad = useCallback(
        (splineApp: unknown) => {
            hasLoadedRef.current = true
            if (loadTimeoutRef.current) {
                clearTimeout(loadTimeoutRef.current)
            }
            setIsLoading(false)
            onLoad?.(splineApp)
        },
        [onLoad]
    )

    const handleBoundaryError = useCallback(() => {
        console.error('Spline Error Boundary triggered')
        setErrorMessage('Render error occurred')
        setLoadError(true)
        setIsLoading(false)
    }, [])

    if (!isClient) {
        return (
            <div className={`${className} relative`}>
                <SplineLoader />
            </div>
        )
    }

    if (loadError) {
        return <SplineFallback className={className} errorMessage={errorMessage} />
    }

    return (
        <SplineErrorBoundary
            fallback={<SplineFallback className={className} errorMessage="Render error" />}
            onError={handleBoundaryError}
        >
            <div className={`${className} relative`}>
                {isLoading && <SplineLoader />}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isLoading ? 0 : 1 }}
                    transition={{ duration: 0.5 }}
                    className="w-full h-full"
                >
                    <Spline
                        scene={scene}
                        onLoad={handleLoad}
                        onSplineMouseDown={onSplineMouseDown}
                        onSplineMouseUp={onSplineMouseUp}
                    />
                </motion.div>
            </div>
        </SplineErrorBoundary>
    )
}
