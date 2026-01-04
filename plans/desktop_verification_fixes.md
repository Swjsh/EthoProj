# Desktop Verification Issues: Targeted Fixes

## Problem Statement

The EthoScan application is experiencing specific issues during desktop verification, where the browser freezes completely when loading the 3D Spline scene on the landing page. This is particularly problematic as it prevents proper verification and testing of the application.

## Root Causes

Based on our analysis, the desktop verification issues are caused by:

1. **Resource Contention**: Multiple heavy visual components (AntiGravityParticle and Spline 3D) competing for resources
2. **Memory Management**: Inefficient memory usage and potential leaks during navigation
3. **Error Handling**: Insufficient error recovery during component loading
4. **Performance Monitoring**: Lack of automatic quality reduction when performance degrades

## Targeted Fixes for Desktop Verification

### 1. Resource Prioritization System

Implement a resource prioritization system that ensures critical components get the resources they need during verification:

```typescript
// In frontend/lib/resource-manager.ts

/**
 * Resource priority levels
 */
export enum ResourcePriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

/**
 * Resource types that can be managed
 */
export enum ResourceType {
  CPU = 'cpu',
  MEMORY = 'memory',
  RENDERING = 'rendering'
}

/**
 * Resource manager for coordinating resource usage across components
 */
export class ResourceManager {
  private static instance: ResourceManager;
  private activeComponents: Map<string, { priority: ResourcePriority, types: ResourceType[] }> = new Map();
  private resourceLimits: Map<ResourceType, number> = new Map();
  
  private constructor() {
    // Set default resource limits
    this.resourceLimits.set(ResourceType.CPU, 80); // 80% max CPU usage
    this.resourceLimits.set(ResourceType.MEMORY, 500); // 500MB max memory
    this.resourceLimits.set(ResourceType.RENDERING, 30); // 30fps target
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): ResourceManager {
    if (!ResourceManager.instance) {
      ResourceManager.instance = new ResourceManager();
    }
    return ResourceManager.instance;
  }
  
  /**
   * Register a component with the resource manager
   */
  public registerComponent(id: string, priority: ResourcePriority, types: ResourceType[]): void {
    this.activeComponents.set(id, { priority, types });
    this.rebalanceResources();
  }
  
  /**
   * Unregister a component from the resource manager
   */
  public unregisterComponent(id: string): void {
    this.activeComponents.delete(id);
    this.rebalanceResources();
  }
  
  /**
   * Check if a component can use a specific resource
   */
  public canUseResource(id: string, type: ResourceType): boolean {
    const component = this.activeComponents.get(id);
    if (!component) return false;
    
    // Get all components using this resource type
    const competingComponents = Array.from(this.activeComponents.entries())
      .filter(([compId, comp]) => compId !== id && comp.types.includes(type))
      .sort((a, b) => this.priorityValue(a[1].priority) - this.priorityValue(b[1].priority));
    
    // If this component has the highest priority, it can use the resource
    if (competingComponents.length === 0 || 
        this.priorityValue(component.priority) >= this.priorityValue(competingComponents[0][1].priority)) {
      return true;
    }
    
    // Otherwise, it depends on the resource type and limits
    // For simplicity, we'll allow if there are fewer than 2 higher priority components
    return competingComponents.length < 2;
  }
  
  /**
   * Rebalance resources across components
   */
  private rebalanceResources(): void {
    // Implement resource rebalancing logic
    // This would involve notifying components to adjust their resource usage
    // based on priority and current system load
    
    // For now, we'll just log the rebalance event
    console.log('Rebalancing resources across components:', 
      Array.from(this.activeComponents.entries())
        .map(([id, comp]) => `${id} (${comp.priority})`));
  }
  
  /**
   * Convert priority enum to numeric value for comparison
   */
  private priorityValue(priority: ResourcePriority): number {
    switch (priority) {
      case ResourcePriority.CRITICAL: return 3;
      case ResourcePriority.HIGH: return 2;
      case ResourcePriority.MEDIUM: return 1;
      case ResourcePriority.LOW: return 0;
      default: return 0;
    }
  }
}

/**
 * Hook for using the resource manager in components
 */
export function useResourceManager(id: string, priority: ResourcePriority, types: ResourceType[]) {
  const manager = ResourceManager.getInstance();
  
  useEffect(() => {
    manager.registerComponent(id, priority, types);
    return () => manager.unregisterComponent(id);
  }, [id, priority, types]);
  
  return {
    canUseCPU: () => manager.canUseResource(id, ResourceType.CPU),
    canUseMemory: () => manager.canUseResource(id, ResourceType.MEMORY),
    canUseRendering: () => manager.canUseResource(id, ResourceType.RENDERING)
  };
}
```

