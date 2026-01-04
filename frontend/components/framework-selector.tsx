"use client"

import { useState } from "react"
import { Scale, ChevronDown, Check, Users, Leaf, Gavel } from "lucide-react"
import { ETHICAL_FRAMEWORKS, EthicalFramework } from "@/lib/ethics"

interface FrameworkSelectorProps {
    currentFramework: EthicalFramework
    onFrameworkChange: (framework: EthicalFramework) => void
}

export function FrameworkSelector({ currentFramework, onFrameworkChange }: FrameworkSelectorProps) {
    const [isOpen, setIsOpen] = useState(false)

    // Icons for each framework
    const icons = {
        balanced: <Scale className="w-4 h-4" />,
        labor: <Users className="w-4 h-4" />,
        environment: <Leaf className="w-4 h-4" />,
        governance: <Gavel className="w-4 h-4" />
    }

    const currentConfig = ETHICAL_FRAMEWORKS[currentFramework]

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 group/fw transition-all duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            >
                <div className="p-2 rounded-xl bg-slate-800/50 border border-slate-700 group-hover/fw:border-amber-500/30 transition-colors">
                    <span className="text-amber-500">
                        {icons[currentFramework]}
                    </span>
                </div>
                <div className="flex flex-col items-start">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Ethical Lens</span>
                    <span className="text-xs font-bold text-slate-200 group-hover/fw:text-amber-400 transition-colors flex items-center gap-1">
                        {currentConfig.label}
                        <ChevronDown className="w-3 h-3 text-slate-600 group-hover/fw:text-amber-500" />
                    </span>
                </div>
            </button>

            {isOpen && (
                <div className="absolute top-full mt-4 right-0 w-[320px] bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 z-[100] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.1)] animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-right">
                    <div className="px-3 py-2 border-b border-white/5 mb-2 flex items-center justify-between">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Priority</span>
                        <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                            <ChevronDown className="w-4 h-4 rotate-180" />
                        </button>
                    </div>

                    <div className="space-y-1">
                        {(Object.keys(ETHICAL_FRAMEWORKS) as EthicalFramework[]).map((key) => {
                            const config = ETHICAL_FRAMEWORKS[key]
                            const isSelected = currentFramework === key

                            return (
                                <button
                                    key={key}
                                    onClick={() => {
                                        onFrameworkChange(key)
                                        setIsOpen(false)
                                    }}
                                    className={`
                                        w-full flex items-start gap-3 p-3 rounded-xl transition-all border text-left
                                        ${isSelected
                                            ? "bg-amber-500/10 border-amber-500/30 ring-1 ring-amber-500/10"
                                            : "bg-transparent border-transparent hover:bg-white/5"}
                                    `}
                                >
                                    <div className={`mt-0.5 ${isSelected ? "text-amber-500" : "text-slate-500"}`}>
                                        {icons[key]}
                                    </div>
                                    <div>
                                        <div className={`text-sm font-bold ${isSelected ? "text-amber-200" : "text-slate-300"}`}>
                                            {config.label}
                                        </div>
                                        <div className="text-[10px] text-slate-500 leading-tight mt-0.5">
                                            {config.description}
                                        </div>
                                    </div>
                                    {isSelected && <Check className="w-4 h-4 text-emerald-500 ml-auto self-center" />}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
