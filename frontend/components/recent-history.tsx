"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { History, ArrowRight } from "lucide-react"
import Link from "next/link"
import { getScoreStyle } from "@/lib/ethics"
import GlassPanel from "./visuals/GlassPanel"

export function RecentHistory() {
    const { history } = useAuth()

    if (history.length === 0) return null

    return (
        <div className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <GlassPanel
                title={
                    <div className="flex items-center gap-2 text-slate-300">
                        <History className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Recent Investigations</span>
                    </div>
                }
                className="bg-slate-900/40 border-white/5"
            >
                <div className="flex flex-wrap gap-3 pt-2">
                    {history.map((item, idx) => (
                        <Link
                            key={idx}
                            href={`/company/${encodeURIComponent(item.name)}`}
                            className="group flex items-center gap-3 pl-3 pr-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber-500/30 rounded-full transition-all hover:scale-105 active:scale-95"
                        >
                            <div className={`w-1.5 h-1.5 rounded-full ${item.score !== undefined ? (getScoreStyle(item.score).hex === '#10b981' || getScoreStyle(item.score).hex === '#34d399' ? 'bg-emerald-500' :
                                item.score >= 40 ? 'bg-amber-500' : 'bg-rose-500') : 'bg-slate-500'
                                }`} />
                            <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">{item.name}</span>
                            <div className={`text-[10px] font-mono font-black ${item.score !== undefined ? getScoreStyle(item.score).text : 'text-slate-500'} transition-colors`}>
                                {item.score ?? '--'}
                            </div>
                            <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-amber-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                        </Link>
                    ))}
                </div>
            </GlassPanel>
        </div>
    )
}
