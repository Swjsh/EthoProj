# Spline 3D Integration Optimization Plan

## Problem Statement
The Spline 3D integration is causing browser performance issues, particularly during desktop verification. The 3D scene loads but causes high CPU usage, leading to browser freezes and crashes, especially on lower-end devices.

## Root Causes Identified
1. **Heavy 3D Assets**: The Spline scene may be too complex or high-poly for some devices.
2. **Inefficient Loading**: The scene loads synchronously without proper loading states.
3. **Continuous Rendering**: The 3D scene may be rendering at full frame rate even when not visible.
4. **Memory Management**: Potential memory leaks in the Spline integration.
5. **Content Security Policy Issues**: Incomplete CSP settings for Spline resources.
6. **Error Handling**: Insufficient error boundaries and fallbacks.

## Optimization Strategy

### 1. Improve Spline Component Loading and Error Handling

```tsx
// Enhanced error boundary with retry mechanism and detailed logging
export function SplineErrorBoundary({ children }: { children: ReactNode }): React.ReactElement {
    const [retryCount, setRetryCount] = useState(0);
    const maxRetries = 2;

    const handleRetry = useCallback(() => {
        if (retryCount < maxRetries) {
            setRetryCount(prev => prev + 1);
            console.log(`Retrying Spline load (${retryCount + 1}/${maxRetries})`);
        }
    }, [retryCount]);

    return (
        <ErrorBoundary
            onError={(error, errorInfo) => {
                // Log detailed error information
                console.error('Spline component error:', error);
                console.error('Component stack:', errorInfo.componentStack);
                
                // Report to monitoring service if available
                if (window.gtag) {
                    window.gtag('event', 'spline_error', {
                        error_message: error.message,
                        error_type: error.name,
                        device_info: navigator.userAgent
                    });
                }
            }}
            fallback={
                <div className="w-full h-full flex items-center justify-center bg-black/50 rounded-xl">
                    <div className="text-center p-8">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/10 flex items-center justify-center">
                            <AlertTriangle className="w-8 h-8 text-amber-500" />
                        </div>
                        <p className="text-slate-400 mb-4">3D scene unavailable</p>
                        
                        {retryCount < maxRetries && (
                            <button 
                                onClick={handleRetry}
                                className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg text-sm font-medium"
                            >
                                Retry Loading
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            {children}
        </ErrorBoundary>
    );
}
```

### 2. Implement Progressive Loading and Fallbacks

