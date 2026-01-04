"use client"

import { useEffect, useState } from "react"
import { Clock, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"

interface RecentCompany {
    name: string
    timestamp: number
    score?: number
}

export function RecentHistory() {
    const { history } = useAuth()
    const [recentCompanies, setRecentCompanies] = useState<RecentCompany[]>([])

    useEffect(() => {
        if (history) {

            // eslint-disable-next-line react-hooks/set-state-in-effect
            setRecentCompanies(history.slice(0, 5)) // Show last 5
        }
    }, [history])

    if (recentCompanies.length === 0) {
        return null
    }

    return (
        <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-slate-800/50 border border-slate-700">
                    <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Recent History</h3>
                    <p className="text-xs text-slate-500">Your recently viewed companies</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {recentCompanies.map((company, index) => (
                    <Link
                        key={index}
                        href={`/company/${encodeURIComponent(company.name)}`}
                        className="group relative p-4 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/30 hover:bg-white/10 transition-all"
                    >
                        <div className="flex items-start justify-between mb-2">
                            <span className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                                {company.name}
                            </span>
                            {company.score && (
                                <span className={`text-xs font-bold px-2 py-0.5 rounded ${company.score >= 70 ? 'bg-green-500/20 text-green-400' :
                                    company.score >= 40 ? 'bg-amber-500/20 text-amber-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                    {company.score}
                                </span>
                            )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                            {new Date(company.timestamp).toLocaleDateString()}
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