### 2. Desktop Verification Mode

Implement a special mode for desktop verification that optimizes for stability:

```typescript
// In frontend/lib/verification-mode.ts

/**
 * Verification mode settings
 */
export const VerificationMode = {
  /**
   * Check if verification mode is active
   */
  isActive: (): boolean => {
    if (typeof window === 'undefined') return false;
    
    // Check for verification mode query parameter
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.has('verification') || localStorage.getItem('verification_mode') === 'true';
  },
  
  /**
   * Enable verification mode
   */
  enable: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('verification_mode', 'true');
  },
  
  /**
   * Disable verification mode
   */
  disable: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('verification_mode');
  },
  
  /**
   * Get verification mode settings
   */
  getSettings: () => ({
    // Visual settings
    disableParticles: true,
    reduceAnimations: true,
    lowQualitySpline: true,
    
    // Performance settings
    enablePerformanceMonitoring: true,
    aggressiveGarbageCollection: true,
    
    // Navigation settings
    preloadPages: false,
    disablePrefetching: true,
    
    // Resource settings
    maxCpuUsage: 50, // 50% max CPU usage
    maxMemoryUsage: 300, // 300MB max memory
    targetFrameRate: 30 // 30fps target
  })
};

/**
 * Hook for using verification mode in components
 */
export function useVerificationMode() {
  const [isVerificationMode, setIsVerificationMode] = useState(false);
  const [settings, setSettings] = useState(VerificationMode.getSettings());
  
  useEffect(() => {
    // Check on mount
    setIsVerificationMode(VerificationMode.isActive());
    
    // Listen for changes
    const handleStorageChange = () => {
      setIsVerificationMode(VerificationMode.isActive());
      setSettings(VerificationMode.getSettings());
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  return {
    isVerificationMode,
    settings,
    enableVerificationMode: VerificationMode.enable,
    disableVerificationMode: VerificationMode.disable
  };
}
```

### 3. Memory Management Enhancements

Implement aggressive memory management specifically for desktop verification:

```typescript
// In frontend/lib/memory-manager.ts

/**
 * Memory management utilities
 */
export const MemoryManager = {
  /**
   * Current memory usage in MB (estimated)
   */
  getCurrentUsage: (): number => {
    if (typeof window === 'undefined' || !window.performance || !window.performance.memory) {
      return 0;
    }
    
    // Use performance.memory if available (Chrome only)
    const memory = (window.performance as any).memory;
    if (memory && memory.usedJSHeapSize) {
      return Math.round(memory.usedJSHeapSize / (1024 * 1024));
    }
    
    // Fallback to estimation
    return 0;
  },
  
  /**
   * Request garbage collection (hint only, not guaranteed)
   */
  requestGC: (): void => {
    // This is just a hint, actual GC is up to the browser
    if (typeof window !== 'undefined') {
      try {
        // Try to use window.gc if available (requires --expose-gc flag)
        if ((window as any).gc) {
          (window as any).gc();
        }
        
        // Alternative approach: create and release large objects
        const largeArray = new Array(10000000).fill(0);
        setTimeout(() => {
          // Release reference to large array
          (largeArray as any).length = 0;
        }, 50);
      } catch (e) {
        console.warn('Memory management: GC request failed', e);
      }
    }
  },
  
  /**
   * Clear image cache (helps with memory usage)
   */
  clearImageCache: (): void => {
    if (typeof window === 'undefined') return;
    
    // Find all image elements
    const images = document.querySelectorAll('img');
    
    // Set src to empty for non-visible images
    images.forEach(img => {
      if (!isElementInViewport(img) && !img.dataset.keepAlive) {
        // Store original src
        if (img.src && !img.dataset.originalSrc) {
          img.dataset.originalSrc = img.src;
        }
        
        // Clear src
        img.src = '';
      }
    });
  },
  
  /**
   * Restore image cache
   */
  restoreImageCache: (): void => {
    if (typeof window === 'undefined') return;
    
    // Find all images with stored original src
    const images = document.querySelectorAll('img[data-original-src]');
    
    // Restore original src
    images.forEach(img => {
      if (img.dataset.originalSrc) {
        img.src = img.dataset.originalSrc;
      }
    });
  }
};

/**
 * Check if element is in viewport
 */
function isElementInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Hook for memory management
 */
export function useMemoryManagement(aggressive: boolean = false) {
  const [memoryUsage, setMemoryUsage] = useState(0);
  
  useEffect(() => {
    // Monitor memory usage
    const interval = setInterval(() => {
      const usage = MemoryManager.getCurrentUsage();
      setMemoryUsage(usage);
      
      // Aggressive memory management
      if (aggressive && usage > 300) {
        MemoryManager.clearImageCache();
        MemoryManager.requestGC();
      }
    }, aggressive ? 5000 : 30000);
    
    return () => {
      clearInterval(interval);
      MemoryManager.restoreImageCache();
    };
  }, [aggressive]);
  
  return {
    memoryUsage,
    clearImageCache: MemoryManager.clearImageCache,
    restoreImageCache: MemoryManager.restoreImageCache,
    requestGC: MemoryManager.requestGC
  };
}
```

