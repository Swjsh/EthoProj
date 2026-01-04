# Landing Page Progressive Enhancement Plan

## Problem Statement
The landing page is experiencing performance issues, particularly during desktop verification. The combination of heavy visual effects (AntiGravityParticle and Spline 3D) causes browser freezes and crashes, especially on lower-end devices.

## Progressive Enhancement Strategy
Progressive enhancement ensures that the core content and functionality are available to all users, while enhanced visual experiences are provided to users with more capable devices. This approach will make the landing page more resilient and accessible.

## Implementation Plan

### 1. Create Feature Detection Utility

```typescript
// In frontend/lib/utils.ts

/**
 * Device capability detection for progressive enhancement
 */
export const deviceCapabilities = {
  // Check if device is likely low-powered
  isLowPowerDevice: () => {
    if (typeof window === 'undefined') return false; // SSR check
    
    return (
      window.navigator.hardwareConcurrency <= 4 || // 4 or fewer CPU cores
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || // Mobile device
      window.matchMedia('(prefers-reduced-motion: reduce)').matches // User prefers reduced motion
    );
  },
  
  // Check if device is mid-range
  isMidRangeDevice: () => {
    if (typeof window === 'undefined') return false; // SSR check
    
    return (
      window.navigator.hardwareConcurrency > 4 && 
      window.navigator.hardwareConcurrency <= 8 &&
      !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    );
  },
  
  // Check if WebGL is available and performant
  hasPerformantWebGL: () => {
    if (typeof window === 'undefined') return false; // SSR check
    
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) return false;
      
      // Check for minimum capabilities
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        // Filter out known low-performance GPUs
        if (renderer.includes('Intel') && !renderer.includes('Iris')) {
          return false;
        }
      }
      
      return true;
    } catch (e) {
      return false;
    }
  },
  
  // Check if device supports high-performance animations
  supportsHighPerformanceAnimations: () => {
    if (typeof window === 'undefined') return false; // SSR check
    
    return (
      !deviceCapabilities.isLowPowerDevice() &&
      deviceCapabilities.hasPerformantWebGL() &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
};

/**
 * Feature flags for progressive enhancement
 */
export const featureFlags = {
  // Get enhancement level based on device capabilities
  getEnhancementLevel: (): 'minimal' | 'moderate' | 'full' => {
    if (typeof window === 'undefined') return 'moderate'; // Default for SSR
    
    if (deviceCapabilities.isLowPowerDevice()) {
      return 'minimal';
    } else if (deviceCapabilities.isMidRangeDevice()) {
      return 'moderate';
    } else {
      return 'full';
    }
  },
  
  // Check if specific features should be enabled
  shouldEnableFeature: (feature: 'particles' | 'spline3d' | 'animations' | 'effects'): boolean => {
    const level = featureFlags.getEnhancementLevel();
    
    switch (feature) {
      case 'particles':
        return level !== 'minimal';
      case 'spline3d':
        return level === 'full' && deviceCapabilities.hasPerformantWebGL();
      case 'animations':
        return level !== 'minimal';
      case 'effects':
        return level === 'full';
      default:
        return true;
    }
  }
};
```

### 2. Enhance Landing Page with Progressive Enhancement

