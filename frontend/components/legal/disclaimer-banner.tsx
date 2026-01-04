"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, X } from "lucide-react"

export function DisclaimerBanner() {
    const [isVisible, setIsVisible] = useState(true)

    if (!isVisible) return null

    return (
        <div className="bg-amber-500/10 border-b border-amber-500/20 backdrop-blur-md relative z-[100]">
            <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4 text-xs md:text-sm">
                <div className="flex items-center gap-2 text-amber-500 font-medium">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <p>
                        <span className="font-bold">PROTOTYPE / DEMO ONLY:</span> EthoScan is a demonstration of AI capabilities.
                        Company scores and ethical ratings are simulated or AI-generated and do not represent definitive fact or financial advice.
                    </p>
                </div>
                <button
                    onClick={() => setIsVisible(false)}
                    className="text-amber-500/60 hover:text-amber-500 transition-colors p-1"
                    aria-label="Dismiss disclaimer"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