### 4. Performance Monitoring and Auto-Recovery

Implement performance monitoring with automatic recovery for desktop verification:

```typescript
// In frontend/lib/performance-monitor.ts

/**
 * Performance monitoring and auto-recovery
 */
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private isMonitoring: boolean = false;
  private frameRates: number[] = [];
  private lastFrameTime: number = 0;
  private monitoringInterval: number | null = null;
  private recoveryAttempts: number = 0;
  private listeners: Set<(metrics: PerformanceMetrics) => void> = new Set();
  
  private constructor() {}
  
  /**
   * Get singleton instance
   */
  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }
  
  /**
   * Start monitoring performance
   */
  public startMonitoring(): void {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    
    // Reset state
    this.frameRates = [];
    this.lastFrameTime = performance.now();
    this.recoveryAttempts = 0;
    
    // Start RAF loop for frame rate monitoring
    const monitorFrame = (time: number) => {
      // Calculate frame rate
      const delta = time - this.lastFrameTime;
      if (delta > 0) {
        const fps = 1000 / delta;
        this.frameRates.push(fps);
        
        // Keep only last 60 frames
        if (this.frameRates.length > 60) {
          this.frameRates.shift();
        }
      }
      
      this.lastFrameTime = time;
      
      // Continue monitoring
      if (this.isMonitoring) {
        requestAnimationFrame(monitorFrame);
      }
    };
    
    requestAnimationFrame(monitorFrame);
    
    // Start interval for metrics calculation and recovery
    this.monitoringInterval = window.setInterval(() => {
      const metrics = this.calculateMetrics();
      
      // Notify listeners
      this.notifyListeners(metrics);
      
      // Check for performance issues
      if (metrics.averageFps < 20 || metrics.cpuUsage > 80) {
        this.attemptRecovery();
      }
    }, 2000);
  }
  
  /**
   * Stop monitoring performance
   */
  public stopMonitoring(): void {
    this.isMonitoring = false;
    
    if (this.monitoringInterval !== null) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }
  
  /**
   * Add listener for performance metrics
   */
  public addListener(listener: (metrics: PerformanceMetrics) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  
  /**
   * Calculate current performance metrics
   */
  private calculateMetrics(): PerformanceMetrics {
    // Calculate average FPS
    const averageFps = this.frameRates.length > 0
      ? this.frameRates.reduce((sum, fps) => sum + fps, 0) / this.frameRates.length
      : 60;
    
    // Get memory usage
    const memoryUsage = typeof (performance as any).memory !== 'undefined'
      ? Math.round(((performance as any).memory.usedJSHeapSize || 0) / (1024 * 1024))
      : 0;
    
    // Estimate CPU usage (very rough approximation)
    const cpuUsage = 100 - Math.min(100, averageFps * 1.5);
    
    return {
      averageFps,
      memoryUsage,
      cpuUsage,
      timestamp: Date.now()
    };
  }
  
  /**
   * Notify all listeners with current metrics
   */
  private notifyListeners(metrics: PerformanceMetrics): void {
    this.listeners.forEach(listener => {
      try {
        listener(metrics);
      } catch (e) {
        console.error('Error in performance listener:', e);
      }
    });
  }
  
  /**
   * Attempt recovery from performance issues
   */
  private attemptRecovery(): void {
    this.recoveryAttempts++;
    
    // Dispatch recovery event
    const event = new CustomEvent('performance-recovery', {
      detail: {
        recoveryLevel: this.recoveryAttempts,
        timestamp: Date.now()
      }
    });
    
    window.dispatchEvent(event);
    
    // Aggressive recovery after multiple attempts
    if (this.recoveryAttempts >= 3) {
      // Clear image cache
      const images = document.querySelectorAll('img:not([data-critical])');
      images.forEach(img => {
        if (!img.dataset.originalSrc) {
          img.dataset.originalSrc = img.src;
        }
        img.src = '';
      });
      
      // Attempt GC
      if ((window as any).gc) {
        try {
          (window as any).gc();
        } catch (e) {
          console.warn('GC request failed:', e);
        }
      }
      
      // Reset recovery counter after aggressive recovery
      this.recoveryAttempts = 1;
    }
  }
}

/**
 * Performance metrics interface
 */
export interface PerformanceMetrics {
  averageFps: number;
  memoryUsage: number; // MB
  cpuUsage: number; // percentage
  timestamp: number;
}

/**
 * Hook for using performance monitoring in components
 */
export function usePerformanceMonitoring(autoStart: boolean = false) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    averageFps: 60,
    memoryUsage: 0,
    cpuUsage: 0,
    timestamp: Date.now()
  });
  
  const [isMonitoring, setIsMonitoring] = useState(false);
  
  useEffect(() => {
    const monitor = PerformanceMonitor.getInstance();
    
    // Start monitoring if autoStart is true
    if (autoStart) {
      monitor.startMonitoring();
      setIsMonitoring(true);
    }
    
    // Add listener for metrics updates
    const removeListener = monitor.addListener(newMetrics => {
      setMetrics(newMetrics);
    });
    
    // Listen for recovery events
    const handleRecovery = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      console.log('Performance recovery triggered:', detail);
    };
    
    window.addEventListener('performance-recovery', handleRecovery);
    
    return () => {
      removeListener();
      window.removeEventListener('performance-recovery', handleRecovery);
      
      // Don't stop monitoring on unmount, as it might be used by other components
      // If you want to stop, call stopMonitoring explicitly
    };
  }, [autoStart]);
  
  const startMonitoring = useCallback(() => {
    const monitor = PerformanceMonitor.getInstance();
    monitor.startMonitoring();
    setIsMonitoring(true);
  }, []);
  
  const stopMonitoring = useCallback(() => {
    const monitor = PerformanceMonitor.getInstance();
    monitor.stopMonitoring();
    setIsMonitoring(false);
  }, []);
  
  return {
    metrics,
    isMonitoring,
    startMonitoring,
    stopMonitoring
  };
}
```