```tsx
// In frontend/app/page.tsx

'use client'

import { useRef, useCallback, useState, useEffect } from 'react'
import { SplineScene, SplineApp } from "@/components/ui/splite"
import { Card } from "@/components/ui/card"
import { AntiGravityParticle } from "@/components/visuals/AntiGravityParticle"
import Link from "next/link"
import Image from "next/image"
import { EnhancedOnboardingTour } from "@/components/EnhancedOnboardingTour"
import { deviceCapabilities, featureFlags } from "@/lib/utils"

const ROBOT_SCENE_URL = "/robot_v2.splinecode"
const ROBOT_FALLBACK_IMAGE = "/robot_fallback.png" // Static fallback image

export default function LandingPage() {
    const splineRef = useRef<SplineApp | null>(null)
    const [walkthroughOpen, setWalkthroughOpen] = useState(false)
    const [isSplineReady, setIsSplineReady] = useState(false)
    const [splineLoadingState, setSplineLoadingState] = useState<'loading' | 'success' | 'error'>('loading')
    
    // Progressive enhancement state
    const [enhancementLevel, setEnhancementLevel] = useState<'minimal' | 'moderate' | 'full'>('moderate') // Default for SSR
    const [shouldShowParticles, setShouldShowParticles] = useState(false)
    const [shouldShowSpline, setShouldShowSpline] = useState(false)
    const [shouldUseReducedMotion, setShouldUseReducedMotion] = useState(false)
    
    // Detect device capabilities on mount
    useEffect(() => {
        const level = featureFlags.getEnhancementLevel();
        setEnhancementLevel(level);
        
        // Set feature flags based on device capabilities
        setShouldShowParticles(featureFlags.shouldEnableFeature('particles'));
        setShouldShowSpline(featureFlags.shouldEnableFeature('spline3d'));
        setShouldUseReducedMotion(!featureFlags.shouldEnableFeature('animations'));
        
        // Log for debugging
        console.log(`Enhancement level: ${level}`);
        console.log(`Device capabilities:`, {
            lowPower: deviceCapabilities.isLowPowerDevice(),
            midRange: deviceCapabilities.isMidRangeDevice(),
            webGL: deviceCapabilities.hasPerformantWebGL(),
            animations: deviceCapabilities.supportsHighPerformanceAnimations()
        });
    }, []);

    const handleSplineLoad = useCallback((spline: SplineApp) => {
        splineRef.current = spline
        setIsSplineReady(true)
        setSplineLoadingState('success')
        
        // If Spline loads successfully but we're on a mid-range device,
        // we might want to disable particles to maintain performance
        if (enhancementLevel === 'moderate') {
            setShouldShowParticles(false);
        }
    }, [enhancementLevel])
    
    const handleSplineError = useCallback(() => {
        setSplineLoadingState('error');
        // If Spline fails to load, enable particles as fallback
        setShouldShowParticles(true);
    }, []);

    // Mouse tracking effect - Spline handles native tracking on full viewport
    useEffect(() => {
        if (!isSplineReady || !splineRef.current) return
        
        // Skip for reduced motion
        if (shouldUseReducedMotion) return;

        let mouseX = 0
        let mouseY = 0
        let rafId: number | null = null

        const handleMouseMove = (e: MouseEvent) => {
            // Store mouse position without immediate update
            mouseX = (e.clientX / window.innerWidth) * 200 - 100
            mouseY = (e.clientY / window.innerHeight) * 200 - 100
        }

        const updateSplineVariables = () => {
            if (!splineRef.current) return

            // Update Spline variables synchronized with browser refresh rate
            try {
                splineRef.current.setVariable?.('MouseX', mouseX)
                splineRef.current.setVariable?.('MouseY', mouseY)
                splineRef.current.setVariable?.('mouseX', mouseX)
                splineRef.current.setVariable?.('mouseY', mouseY)
            } catch {
                // Variables may not exist - that's OK
            }

            rafId = requestAnimationFrame(updateSplineVariables)
        }

        window.addEventListener('mousemove', handleMouseMove)
        rafId = requestAnimationFrame(updateSplineVariables)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            if (rafId !== null) cancelAnimationFrame(rafId)
        }
    }, [isSplineReady, shouldUseReducedMotion])

    // Emit hover events to Spline scene
    const handleButtonHover = useCallback((isHovering: boolean) => {
        if (!splineRef.current || shouldUseReducedMotion) return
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
    }, [shouldUseReducedMotion])

    return (
        <main className="h-screen bg-black relative overflow-hidden flex flex-col">
            {/* AntiGravity Particle Background - conditionally rendered */}
            {shouldShowParticles && (
                <AntiGravityParticle 
                    disabled={shouldUseReducedMotion}
                    density={enhancementLevel === 'full' ? 'high' : 'low'}
                />
            )}

            <Card className="w-full flex-1 bg-transparent border-0 rounded-none relative z-20 pointer-events-none flex flex-col justify-between">
                {/* Content remains the same but with conditional rendering for animations */}
                <div className="relative z-10 text-center pt-12 lg:pt-16 px-6 pointer-events-auto">
                    <div className={`flex justify-center items-center mb-8 relative z-20 ${!shouldUseReducedMotion ? 'animate-space-float' : ''}`}>
                        {/* Logo content */}
                        {/* ... */}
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
                    <div className={`flex-shrink-0 flex items-center relative -top-16 lg:-top-24 ${!shouldUseReducedMotion ? 'animate-float' : ''}`} 
                         style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
                        <button
                            onClick={() => setWalkthroughOpen(true)}
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-extrabold rounded-full transition-all duration-700 hover:scale-110 text-lg lg:text-2xl whitespace-nowrap border border-amber-500/20"
                            style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
                        >
                            {/* Button content */}
                            {/* ... */}
                        </button>
                    </div>

                    {/* Center - 3D Robot scene or fallback */}
                    {!walkthroughOpen && (
                        <div className="flex-1 relative h-[500px] lg:h-[600px] w-full max-w-4xl min-w-[300px] flex justify-center items-center pointer-events-auto">
                            {/* Ambient glow behind robot */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-64 h-64 lg:w-[400px] lg:h-[400px] rounded-full bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent blur-[80px]" />
                            </div>

                            {/* Spline Scene or Fallback Image */}
                            <div className="relative w-full h-full flex items-center justify-center">
                                {shouldShowSpline ? (
                                    <SplineScene
                                        scene={ROBOT_SCENE_URL}
                                        className="w-full h-full"
                                        onLoad={handleSplineLoad}
                                        onError={handleSplineError}
                                        fallbackImage={ROBOT_FALLBACK_IMAGE}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Image 
                                            src={ROBOT_FALLBACK_IMAGE}
                                            alt="EthoScan Robot"
                                            width={400}
                                            height={400}
                                            className="object-contain opacity-80"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Right Button - "Enter EthoScan" */}
                    <div className={`flex-shrink-0 flex items-center relative -top-16 lg:-top-24 ${!shouldUseReducedMotion ? 'animate-float [animation-delay:-3s]' : ''}`} 
                         style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
                        <Link
                            href="/explore"
                            onMouseEnter={() => handleButtonHover(true)}
                            onMouseLeave={() => handleButtonHover(false)}
                            className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-bold rounded-full transition-all duration-700 hover:scale-110 flex items-center justify-center gap-3 text-lg lg:text-2xl whitespace-nowrap border border-blue-500/20"
                            style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
                        >
                            {/* Button content */}
                            {/* ... */}
                        </Link>
                    </div>
                </div>

                {/* Trust Badge - Bottom */}
                <div className="relative z-10 text-center pb-8 flex flex-col items-center gap-3">
                    {/* Trust badge content */}
                    {/* ... */}
                </div>

                {/* Bottom gradient fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />

                {/* Onboarding Tour */}
                <EnhancedOnboardingTour
                    isOpen={walkthroughOpen}
                    onClose={() => setWalkthroughOpen(false)}
                    useReducedMotion={shouldUseReducedMotion}
                />
            </Card>
        </main>
    )
}
```

