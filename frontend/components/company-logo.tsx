"use client"

import { useMemo } from "react"

interface CompanyLogoProps {
    companyName: string
    className?: string
    size?: "sm" | "md" | "lg"
}

// Generate consistent color from company name (deterministic)
function stringToColor(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    const hue = Math.abs(hash % 360)
    return `hsl(${hue}, 70%, 45%)`
}

// Generate gradient based on company name
function getGradient(companyName: string): string {
    const color1 = stringToColor(companyName)
    const color2 = stringToColor(companyName + "x")
    return `linear-gradient(135deg, ${color1}, ${color2})`
}

// Generate abstract geometric pattern
function getPattern(companyName: string): string {
    const hash = companyName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const patterns = [
        "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2) 0%, transparent 50%)",
        "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)",
        "linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.15) 50%, transparent 60%)",
        "radial-gradient(ellipse at top right, rgba(255,255,255,0.1) 0%, transparent 50%)",
        "conic-gradient(from 45deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.1) 90deg, transparent 180deg)"
    ]
    return patterns[hash % patterns.length]
}

const sizeClasses = {
    sm: "w-10 h-10 text-sm",
    md: "w-14 h-14 text-lg",
    lg: "w-20 h-20 text-2xl",
}

export function CompanyLogo({ companyName, className = "", size = "md" }: CompanyLogoProps) {
    // Memoize calculations
    const gradient = useMemo(() => getGradient(companyName), [companyName])
    const pattern = useMemo(() => getPattern(companyName), [companyName])
    const initial = useMemo(() => companyName.charAt(0).toUpperCase(), [companyName])

    // Generate a subtle border color from the company name
    const borderColor = useMemo(() => {
        const color = stringToColor(companyName)
        return color.replace('45%', '60%').replace('70%', '80%')
    }, [companyName])

    return (
        <div
            className={`${sizeClasses[size]} ${className} rounded-xl overflow-hidden flex items-center justify-center font-display font-black text-white shadow-lg border-2 relative group transition-all duration-500 hover:scale-105`}
            style={{
                background: gradient,
                borderColor: borderColor,
                boxShadow: `0 8px 24px -8px ${borderColor}40`
            }}
        >
            {/* Abstract pattern overlay */}
            <div
                className="absolute inset-0 opacity-30 group-hover:opacity-40 transition-opacity duration-500"
                style={{ background: pattern }}
            />

            {/* Company initial */}
            <span className="relative z-10 drop-shadow-lg filter">
                {initial}
            </span>

            {/* Subtle shine effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
    )
}

export { stringToColor, getGradient, getPattern }
