"use client"

import { RatingTile } from "./rating-tile"

interface ExternalRating {
    score?: string | number
    status?: string
    rank?: number
    url?: string
}

interface ExternalRatings {
    cdp_climate?: ExternalRating
    cdp_water?: ExternalRating
    sbti?: ExternalRating
    know_the_chain?: ExternalRating
    chrb?: ExternalRating
    sp_global_esg?: ExternalRating
    b_corp?: ExternalRating
    just_capital?: ExternalRating
}

export function ExternalRatingsGrid({ ratings }: { ratings: ExternalRatings }) {
    const ratingConfigs: Array<any> = [
        {
            label: 'CDP Climate',
            val: ratings.cdp_climate?.score || 'N/A',
            url: ratings.cdp_climate?.url,
            iconType: 'climate',
            description: 'Global environmental disclosure system grading companies A through F on climate action.'
        },
        {
            label: 'CDP Water',
            val: ratings.cdp_water?.score || 'N/A',
            url: ratings.cdp_water?.url,
            iconType: 'water',
            description: 'Independent grading of corporate water stewardship and risk management.'
        },
        {
            label: 'SBTi Status',
            val: ratings.sbti?.status || 'None',
            url: ratings.sbti?.url,
            iconType: 'sbti',
            description: 'Science Based Targets initiative validates corporate carbon reduction commitments.'
        },
        {
            label: 'Forced Labor',
            val: ratings.know_the_chain?.score ? `${ratings.know_the_chain.score}` : '--',
            url: ratings.know_the_chain?.url,
            iconType: 'labor',
            description: 'KnowTheChain benchmarks corporate efforts to address forced labor in supply chains.'
        },
        {
            label: 'Human Rights',
            val: ratings.chrb?.score ? `${ratings.chrb.score}%` : 'N/A',
            url: ratings.chrb?.url,
            iconType: 'human_rights',
            description: 'Corporate Human Rights Benchmark assessment of policy and performance.'
        },
        {
            label: 'S&P ESG',
            val: ratings.sp_global_esg?.score ? `${ratings.sp_global_esg.score}` : '--',
            url: ratings.sp_global_esg?.url,
            iconType: 'esg',
            description: 'Financial-grade ESG score measuring sustainability performance and risk.'
        },
        {
            label: 'B Corp Score',
            val: ratings.b_corp?.score || 'N/A',
            url: ratings.b_corp?.url,
            iconType: 'bcorp',
            description: 'Certified B Corporations are verified for social and environmental performance.'
        },
        {
            label: 'Just Capital',
            val: ratings.just_capital?.rank ? `#${ratings.just_capital.rank}` : '--',
            url: ratings.just_capital?.url,
            iconType: 'just',
            description: 'Rankings of Americas largest companies on issues that matter most to the public.'
        }
    ]

    return (
        <section className="glass-card rounded-[2rem] p-8 border border-white/5 bg-slate-950/20">
            <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                <h3 className="text-base font-black uppercase tracking-[0.3em] text-slate-500 font-display">
                    External Ratings Index
                </h3>
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">
                    Aggregated ESG Metrics
                </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {ratingConfigs.map((rate, idx) => (
                    <RatingTile
                        key={idx}
                        label={rate.label}
                        value={rate.val}
                        url={rate.url}
                        description={rate.description}
                        iconType={rate.iconType}
                    />
                ))}
            </div>
        </section>
    )
}
