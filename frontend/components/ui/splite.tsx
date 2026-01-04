'use client';

import { Suspense, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import dynamic from 'next/dynamic';
import { SplineErrorBoundary } from '@/components/ErrorBoundary';

const Spline = dynamic(() => import('@splinetool/react-spline'), {
    ssr: false,
});

// Spline application type for proper typing
export interface SplineApp {
    emitEvent: (eventName: string, objectName: string) => void;
    setVariable: (variableName: string, value: unknown) => void;
    findObjectByName: (name: string) => unknown;
}

// Extended interface that includes canvas access
export interface SplineSceneHandle {
    splineApp: SplineApp | null;
    canvas: HTMLCanvasElement | null;
}

// Define props interface - use simpler type for onLoad to avoid SDK conflicts
interface SplineSceneProps {
    scene: string;
    className?: string;
    onLoad?: (spline: SplineApp) => void;
    onMouseMove?: (e: MouseEvent) => void;
}

export const SplineScene = forwardRef<SplineSceneHandle, SplineSceneProps>(
    ({ scene, className, onLoad, onMouseMove }, ref) => {
        const containerRef = useRef<HTMLDivElement>(null);
        const splineAppRef = useRef<SplineApp | null>(null);

        useImperativeHandle(ref, () => ({
            get splineApp() {
                return splineAppRef.current;
            },
            get canvas() {
                return containerRef.current?.querySelector('canvas') || null;
            }
        }));

        const handleLoad = (splineApp: unknown) => {
            splineAppRef.current = splineApp as SplineApp;
            if (onLoad && typeof onLoad === 'function') {
                onLoad(splineApp as SplineApp);
            }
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
                    <Suspense
                        fallback={
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                                </div>
                            </div>
                        }
                    >
                        <Spline
                            scene={scene}
                            onLoad={handleLoad}
                            className="w-full h-full"
                        />
                    </Suspense>
                </div>
            </SplineErrorBoundary>
        );
    }
);

SplineScene.displayName = 'SplineScene';

