"use client"

import React from "react"
import { usePathname } from "next/navigation"

export function LegalDisclaimer() {
    return (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 text-sm text-amber-200/80 backdrop-blur-sm">
            <h3 className="font-bold text-amber-400 mb-2">⚠️ Legal Notice &amp; Disclaimer</h3>
            <ul className="space-y-1 text-xs leading-relaxed">
                <li>• EthoScan is an independent research tool that analyzes publicly available information</li>
                <li>• All company logos are generated abstractly and are not official trademarks</li>
                <li>• We are not affiliated with any company, organization, or brand mentioned</li>
                <li>• Data is sourced from public records, news, and official sources</li>
                <li>• Information may be incomplete, outdated, or inaccurate</li>
                <li>• This tool does not provide legal, financial, or professional advice</li>
                <li>• Use at your own risk and verify critical information independently</li>
            </ul>
        </div>
    )
}

export function FooterLegalDisclaimer() {
    const pathname = usePathname()

    // Hide footer on homepage and explore page - they have their own integrated layouts
    if (pathname === "/" || pathname === "/explore") {
        return null
    }

    return (
        <footer className="border-t border-white/10 bg-slate-950/80 backdrop-blur-lg mt-12">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="grid md:grid-cols-2 gap-8">
                    <div>
                        <h4 className="font-bold text-amber-400 mb-2">About EthoScan</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            EthoScan is an independent ethics research tool. We analyze publicly available information
                            to help consumers make informed decisions. We are not affiliated with any company we analyze.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-bold text-amber-400 mb-2">Important Disclaimers</h4>
                        <ul className="text-xs text-slate-400 space-y-1 leading-relaxed">
                            <li>• All data is publicly sourced and may be incomplete</li>
                            <li>• Company logos are abstract representations, not official trademarks</li>
                            <li>• Scores are algorithmic estimates, not professional assessments</li>
                            <li>• Always verify critical information independently</li>
                            <li>• Use at your own risk - see full terms for details</li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10 mt-6 pt-4 text-center text-xs text-slate-500">
                    <p>© 2024 EthoScan. All rights reserved. This is a research tool, not a consumer reporting agency.</p>
                </div>
            </div>
        </footer>
    )
}