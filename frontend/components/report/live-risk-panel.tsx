"use client"

import { Info, AlertTriangle, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface RiskMetrics {
    severity_impact: number
    evidence_strength: number
    sector_benchmark?: number
}

export function LiveRiskPanel({ metrics }: { metrics: RiskMetrics }) {
    const getSeverityLabel = (val: number) => {
        if (val >= 4.5) return { label: "Catastrophic", color: "text-rose-600" }
        if (val >= 3.5) return { label: "Severe Risk", color: "text-rose-500" }
        if (val >= 2.5) return { label: "High Risk", color: "text-orange-500" }
        if (val >= 1.5) return { label: "Moderate", color: "text-amber-500" }
        return { label: "Low Impact", color: "text-emerald-500" }
    }

    const getCertaintyLabel = (val: number) => {
        if (val >= 90) return { label: "Near Certain", color: "text-emerald-500" }
        if (val >= 75) return { label: "High Confidence", color: "text-emerald-400" }
        if (val >= 50) return { label: "Moderate", color: "text-amber-400" }
        if (val >= 25) return { label: "Emerging Intel", color: "text-orange-400" }
        return { label: "Speculative", color: "text-slate-500" }
    }

    const severity = getSeverityLabel(metrics.severity_impact)
    const certainty = getCertaintyLabel(metrics.evidence_strength)

    return (
        <div className="glass-card rounded-[2rem] p-8 border border-white/5 bg-slate-950/20 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                <h3 className="flex items-center gap-2 text-base font-black uppercase tracking-[0.3em] text-slate-500 font-display">
                    Live Risk Assessment
                </h3>
                <div className="animate-pulse flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Real-time</span>
                </div>
            </div>

            <div className="space-y-12 flex-1 flex flex-col justify-center">
                {/* Severity Impact */}
                <div className="group relative">
                    <div className="flex justify-between items-end mb-4">
                        <div className="transition-transform duration-300 group-hover:-translate-y-1">
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-2">
                                Impact Severity
                            </div>
                            <div className={cn("text-sm font-black uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-white/5 inline-block", severity.color)}>
                                {severity.label}
                            </div>
                        </div>
                        <div className="text-right transition-transform duration-300 group-hover:-translate-y-1">
                            <span className="text-4xl font-display font-black text-white tracking-tighter">{metrics.severity_impact.toFixed(1)}</span>
                            <span className="text-sm font-bold text-slate-600 ml-1">/ 5.0</span>
                        </div>
                    </div>

                    <div className="relative h-4 w-full bg-slate-900/50 rounded-full overflow-hidden p-[3px] border border-white/5 shadow-inner">
                        <div
                            className="h-full bg-gradient-to-r from-rose-500 via-rose-400 to-rose-600 rounded-full shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all duration-1000 ease-out relative"
                            style={{ width: `${(metrics.severity_impact / 5) * 100}%` }}
                        >
                            {/* Neon Scan Effect */}
                            <div className="absolute inset-0 w-20 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] animate-[scan_2s_infinite] pointer-events-none" />
                        </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                        <Info className="w-3.5 h-3.5 text-amber-500 mt-0.5" />
                        <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                            Calculated based on human rights violations, environmental impact, and verified legal settlements.
                        </p>
                    </div>
                </div>

                {/* Evidence Certainty */}
                <div className="group relative">
                    <div className="flex justify-between items-end mb-4">
                        <div className="transition-transform duration-300 group-hover:-translate-y-1">
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-2">
                                Data Certainty
                            </div>
                            <div className={cn("text-sm font-black uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-white/5 inline-block", certainty.color)}>
                                {certainty.label}
                            </div>
                        </div>
                        <div className="text-right transition-transform duration-300 group-hover:-translate-y-1">
                            <span className="text-4xl font-display font-black text-white tracking-tighter">{metrics.evidence_strength}%</span>
                        </div>
                    </div>

                    <div className="relative h-4 w-full bg-slate-900/50 rounded-full overflow-hidden p-[3px] border border-white/5 shadow-inner">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all duration-1000 ease-out relative"
                            style={{ width: `${metrics.evidence_strength}%` }}
                        >
                            {/* Neon Scan Effect */}
                            <div className="absolute inset-0 w-20 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg] animate-[scan_3s_infinite] pointer-events-none" />
                        </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 mt-0.5" />
                        <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                            Reflects the hierarchy of sources used, prioritizing government records over investigative journalism and community leads.
                        </p>
                    </div>
                </div>
            </div>

            {/* Trust Badge */}
            <div className="mt-8 pt-6 border-t border-white/5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-500/50" />
                </div>
                <div>
                    <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Assessment Quality</div>
                    <div className="text-[11px] font-bold text-slate-400 italic">
                        "Verified across {metrics.evidence_strength > 70 ? 'multiple government &amp; journalism' : 'available primary'} channels."
                    </div>
                </div>
            </div>
        </div>
    )
}
