"use client"

import { useState, useMemo, useCallback } from "react"

interface CompanyLogoProps {
    companyName: string
    className?: string
    size?: "sm" | "md" | "lg"
}

// Map company names to their domains for logo lookup
const knownDomains: Record<string, string> = {
    "patagonia": "patagonia.com",
    "tesla": "tesla.com",
    "nike": "nike.com",
    "starbucks": "starbucks.com",
    "amazon": "amazon.com",
    "walmart": "walmart.com",
    "apple": "apple.com",
    "nestle": "nestle.com",
    "google": "google.com",
    "microsoft": "microsoft.com",
    "meta": "meta.com",
    "facebook": "facebook.com",
    "twitter": "twitter.com",
    "x": "x.com",
    "coca-cola": "coca-cola.com",
    "pepsi": "pepsi.com",
    "mcdonald's": "mcdonalds.com",
    "mcdonalds": "mcdonalds.com",
    "disney": "disney.com",
    "shell": "shell.com",
    "exxon": "exxonmobil.com",
    "chevron": "chevron.com",
    "bp": "bp.com",
    "volkswagen": "vw.com",
    "toyota": "toyota.com",
    "ford": "ford.com",
    "general motors": "gm.com",
    "gm": "gm.com",
    "samsung": "samsung.com",
    "sony": "sony.com",
    "lg": "lg.com",
    "adidas": "adidas.com",
    "unilever": "unilever.com",
    "procter & gamble": "pg.com",
    "johnson & johnson": "jnj.com",
    "pfizer": "pfizer.com",
    "moderna": "modernatx.com",
    "uber": "uber.com",
    "lyft": "lyft.com",
    "airbnb": "airbnb.com",
    "netflix": "netflix.com",
    "spotify": "spotify.com",
    "exxonmobil": "exxonmobil.com",
    "ugg": "ugg.com",
    "lowes": "lowes.com",
    "sephora": "sephora.com",
}

// Get domain for a company name
function getDomain(companyName: string): string {
    const normalized = companyName.toLowerCase().trim()

    // Check known domains first
    if (knownDomains[normalized]) {
        return knownDomains[normalized]
    }

    // Fallback: guess domain from company name
    const cleaned = normalized
        .replace(/[^a-z0-9]/g, "") // Remove special chars
    return `${cleaned}.com`
}

// Multiple logo sources with fallbacks
function getLogoUrls(domain: string): string[] {
    return [
        // Clearbit (best for transparent logos)
        `https://logo.clearbit.com/${domain}`,
        // DuckDuckGo icons (good fallback)
        `https://icons.duckduckgo.com/ip3/${domain}.ico`,
        // Google's favicon service (failsafe, but often has white backgrounds)
        `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    ]
}

const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-14 h-14",
    lg: "w-20 h-20",
}

export function CompanyLogo({ companyName, className = "", size = "md" }: CompanyLogoProps) {
    const [currentUrlIndex, setCurrentUrlIndex] = useState(0)
    const [failed, setFailed] = useState(false)

    // Memoize domain and URLs to prevent re-creation on each render
    const domain = useMemo(() => getDomain(companyName), [companyName])
    const logoUrls = useMemo(() => getLogoUrls(domain), [domain])

    // useCallback to prevent error handler from causing re-renders
    const handleError = useCallback(() => {
        setCurrentUrlIndex(prev => {
            if (prev < logoUrls.length - 1) {
                return prev + 1
            } else {
                setFailed(true)
                return prev
            }
        })
    }, [logoUrls.length])

    if (failed) {
        // Fallback: show company initial
        return (
            <div
                className={`${sizeClasses[size]} rounded-xl flex items-center justify-center text-2xl font-display font-black bg-amber-500/20 border-2 border-amber-500/40 text-amber-400 ${className}`}
            >
                {companyName.charAt(0).toUpperCase()}
            </div>
        )
    }

    return (
        <div className={`${sizeClasses[size]} rounded-2xl overflow-hidden flex items-center justify-center bg-white/[0.03] border border-white/10 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.8)] group-hover:border-amber-500/30 transition-all duration-500 ${className}`}>
            <img
                src={logoUrls[currentUrlIndex]}
                alt={`${companyName} logo`}
                className="w-[85%] h-[85%] object-contain filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
                onError={handleError}
            />
        </div>
    )
}

export { getDomain, getLogoUrls }
