"use client"

import React from "react"
import { usePathname } from "next/navigation"

export function UnifiedFooter() {
    return (
        <div className="border-t border-white/10 pt-10 mt-6 max-w-5xl mx-auto w-full">
            <div className="grid md:grid-cols-2 gap-16 px-4">
                <div>
                    <h4 className="text-[10px] font-black text-amber-500/90 uppercase tracking-[0.25em] mb-4">About EthoScan</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                        EthoScan is an independent ethics research tool. We analyze publicly available information
                        to help consumers make informed decisions. We are not affiliated with any company, organization, or brand mentioned.
                        All company logos are generated abstractly and are not official trademarks.
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-black text-amber-500/90 uppercase tracking-[0.25em] mb-4">Important Disclaimers</h4>
                    <ul className="space-y-2">
                        {[
                            "All data is publicly sourced from public records, news, and official sources",
                            "Information may be incomplete, outdated, or inaccurate",
                            "Scores are algorithmic estimates, not professional assessments",
                            "This tool does not provide legal, financial, or professional advice",
                            "Use at your own risk and verify critical information independently"
                        ].map((item, i) => (
                            <li key={i} className="text-[9px] text-slate-500 flex items-start gap-3 leading-tight font-medium">
                                <span className="text-amber-500/40 mt-1 text-[6px]">●</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="mt-12 pt-6 border-t border-white/5 text-center">
                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.25em]">
                    © 2024 EthoScan. All rights reserved. This is a research tool, not a consumer reporting agency.
                </p>
            </div>
        </div>
    )
}

export function LegalDisclaimer() {
    return (
        <UnifiedFooter />
    )
}

export function FooterLegalDisclaimer() {
    const pathname = usePathname()

    // Hide footer on homepage and explore page - they have their own integrated layouts
    if (pathname === "/" || pathname === "/explore") {
        return null
    }

    return (
        <footer className="border-t border-white/10 bg-slate-950/80 backdrop-blur-lg mt-12 w-full">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <UnifiedFooter />
            </div>
        </footer>
    )
}