### 3. Update AntiGravityParticle Component for Progressive Enhancement

```tsx
// In frontend/components/visuals/AntiGravityParticle.tsx

// --- Updated Props Interface ---
interface AntiGravityParticleProps {
    className?: string;
    disabled?: boolean;
    density?: 'high' | 'medium' | 'low';
}

export const AntiGravityParticle: React.FC<AntiGravityParticleProps> = ({ 
    className,
    disabled = false,
    density = 'medium'
}) => {
    // Early return if disabled
    if (disabled) {
        return (
            <div className={`absolute inset-0 bg-black ${className || ''}`} />
        );
    }
    
    // Density multipliers based on setting
    const densityMultiplier = density === 'high' ? 1 : 
                             density === 'medium' ? 0.5 : 0.25;
    
    // Adjusted density constants
    const PARTICLE_DENSITY = 0.00004 * densityMultiplier; // Base reduced by 50% from original
    const BG_PARTICLE_DENSITY = 0.000015 * densityMultiplier; // Base reduced by 50% from original
    const MAX_PARTICLES = density === 'high' ? 150 : density === 'medium' ? 75 : 40;
    const MAX_BG_PARTICLES = density === 'high' ? 50 : density === 'medium' ? 25 : 15;
    
    // Rest of component with these constants
    // ...
}
```