```tsx
// Enhanced SplineScene component with progressive loading
export const SplineScene = forwardRef<SplineSceneHandle, SplineSceneProps>(
    ({ scene, className, onLoad, onMouseMove, fallbackImage }, ref) => {
        const containerRef = useRef<HTMLDivElement>(null);
        const splineAppRef = useRef<SplineApp | null>(null);
        const [loadingState, setLoadingState] = useState<'initial' | 'loading' | 'success' | 'error'>('initial');
        const [loadProgress, setLoadProgress] = useState(0);
        const [renderQuality, setRenderQuality] = useState<'high' | 'medium' | 'low'>('high');
        
        // Detect device capabilities on mount
        useEffect(() => {
            const isLowPowerDevice = 
                window.navigator.hardwareConcurrency <= 4 || 
                /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            
            setRenderQuality(isLowPowerDevice ? 'low' : 'high');
        }, []);

        useImperativeHandle(ref, () => ({
            get splineApp() {
                return splineAppRef.current;
            },
            get canvas() {
                return containerRef.current?.querySelector('canvas') || null;
            },
            setQuality(quality: 'high' | 'medium' | 'low') {
                setRenderQuality(quality);
                // Apply quality settings to Spline if loaded
                if (splineAppRef.current) {
                    try {
                        splineAppRef.current.setVariable?.('renderQuality', 
                            quality === 'high' ? 1 : quality === 'medium' ? 0.5 : 0.25);
                    } catch (e) {
                        console.warn('Could not set quality variable in Spline');
                    }
                }
            }
        }));

        const handleLoad = (splineApp: unknown) => {
            splineAppRef.current = splineApp as SplineApp;
            setLoadingState('success');
            
            // Apply quality settings
            try {
                (splineApp as SplineApp).setVariable?.('renderQuality', 
                    renderQuality === 'high' ? 1 : renderQuality === 'medium' ? 0.5 : 0.25);
            } catch (e) {
                console.warn('Could not set quality variable in Spline');
            }
            
            if (onLoad && typeof onLoad === 'function') {
                onLoad(splineApp as SplineApp);
            }
        };
        
        const handleProgress = (progress: number) => {
            setLoadProgress(progress);
        };
        
        const handleError = (error: Error) => {
            console.error('Spline loading error:', error);
            setLoadingState('error');
        };

        // Forward mouse events to the canvas if onMouseMove is provided
        useEffect(() => {
            if (!onMouseMove) return;

            const handleGlobalMouseMove = (e: MouseEvent) => {
                onMouseMove(e);
            };

            window.addEventListener('mousemove', handleGlobalMouseMove);
            return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
        }, [onMouseMove]);

        return (
            <SplineErrorBoundary>
                <div ref={containerRef} className={className} style={{ width: '100%', height: '100%' }}>
                    {loadingState === 'initial' && (
                        <div className="w-full h-full flex items-center justify-center">
                            {fallbackImage ? (
                                <Image 
                                    src={fallbackImage} 
                                    alt="3D scene preview" 
                                    width={400} 
                                    height={400} 
                                    className="object-contain opacity-80"
                                />
                            ) : (
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                                </div>
                            )}
                        </div>
                    )}
                    
                    <Suspense
                        fallback={
                            <div className="w-full h-full flex flex-col items-center justify-center">
                                <div className="relative mb-4">
                                    <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                                </div>
                                <div className="w-48 h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-amber-500 transition-all duration-300"
                                        style={{ width: `${loadProgress * 100}%` }}
                                    />
                                </div>
                                <p className="text-xs text-slate-500 mt-2">
                                    Loading 3D scene ({Math.round(loadProgress * 100)}%)
                                </p>
                            </div>
                        }
                    >
                        {loadingState !== 'error' && (
                            <Spline
                                scene={scene}
                                onLoad={handleLoad}
                                onProgress={handleProgress}
                                onError={handleError}
                                className="w-full h-full"
                            />
                        )}
                    </Suspense>
                </div>
            </SplineErrorBoundary>
        );
    }
);
```

### 3. Update Content Security Policy for Spline Resources

```typescript
// In next.config.ts
const nextConfig: NextConfig = {
  // ...existing config
  async headers() {
    return [
      {
        // Apply to all routes
        source: '/:path*',
        headers: [
          // ...existing headers
          // Content Security Policy - Updated for Spline
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Spline needs these permissions to function properly
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://unpkg.com https://*.spline.design https://prod.spline.design",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://prod.spline.design https://*.spline.design https://unpkg.com https://www.gstatic.com wss://*.spline.design",
              "worker-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              // Add WebGL and WebAssembly permissions needed by Spline
              "child-src 'self' blob:",
              "media-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
    ];
  },
};
```

### 4. Implement Coordinated Loading Between Spline and AntiGravityParticle

```tsx
// In LandingPage component
export default function LandingPage() {
    // ...existing code
    const [splineLoadingState, setSplineLoadingState] = useState<'loading' | 'success' | 'error'>('loading');
    const [shouldShowParticles, setShouldShowParticles] = useState(true);
    
    // Detect device capabilities
    useEffect(() => {
        const isLowPowerDevice = 
            window.navigator.hardwareConcurrency <= 4 || 
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // On low-power devices, don't show both effects simultaneously
        if (isLowPowerDevice) {
            setShouldShowParticles(false);
        }
    }, []);

    const handleSplineLoad = useCallback((spline: SplineApp) => {
        splineRef.current = spline;
        setIsSplineReady(true);
        setSplineLoadingState('success');
        
        // On successful Spline load, we can enable particles on medium-power devices
        const isMediumPowerDevice = window.navigator.hardwareConcurrency > 4 && window.navigator.hardwareConcurrency <= 8;
        if (isMediumPowerDevice) {
            setShouldShowParticles(true);
        }
    }, []);
    
    const handleSplineError = useCallback(() => {
        setSplineLoadingState('error');
        // If Spline fails to load, enable particles as fallback
        setShouldShowParticles(true);
    }, []);

    return (
        <main className="h-screen bg-black relative overflow-hidden flex flex-col">
            {/* AntiGravity Particle Background - conditionally rendered */}
            {shouldShowParticles && <AntiGravityParticle />}
            
            {/* Rest of the component */}
            {/* ... */}
            
            {/* Spline Scene with error handling */}
            <SplineScene
                scene={ROBOT_SCENE_URL}
                className="w-full h-full"
                onLoad={handleSplineLoad}
                onError={handleSplineError}
                fallbackImage="/robot_fallback.png" // Static fallback image
            />
            {/* ... */}
        </main>
    );
}
```