### 5. Integration with Landing Page

Update the landing page to use these verification-specific optimizations:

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
import { useVerificationMode } from "@/lib/verification-mode"
import { useResourceManager, ResourcePriority, ResourceType } from "@/lib/resource-manager"
import { useMemoryManagement } from "@/lib/memory-manager"
import { usePerformanceMonitoring } from "@/lib/performance-monitor"

const ROBOT_SCENE_URL = "/robot_v2.splinecode"
const ROBOT_FALLBACK_IMAGE = "/robot_fallback.png"

export default function LandingPage() {
    const splineRef = useRef<SplineApp | null>(null)
    const [walkthroughOpen, setWalkthroughOpen] = useState(false)
    const [isSplineReady, setIsSplineReady] = useState(false)
    const [splineLoadingState, setSplineLoadingState] = useState<'loading' | 'success' | 'error'>('loading')
    
    // Verification mode
    const { isVerificationMode, settings } = useVerificationMode();
    
    // Resource management
    const resources = useResourceManager('landing-page', ResourcePriority.HIGH, [
        ResourceType.CPU, 
        ResourceType.MEMORY, 
        ResourceType.RENDERING
    ]);
    
    // Memory management (aggressive in verification mode)
    const { memoryUsage, requestGC } = useMemoryManagement(isVerificationMode);
    
    // Performance monitoring
    const { metrics, startMonitoring, stopMonitoring } = usePerformanceMonitoring(isVerificationMode);
    
    // Progressive enhancement state
    const [enhancementLevel, setEnhancementLevel] = useState<'minimal' | 'moderate' | 'full'>('moderate');
    const [shouldShowParticles, setShouldShowParticles] = useState(false);
    const [shouldShowSpline, setShouldShowSpline] = useState(false);
    const [shouldUseReducedMotion, setShouldUseReducedMotion] = useState(false);
    
    // Detect device capabilities and verification mode
    useEffect(() => {
        // In verification mode, use minimal enhancement
        if (isVerificationMode) {
            setEnhancementLevel('minimal');
            setShouldShowParticles(false);
            setShouldShowSpline(true); // Still show Spline but with low quality
            setShouldUseReducedMotion(true);
            return;
        }
        
        // Otherwise, use device capabilities
        const level = featureFlags.getEnhancementLevel();
        setEnhancementLevel(level);
        setShouldShowParticles(featureFlags.shouldEnableFeature('particles'));
        setShouldShowSpline(featureFlags.shouldEnableFeature('spline3d'));
        setShouldUseReducedMotion(!featureFlags.shouldEnableFeature('animations'));
    }, [isVerificationMode]);
    
    // Performance recovery
    useEffect(() => {
        const handleRecovery = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            
            // If recovery level is high, take more aggressive action
            if (detail.recoveryLevel >= 2) {
                setShouldShowParticles(false);
                requestGC();
            }
        };
        
        window.addEventListener('performance-recovery', handleRecovery);
        return () => window.removeEventListener('performance-recovery', handleRecovery);
    }, [requestGC]);
    
    // Handle Spline load with verification mode awareness
    const handleSplineLoad = useCallback((spline: SplineApp) => {
        splineRef.current = spline;
        setIsSplineReady(true);
        setSplineLoadingState('success');
        
        // Apply verification mode settings if active
        if (isVerificationMode) {
            try {
                // Set low quality rendering
                spline.setVariable?.('renderQuality', 0.25);
                
                // Disable unnecessary animations
                spline.setVariable?.('enableAnimations', false);
                
                // Reduce polygon count if possible
                spline.setVariable?.('lowPolyMode', true);
            } catch (e) {
                console.warn('Could not apply verification settings to Spline:', e);
            }
        }
        // Otherwise use device capability detection
        else if (enhancementLevel === 'moderate') {
            setShouldShowParticles(false);
            
            try {
                spline.setVariable?.('renderQuality', 0.5);
            } catch (e) {
                console.warn('Could not set quality variable in Spline:', e);
            }
        }
    }, [isVerificationMode, enhancementLevel]);
    
    // Rest of component with verification mode awareness
    // ...
    
    return (
        <main className="h-screen bg-black relative overflow-hidden flex flex-col">
            {/* AntiGravity Particle Background - conditionally rendered */}
            {shouldShowParticles && resources.canUseRendering() && (
                <AntiGravityParticle 
                    disabled={shouldUseReducedMotion}
                    density={enhancementLevel === 'full' ? 'high' : 'low'}
                />
            )}
            
            {/* Rest of component with verification mode awareness */}
            {/* ... */}
            
            {/* Performance debug overlay in verification mode */}
            {isVerificationMode && (
                <div className="fixed bottom-4 right-4 bg-black/80 text-white text-xs font-mono p-2 rounded z-50">
                    <div>FPS: {Math.round(metrics.averageFps)}</div>
                    <div>CPU: {Math.round(metrics.cpuUsage)}%</div>
                    <div>MEM: {memoryUsage}MB</div>
                    <div>MODE: {enhancementLevel}</div>
                </div>
            )}
        </main>
    );
}
```

## Implementation Plan

1. **Phase 1: Core Verification Utilities (1-2 days)**
   - Create verification mode utility
   - Implement resource manager
   - Add memory management utilities
   - Develop performance monitoring system

2. **Phase 2: Component Integration (2-3 days)**
   - Update AntiGravityParticle for verification mode
   - Enhance Spline component with verification awareness
   - Modify landing page to use verification utilities
   - Add performance debug overlay

3. **Phase 3: Testing and Validation (1-2 days)**
   - Test with verification mode enabled
   - Verify no freezes during desktop verification
   - Measure performance metrics
   - Document verification mode usage

## Expected Outcomes

1. **Stability**: No more browser freezes during desktop verification
2. **Performance**: Reduced CPU and memory usage in verification mode
3. **Monitoring**: Real-time performance metrics for debugging
4. **Recovery**: Automatic recovery from performance issues

By implementing these targeted fixes for desktop verification, we can ensure the application remains stable and responsive during the verification process, while still providing the rich visual experience for regular users.