### 4. Update EnhancedOnboardingTour for Progressive Enhancement

```tsx
// In frontend/components/EnhancedOnboardingTour.tsx

interface EnhancedOnboardingTourProps {
    isOpen: boolean;
    onClose: () => void;
    useReducedMotion?: boolean;
}

export function EnhancedOnboardingTour({ 
    isOpen, 
    onClose,
    useReducedMotion = false
}: EnhancedOnboardingTourProps) {
    // ...existing code
    
    // Conditionally disable animations
    const animationProps = useReducedMotion ? {
        initial: {},
        animate: {},
        exit: {}
    } : {
        initial: { opacity: 0, scale: 0.95, y: 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: 20 }
    };
    
    // Use in component
    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl pointer-events-auto">
                <motion.div
                    {...animationProps}
                    className="relative max-w-6xl w-full rounded-[2rem] border border-amber-500/20 shadow-[0_0_100px_rgba(245,158,11,0.15)] overflow-hidden flex bg-slate-950 h-[80vh] max-h-[800px]"
                >
                    {/* Rest of component */}
                    {/* ... */}
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
```

### 5. Create Static Fallback Images

Create static fallback images for the 3D content:

1. `/public/robot_fallback.png` - A high-quality static render of the robot
2. `/public/robot_fallback_small.png` - A smaller version for mobile devices

### 6. Add Prefers-Reduced-Motion Support in globals.css

```css
/* In frontend/app/globals.css */

/* Respect user preference for reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  .animate-float,
  .animate-space-float,
  .animate-pulse,
  .animate-spin,
  .animate-nebula {
    animation: none !important;
  }
}

/* Add reduced motion alternatives */
.reduced-motion-fade {
  transition: opacity 0.5s ease-out !important;
}
```

## Testing Strategy

1. **Device Testing Matrix**:
   - Low-end devices (2-4 cores, integrated graphics)
   - Mid-range devices (4-8 cores, decent GPU)
   - High-end devices (8+ cores, dedicated GPU)
   - Mobile devices (various Android and iOS)
   - Older browsers (IE11, older Chrome/Firefox)

2. **Feature Testing**:
   - Verify correct feature detection
   - Confirm appropriate enhancement level selection
   - Test with reduced motion preference enabled
   - Test with WebGL disabled

3. **Performance Metrics**:
   - CPU usage (should stay below 70%)
   - Memory usage (should not grow over time)
   - Frame rate (should maintain at least 30fps)
   - Time to interactive (should be under 3 seconds)

## Expected Outcomes

1. **Universal Access**: Core content and functionality available to all users
2. **Graceful Degradation**: Visual enhancements scale down based on device capabilities
3. **Performance Improvement**: Reduced CPU and memory usage across all devices
4. **Stability**: No more browser freezes or crashes during desktop verification
5. **Accessibility**: Respect for user preferences regarding motion and animations

This progressive enhancement approach ensures that the landing page is accessible and performant for all users while still providing rich visual experiences for those with capable devices.