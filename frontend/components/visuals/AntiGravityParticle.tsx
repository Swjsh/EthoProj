"use client"

import React, { useEffect, useRef, useState, useCallback } from 'react';

// --- Types ---

interface Particle {
    x: number;
    y: number;
    originX: number;
    originY: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    angle: number; // For some organic oscillation
}

interface BackgroundParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
    phase: number;
}

interface MouseState {
    x: number;
    y: number;
    isActive: boolean;
}

// --- Configuration Constants ---

const PARTICLE_DENSITY = 0.00008; // Reduced density for better performance
const BG_PARTICLE_DENSITY = 0.00003; // Less dense for background

const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

const MOUSE_RADIUS = 150;
const REPULSION_STRENGTH = 1.0;
const RETURN_SPEED = 0.005;
const DAMPING = 0.92;

interface AntiGravityParticleProps {
    className?: string;
}

export const AntiGravityParticle: React.FC<AntiGravityParticleProps> = ({ className }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    // Removed frequent state update to avoid re-renders
    const [debugInfo, setDebugInfo] = useState({ count: 0 });

    // Mutable state refs to avoid re-renders during animation loop
    const particlesRef = useRef<Particle[]>([]);
    const backgroundParticlesRef = useRef<BackgroundParticle[]>([]);
    const mouseRef = useRef<MouseState>({ x: -1000, y: -1000, isActive: false });
    const boundsRef = useRef({ width: 0, height: 0 });
    const frameIdRef = useRef<number>(0);
    const lastTimeRef = useRef<number>(0);

    // Initialize Particles
    const initParticles = useCallback((width: number, height: number) => {
        if (!width || !height || width <= 0 || height <= 0) return;

        boundsRef.current = { width, height };
        // 1. Main Interactive Particles
        const particleCount = Math.floor(width * height * PARTICLE_DENSITY);
        const newParticles: Particle[] = [];

        for (let i = 0; i < particleCount; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;

            newParticles.push({
                x: x,
                y: y,
                originX: x,
                originY: y,
                vx: 0,
                vy: 0,
                size: randomRange(1, 2.5),
                color: Math.random() > 0.9 ? '#4285F4' : '#ffffff',
                angle: Math.random() * Math.PI * 2,
            });
        }
        particlesRef.current = newParticles;

        // 2. Background Ambient Particles (Stars/Dust)
        const bgCount = Math.floor(width * height * BG_PARTICLE_DENSITY);
        const newBgParticles: BackgroundParticle[] = [];

        for (let i = 0; i < bgCount; i++) {
            newBgParticles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.2, // Very slow drift
                vy: (Math.random() - 0.5) * 0.2,
                size: randomRange(0.5, 1.5),
                alpha: randomRange(0.1, 0.4),
                phase: Math.random() * Math.PI * 2 // For twinkling offset
            });
        }
        backgroundParticlesRef.current = newBgParticles;

        setDebugInfo({ count: particleCount + bgCount });
    }, []);

    // Animation Loop
    const animateRef = useRef<((time: number) => void) | null>(null);

    useEffect(() => {
        animateRef.current = (time: number) => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Calculate Delta Time but DO NOT trigger state update every frame
            const delta = time - lastTimeRef.current;
            lastTimeRef.current = time;

            // Clear Canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // --- Background Effects ---

            // 1. Pulsating Radial Glow
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const pulseSpeed = 0.0008;
            // Oscillates between 0.05 and 0.12 opacity
            const pulseOpacity = Math.sin(time * pulseSpeed) * 0.035 + 0.085;

            const gradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, Math.max(canvas.width, canvas.height) * 0.7
            );
            gradient.addColorStop(0, `rgba(66, 133, 244, ${pulseOpacity})`); // Faint Google Blue
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // 2. Background Particles (Drifting Stars)
            const bgParticles = backgroundParticlesRef.current;
            ctx.fillStyle = "#ffffff";

            for (let i = 0; i < bgParticles.length; i++) {
                const p = bgParticles[i];
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around screen - strict bounds without margin to prevent edge accumulation
                if (p.x < 0) p.x = boundsRef.current.width;
                if (p.x > boundsRef.current.width) p.x = 0;
                if (p.y < 0) p.y = boundsRef.current.height;
                if (p.y > boundsRef.current.height) p.y = 0;

                // Twinkle effect
                const twinkle = Math.sin(time * 0.002 + p.phase) * 0.5 + 0.5; // 0 to 1
                const currentAlpha = p.alpha * (0.3 + 0.7 * twinkle);

                ctx.globalAlpha = currentAlpha;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1.0; // Reset alpha for foreground

            // --- Main Foreground Physics ---

            const particles = particlesRef.current;
            const mouse = mouseRef.current;

            // Phase 1: Apply Forces (Mouse & Spring)
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // 1. Calculate Distance to Mouse
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // 2. Mouse Repulsion Force
                // Added distance > 0.01 check to prevent division by zero (NaN explosion)
                if (mouse.isActive && distance < MOUSE_RADIUS && distance > 0.01) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;

                    const repulsion = force * REPULSION_STRENGTH;
                    p.vx -= forceDirectionX * repulsion * 5;
                    p.vy -= forceDirectionY * repulsion * 5;
                }

                // 3. Spring Force (Return to Origin)
                const springDx = p.originX - p.x;
                const springDy = p.originY - p.y;

                p.vx += springDx * RETURN_SPEED;
                p.vy += springDy * RETURN_SPEED;
            }

            // Phase 2: Update Physics & Boundary Checks (Collision code removed to fix edge explosions)
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // Physics Update: Velocity Cap (prevent chaos)
                const MAX_VELOCITY = 4;
                const vMag = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
                if (vMag > MAX_VELOCITY) {
                    p.vx = (p.vx / vMag) * MAX_VELOCITY;
                    p.vy = (p.vy / vMag) * MAX_VELOCITY;
                }

                // Boundary checks - Hard containment to prevent edge gaps
                // Use strict bounds with small margin to keep particles fully visible
                const margin = 5;
                const maxX = boundsRef.current.width - margin;
                const maxY = boundsRef.current.height - margin;

                // Strictly clamp particles within bounds
                if (p.x < margin) {
                    p.x = margin;
                    p.vx = Math.abs(p.vx) * 0.3; // Push back inward
                } else if (p.x > maxX) {
                    p.x = maxX;
                    p.vx = -Math.abs(p.vx) * 0.3; // Push back inward
                }

                if (p.y < margin) {
                    p.y = margin;
                    p.vy = Math.abs(p.vy) * 0.3; // Push back inward
                } else if (p.y > maxY) {
                    p.y = maxY;
                    p.vy = -Math.abs(p.vy) * 0.3; // Push back inward
                }

                // NaN safety check
                if (isNaN(p.x) || isNaN(p.y) || isNaN(p.vx) || isNaN(p.vy)) {
                    p.x = Math.random() * boundsRef.current.width;
                    p.y = Math.random() * boundsRef.current.height;
                    p.vx = 0;
                    p.vy = 0;
                }
            }

            // Phase 3: Integration & Drawing
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // Physics Update
                p.vx *= DAMPING;
                p.vy *= DAMPING;

                p.x += p.vx;
                p.y += p.vy;

                // Drawing
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

                const velocity = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
                const opacity = Math.min(0.3 + velocity * 0.1, 1);

                ctx.fillStyle = p.color === '#ffffff'
                    ? `rgba(255, 255, 255, ${opacity})`
                    : p.color;

                ctx.fill();
            }

            if (animateRef.current) {
                frameIdRef.current = requestAnimationFrame(animateRef.current);
            }
        };
    }, []);

    // Resize Handler
    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current && canvasRef.current) {
                // Use window dimensions directly for fixed viewport canvas
                const width = window.innerWidth;
                const height = window.innerHeight;
                const dpr = window.devicePixelRatio || 1;

                // Set actual size in memory (scaled to account for extra pixel density)
                // Use ceil to ensure full coverage - no gaps at edges
                canvasRef.current.width = Math.ceil(width * dpr);
                canvasRef.current.height = Math.ceil(height * dpr);

                // Make it visible size - match viewport exactly
                canvasRef.current.style.width = `${width}px`;
                canvasRef.current.style.height = `${height}px`;

                // Normalize coordinate system and reset previous transforms
                const ctx = canvasRef.current.getContext('2d');
                if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                // Re-init particles for new dimensions
                initParticles(width, height);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial call

        return () => window.removeEventListener('resize', handleResize);
    }, [initParticles]);

    // Start Animation
    useEffect(() => {
        if (animateRef.current) {
            frameIdRef.current = requestAnimationFrame(animateRef.current);
        }
        return () => cancelAnimationFrame(frameIdRef.current);
    }, []);

    // Global Mouse Tracking - use client coordinates directly for fixed viewport
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = {
                x: e.clientX,
                y: e.clientY,
                isActive: true,
            };
        };

        const handleMouseLeave = () => {
            mouseRef.current.isActive = false;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className={`overflow-hidden bg-black pointer-events-none ${className || ''}`}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
            }}
        >
            <canvas
                ref={canvasRef}
                className="block"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                }}
            />

            {/* Animated border effect - Using fixed positioning for viewport edges */}
            <div className="fixed inset-0 z-50 pointer-events-none" style={{ overflow: 'visible' }}>
                {/* Right border - Full viewport height */}
                <div
                    className="absolute top-0 right-0 w-[2px] h-full animate-pulse"
                    style={{
                        background: 'linear-gradient(to bottom, transparent 0%, rgba(59, 130, 246, 0.5) 30%, rgba(147, 51, 234, 0.5) 70%, transparent 100%)'
                    }}
                />

                {/* Bottom border - Full viewport width */}
                <div
                    className="absolute bottom-0 left-0 w-full h-[2px] animate-pulse"
                    style={{
                        background: 'linear-gradient(to right, transparent 0%, rgba(59, 130, 246, 0.5) 30%, rgba(147, 51, 234, 0.5) 70%, transparent 100%)'
                    }}
                />

                {/* Left border - Full viewport height */}
                <div
                    className="absolute top-0 left-0 w-[2px] h-full animate-pulse"
                    style={{
                        background: 'linear-gradient(to bottom, transparent 0%, rgba(147, 51, 234, 0.5) 30%, rgba(59, 130, 246, 0.5) 70%, transparent 100%)',
                        animationDelay: '-1s'
                    }}
                />

                {/* Top border - Full viewport width */}
                <div
                    className="absolute top-0 left-0 w-full h-[2px] animate-pulse"
                    style={{
                        background: 'linear-gradient(to right, transparent 0%, rgba(147, 51, 234, 0.5) 30%, rgba(59, 130, 246, 0.5) 70%, transparent 100%)',
                        animationDelay: '-1s'
                    }}
                />

                {/* Corner glow accents */}
                <div className="absolute top-0 right-0 w-16 h-16 opacity-60 animate-pulse"
                    style={{
                        background: 'radial-gradient(circle at 100% 0%, rgba(147, 51, 234, 0.4) 0%, transparent 70%)',
                        animationDelay: '-0.5s'
                    }}
                />
                <div className="absolute bottom-0 right-0 w-16 h-16 opacity-60 animate-pulse"
                    style={{
                        background: 'radial-gradient(circle at 100% 100%, rgba(59, 130, 246, 0.4) 0%, transparent 70%)',
                        animationDelay: '-1.5s'
                    }}
                />
                <div className="absolute bottom-0 left-0 w-16 h-16 opacity-60 animate-pulse"
                    style={{
                        background: 'radial-gradient(circle at 0% 100%, rgba(147, 51, 234, 0.4) 0%, transparent 70%)',
                        animationDelay: '-2s'
                    }}
                />
                <div className="absolute top-0 left-0 w-16 h-16 opacity-60 animate-pulse"
                    style={{
                        background: 'radial-gradient(circle at 0% 0%, rgba(59, 130, 246, 0.4) 0%, transparent 70%)',
                        animationDelay: '-2.5s'
                    }}
                />
            </div>

            {/* Debug Info Overlay */}
            <div className="absolute bottom-4 right-4 pointer-events-none text-xs text-white/20 font-mono text-right">
                <p>{debugInfo.count} entities</p>
            </div>
        </div>
    );
};