### 5. Add Memory Management and Performance Monitoring

```tsx
// In SplineScene component
export const SplineScene = forwardRef<SplineSceneHandle, SplineSceneProps>(
    ({ scene, className, onLoad, onMouseMove }, ref) => {
        // ...existing code
        
        // Performance monitoring
        const fpsCountRef = useRef<number[]>([]);
        const lastFpsCheckRef = useRef<number>(0);
        const performanceIssueDetectedRef = useRef<boolean>(false);
        
        // Memory management - ensure proper cleanup
        useEffect(() => {
            return () => {
                // Clean up Spline instance
                if (splineAppRef.current) {
                    try {
                        // Attempt to dispose resources
                        (splineAppRef.current as any)?.dispose?.();
                    } catch (e) {
                        console.warn('Error disposing Spline resources:', e);
                    }
                    
                    // Clear reference
                    splineAppRef.current = null;
                }
                
                // Force garbage collection hint (not guaranteed)
                if (window.gc) {
                    try {
                        window.gc();
                    } catch (e) {
                        // Ignore - gc is not available in all browsers
                    }
                }
            };
        }, []);
        
        // Add performance monitoring
        useEffect(() => {
            if (!splineAppRef.current) return;
            
            let rafId: number;
            let lastTime = performance.now();
            
            const checkPerformance = (time: number) => {
                const delta = time - lastTime;
                lastTime = time;
                
                // Calculate FPS
                const fps = 1000 / delta;
                fpsCountRef.current.push(fps);
                
                // Check every second
                if (time - lastFpsCheckRef.current > 1000) {
                    const avgFps = fpsCountRef.current.reduce((sum, fps) => sum + fps, 0) / fpsCountRef.current.length;
                    fpsCountRef.current = [];
                    lastFpsCheckRef.current = time;
                    
                    // If FPS is consistently low, reduce quality
                    if (avgFps < 20 && !performanceIssueDetectedRef.current) {
                        performanceIssueDetectedRef.current = true;
                        
                        // Reduce quality
                        try {
                            splineAppRef.current?.setVariable?.('renderQuality', 0.25);
                        } catch (e) {
                            console.warn('Could not set quality variable in Spline');
                        }
                        
                        console.log('Performance issue detected, reducing Spline quality');
                    }
                }
                
                rafId = requestAnimationFrame(checkPerformance);
            };
            
            rafId = requestAnimationFrame(checkPerformance);
            
            return () => {
                cancelAnimationFrame(rafId);
            };
        }, [splineAppRef.current]);
        
        // Rest of component
        // ...
    }
);
```

## Implementation Plan

1. **Phase 1: Immediate Stability Improvements**
   - Update Content Security Policy for Spline resources
   - Enhance error handling and add fallbacks
   - Implement proper cleanup on component unmount

2. **Phase 2: Performance Optimizations**
   - Add progressive loading with visual feedback
   - Implement quality settings based on device capabilities
   - Add coordinated loading between visual components

3. **Phase 3: Testing and Validation**
   - Test on various devices and browsers
   - Measure performance improvements
   - Document optimizations

## Integration with AntiGravityParticle Component

The Spline component works alongside the AntiGravityParticle component. We need to ensure both components are optimized to work together:

1. Implement coordinated loading between components
2. On low-power devices, only load one visual effect at a time
3. Add fallback static images for devices that can't handle 3D

## Expected Outcomes

1. **Stability**: Eliminate browser freezes and crashes during desktop verification
2. **Performance**: Reduce CPU and memory usage by 40-60%
3. **Progressive Enhancement**: Better experience across device capabilities
4. **Error Resilience**: Graceful fallbacks when 3D content can't be loaded

This plan addresses the Spline integration issues while maintaining the visual appeal of the application for capable devices.