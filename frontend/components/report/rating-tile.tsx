"use client"

import { ExternalLink, Cloud, Droplets, Target, Link as LinkIcon, Users, Diamond, Award, Scale, Info } from "lucide-react"
import { getExternalScoreColor } from "@/lib/ethics"
import { cn } from "@/lib/utils"
import { useState } from "react"

export interface RatingTileProps {
    label: string
    value: string | number
    url?: string
    description: string
    iconType: 'climate' | 'water' | 'sbti' | 'labor' | 'human_rights' | 'esg' | 'bcorp' | 'just'
}

const ICON_MAP = {
    climate: Cloud,
    water: Droplets,
    sbti: Target,
    labor: LinkIcon,
    human_rights: Users,
    esg: Diamond,
    bcorp: Award,
    just: Scale
}

export function RatingTile({ label, value, url, description, iconType }: RatingTileProps) {
    const Icon = ICON_MAP[iconType] || Info
    const [isHovered, setIsHovered] = useState(false)

    // Improved empty state detection
    const isEmpty = !value || value === 'N/A' || value === 'None' || value === '--' || value === '0.0' || value === 0 || value === '0'

    return (
        <div
            className={cn(
                "group relative p-5 rounded-2xl transition-all duration-500 flex flex-col items-center justify-center text-center min-h-[140px] overflow-hidden border",
                isEmpty
                    ? "bg-white/[0.01] border-white/5 opacity-40 grayscale-[0.5]"
                    : "bg-white/[0.03] border-white/10 hover:border-amber-500/40 hover:bg-white/[0.05] shadow-xl hover:shadow-[0_0_30px_rgba(245,158,11,0.1)]"
            )}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Background glow for cards with data */}
            {!isEmpty && (
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 via-transparent to-amber-500/0 group-hover:from-amber-500/[0.03] transition-all duration-700" />
            )}

            {/* MAIN CONTENT CONTAINER - Fades out on hover */}
            <div className={cn(
                "relative z-10 flex flex-col items-center transition-all duration-500 ease-in-out",
                isHovered && !isEmpty ? "opacity-10 scale-95 blur-sm" : "opacity-100 scale-100"
            )}>
                {/* Icon & Label */}
                <div className="flex items-center gap-2 mb-3">
                    <div className={cn(
                        "p-1.5 rounded-lg border transition-colors",
                        isEmpty ? "bg-white/5 border-white/5" : "bg-white/5 border-white/10 group-hover:border-amber-500/30"
                    )}>
                        <Icon className={cn("w-3.5 h-3.5", isEmpty ? "text-slate-600" : "text-slate-400 group-hover:text-amber-500")} />
                    </div>
                    <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em]",
                        isEmpty ? "text-slate-600" : "text-slate-500 group-hover:text-slate-300"
                    )}>{label}</span>
                </div>

                {/* Value */}
                <div className={cn(
                    "font-display font-black leading-tight",
                    value.toString().length > 10 ? "text-sm" : "text-4xl",
                    isEmpty ? "text-slate-800" : getExternalScoreColor(value)
                )}>
                    {isEmpty ? "N/A" : value}
                </div>
            </div>

            {/* HOVER DESCRIPTION OVERLAY - Fades in on hover (only if it has data) */}
            {!isEmpty && (
                <div className={cn(
                    "absolute inset-0 z-20 flex flex-col items-center justify-center p-6 transition-all duration-500 ease-in-out bg-slate-950/80 backdrop-blur-sm",
                    isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
                )}>
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent opacity-50" />
                    <div className="relative z-10 w-1 h-8 bg-amber-500/40 rounded-full mb-4" />
                    <p className="relative z-10 text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-3">Metric Intel</p>
                    <p className="relative z-10 text-[13px] text-white font-medium leading-relaxed tracking-tight">
                        {description}
                    </p>

                    {url && url !== '#' && (
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all group/link"
                            onClick={(e) => e.stopPropagation()}
                        >
                            Verify Record
                            <ExternalLink className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
                        </a>
                    )}
                </div>
            )}

            {/* "EMPTY" INDICATOR */}
            {isEmpty && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.5em] rotate-12 select-none border border-slate-900/50 px-2 py-1">
                        Data Pending
                    </div>
                </div>
            )}
        </div>
    )
}
