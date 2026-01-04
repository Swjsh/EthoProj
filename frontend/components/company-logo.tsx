"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"

interface CompanyLogoProps {
    companyName: string
    className?: string
    size?: "sm" | "md" | "lg"
}

// Map of common companies to their brand colors
const BRAND_COLORS: Record<string, { bg: string, text: string }> = {
    "Amazon": { bg: "bg-[#FF9900]", text: "text-black" }, // Amazon Orange
    "Apple": { bg: "bg-[#000000]", text: "text-white" }, // Apple Black
    "Tesla": { bg: "bg-[#cc0000]", text: "text-white" }, // Tesla Red
    "Microsoft": { bg: "bg-[#00A4EF]", text: "text-white" }, // Microsoft Blue
    "Google": { bg: "bg-[#4285F4]", text: "text-white" }, // Google Blue
    "Meta": { bg: "bg-[#0668E1]", text: "text-white" }, // Meta Blue
    "Netflix": { bg: "bg-[#E50914]", text: "text-white" }, // Netflix Red
    "Starbucks": { bg: "bg-[#00704A]", text: "text-white" }, // Starbucks Green
    "Nike": { bg: "bg-[#000000]", text: "text-white" }, // Nike Black
    "Patagonia": { bg: "bg-[#29176E]", text: "text-white" }, // Patagonia Purple/Blue ish
    "Nestle": { bg: "bg-[#643e1d]", text: "text-white" }, // Nestle Brownish
    "Home Depot": { bg: "bg-[#F96302]", text: "text-white" }, // Home Depot Orange
    "Target": { bg: "bg-[#CC0000]", text: "text-white" }, // Target Red
    "Coca-Cola": { bg: "bg-[#F40009]", text: "text-white" },
    "Pepsi": { bg: "bg-[#004B93]", text: "text-white" },
    "Walmart": { bg: "bg-[#0071CE]", text: "text-white" },
    "Disney": { bg: "bg-[#113CCF]", text: "text-white" },
    "McDonald's": { bg: "bg-[#FFC72C]", text: "text-black" },
}

// Generate consistent color from company name (deterministic)
function stringToColor(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    const hue = Math.abs(hash % 360)
    // Darker, more professional saturation/lightness
    return `hsl(${hue}, 60%, 35%)`
}

// Generate gradient based on company name - IMPROVED for less "shiny" look
function getGradient(companyName: string): string {
    // Check if we have a brand color
    const brand = BRAND_COLORS[companyName] || BRAND_COLORS[Object.keys(BRAND_COLORS).find(k => companyName.includes(k)) || ""]

    if (brand) {
        // For branded companies, return just the background class/value logic is handled in component
        // This function is kept for backward compat if needed, but we'll largely bypass it
        return ""
    }

    const color1 = stringToColor(companyName)
    const color2 = stringToColor(companyName + "x")
    return `linear-gradient(135deg, ${color1}, ${color2})`
}

const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-base",
    lg: "w-16 h-16 text-xl",
}

export function CompanyLogo({ companyName, className = "", size = "md" }: CompanyLogoProps) {
    const initial = useMemo(() => companyName.charAt(0).toUpperCase(), [companyName])

    // Check for brand match
    const brandMatch = useMemo(() => {
        return BRAND_COLORS[companyName] ||
            BRAND_COLORS[Object.keys(BRAND_COLORS).find(k => companyName.toLowerCase().includes(k.toLowerCase())) || ""]
    }, [companyName])

    const gradient = useMemo(() => getGradient(companyName), [companyName])

    return (
        <div
            className={cn(
                sizeClasses[size],
                "rounded-lg overflow-hidden flex items-center justify-center font-display font-bold shadow-md relative group transition-all duration-300",
                brandMatch ? `${brandMatch.bg} ${brandMatch.text}` : "text-white",
                className
            )}
            style={!brandMatch ? { background: gradient } : {}}
        >
            {/* Gloss effect - much more subtle now */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-50" />

            {/* Company initial */}
            <span className="relative z-10 drop-shadow-sm">
                {initial}
            </span>
        </div>
    )
}

export { stringToColor, getGradient }
