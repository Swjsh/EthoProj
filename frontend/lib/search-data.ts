import { Globe, Landmark, MessageSquare, Users, Newspaper, Leaf, Shield, BarChart3, type LucideIcon } from "lucide-react"

export type Source = {
    id: string
    label: string
    description?: string
    category: string // This maps to the sub-category ID
    domain?: string
}

export type Category = {
    id: string
    label: string
    description: string
    icon: LucideIcon
    color: string // 'emerald', 'blue', 'pink', 'amber', 'purple', etc.
    bg: string
    text: string
    border: string
}

export type ChannelConfig = {
    id: string
    label: string
    categories: Category[]
    sources: Source[]
    themeColor: string // Main theme color for the channel modal
}

// Re-using the icons from Lucide, but we might needs string keys if we move this to pure JSON later.
// For now, keeping it as a TS file with imports is easiest.

export const CHANNEL_CONFIGS: Record<string, ChannelConfig> = {
    web_search: {
        id: "web_search",
        label: "Web Search",
        themeColor: "blue",
        categories: [
            {
                id: "general",
                label: "General Search",
                description: "Standard search engines",
                icon: Globe,
                color: "blue",
                bg: "bg-blue-500",
                text: "text-blue-500",
                border: "border-blue-500",
            },
            {
                id: "news",
                label: "News Aggregators",
                description: "Real-time news feeds",
                icon: Newspaper,
                color: "purple",
                bg: "bg-purple-500",
                text: "text-purple-500",
                border: "border-purple-500",
            },
        ],
        sources: [
            { id: "google", label: "Google", category: "general", domain: "google.com" },
            { id: "bing", label: "Bing", category: "general", domain: "bing.com" },
            { id: "duckduckgo", label: "DuckDuckGo", category: "general", domain: "duckduckgo.com" },
            { id: "google_news", label: "Google News", category: "news", domain: "news.google.com" },
            { id: "bing_news", label: "Bing News", category: "news", domain: "bing.com/news" },
        ],
    },
    influence_lobbying: {
        id: "influence_lobbying",
        label: "Lobbying & Influence",
        themeColor: "amber",
        categories: [
            {
                id: "us_federal",
                label: "US Federal",
                description: "Senate & House disclosures",
                icon: Landmark,
                color: "amber",
                bg: "bg-amber-500",
                text: "text-amber-500",
                border: "border-amber-500",
            },
            {
                id: "foreign",
                label: "Foreign Influence",
                description: "FARA registrations",
                icon: Globe,
                color: "red",
                bg: "bg-red-500",
                text: "text-red-500",
                border: "border-red-500",
            },
        ],
        sources: [
            { id: "opensecrets", label: "OpenSecrets", category: "us_federal", domain: "opensecrets.org" },
            { id: "senate_lda", label: "Senate LDA", category: "us_federal", domain: "senate.gov" },
            { id: "house_clerk", label: "House Clerk", category: "us_federal", domain: "house.gov" },
            { id: "fara_db", label: "FARA DB", category: "foreign", domain: "justice.gov/nsd-fara" },
        ],
    },
    reddit_community: {
        id: "reddit_community",
        label: "Reddit & Community",
        themeColor: "orange",
        categories: [
            {
                id: "discussions",
                label: "Discussions",
                description: "Subreddit threads & comments",
                icon: MessageSquare,
                color: "orange",
                bg: "bg-orange-500",
                text: "text-orange-500",
                border: "border-orange-500",
            },
            {
                id: "social",
                label: "Social Sentiment",
                description: "Twitter/X & public forums",
                icon: Users,
                color: "sky",
                bg: "bg-sky-500",
                text: "text-sky-500",
                border: "border-sky-500",
            },
        ],
        sources: [
            { id: "reddit_posts", label: "Reddit Posts", category: "discussions", domain: "reddit.com" },
            { id: "reddit_comments", label: "Reddit Comments", category: "discussions", domain: "reddit.com" },
            { id: "hacker_news", label: "Hacker News", category: "discussions", domain: "ycombinator.com" },
            { id: "twitter_search", label: "X / Twitter", category: "social", domain: "twitter.com" },
        ],
    },
    workplace_culture: {
        id: "workplace_culture",
        label: "Workplace Culture",
        themeColor: "pink",
        categories: [
            {
                id: "reviews",
                label: "Employee Reviews",
                description: "Anonymous feedback",
                icon: Users,
                color: "pink",
                bg: "bg-pink-500",
                text: "text-pink-500",
                border: "border-pink-500",
            },
            {
                id: "jobs",
                label: "Job Listings",
                description: "Hiring trends & salary data",
                icon: BarChart3,
                color: "indigo",
                bg: "bg-indigo-500",
                text: "text-indigo-500",
                border: "border-indigo-500",
            },
        ],
        sources: [
            { id: "glassdoor", label: "Glassdoor", category: "reviews", domain: "glassdoor.com" },
            { id: "blind", label: "Blind", category: "reviews", domain: "teamblind.com" },
            { id: "levels_fyi", label: "Levels.fyi", category: "jobs", domain: "levels.fyi" },
            { id: "linkedin_jobs", label: "LinkedIn Jobs", category: "jobs", domain: "linkedin.com" },
            { id: "indeed", label: "Indeed", category: "jobs", domain: "indeed.com" },
        ],
    },
    journalism: {
        id: "journalism",
        label: "Journalism",
        themeColor: "emerald",
        categories: [
            {
                id: "independent",
                label: "Independent Journalism",
                description: "Non-profit investigative organizations",
                icon: Shield,
                color: "emerald",
                bg: "bg-emerald-500",
                text: "text-emerald-500",
                border: "border-emerald-500",
            },
            {
                id: "national",
                label: "News - National",
                description: "Major wire services & outlets",
                icon: Newspaper,
                color: "blue",
                bg: "bg-blue-500",
                text: "text-blue-500",
                border: "border-blue-500",
            },
            {
                id: "business",
                label: "News - Business",
                description: "Financial & business reporting",
                icon: BarChart3,
                color: "pink",
                bg: "bg-pink-500",
                text: "text-pink-500",
                border: "border-pink-500",
            },
        ],
        sources: [
            // Independent
            { id: "propublica", label: "ProPublica", domain: "propublica.org", category: "independent" },
            { id: "intercept", label: "The Intercept", domain: "theintercept.com", category: "independent" },
            { id: "reveal", label: "Reveal", domain: "revealnews.org", category: "independent" },
            { id: "icij", label: "ICIJ", domain: "icij.org", category: "independent" },
            { id: "cij", label: "Cij", domain: "cij.org", category: "independent" },
            // National
            { id: "nytimes", label: "NY Times", domain: "nytimes.com", category: "national" },
            { id: "washpost", label: "Washington Post", domain: "washingtonpost.com", category: "national" },
            { id: "ap", label: "Associated Press", domain: "apnews.com", category: "national" },
            { id: "reuters", label: "Reuters", domain: "reuters.com", category: "national" },
            { id: "bbc", label: "BBC", domain: "bbc.com", category: "national" },
            { id: "guardian_investigates", label: "Guardian Investigative", domain: "theguardian.com", category: "national" },
            { id: "npr", label: "NPR", domain: "npr.org", category: "national" },
            // Business
            { id: "bloomberg", label: "Bloomberg", domain: "bloomberg.com", category: "business" },
            { id: "wsj", label: "WSJ", domain: "wsj.com", category: "business" },
            { id: "cnbc", label: "CNBC", domain: "cnbc.com", category: "business" },
            { id: "forbes", label: "Forbes", domain: "forbes.com", category: "business" },
        ],
    },
    environmental_impact: {
        id: "environmental_impact",
        label: "Environmental Impact",
        themeColor: "lime",
        categories: [
            {
                id: "regulatory",
                label: "Regulatory Data",
                description: "Government emissions data",
                icon: Leaf,
                color: "lime",
                bg: "bg-lime-500",
                text: "text-lime-500",
                border: "border-lime-500",
            },
            {
                id: "reports",
                label: "Corporate Reports",
                description: "Self-reported ESG data",
                icon: BarChart3,
                color: "cyan",
                bg: "bg-cyan-500",
                text: "text-cyan-500",
                border: "border-cyan-500",
            }
        ],
        sources: [
            { id: "epa_echo", label: "EPA ECHO", category: "regulatory", domain: "echo.epa.gov" },
            { id: "climate_trace", label: "Climate TRACE", category: "regulatory", domain: "climatetrace.org" },
            { id: "cdp", label: "CDP Global", category: "reports", domain: "cdp.net" },
            { id: "gri_db", label: "GRI Database", category: "reports", domain: "globalreporting.org" }
        ]
    },
    government: {
        id: "government",
        label: "Government Records",
        themeColor: "cyan",
        categories: [
            {
                id: "enforcement",
                label: "Enforcement",
                description: "Fines & violations",
                icon: Shield,
                color: "red",
                bg: "bg-red-500",
                text: "text-red-500",
                border: "border-red-500",
            },
            {
                id: "filings",
                label: "Filings",
                description: "Financial & legal filings",
                icon: Landmark,
                color: "blue",
                bg: "bg-blue-500",
                text: "text-blue-500",
                border: "border-blue-500",
            }
        ],
        sources: [
            { id: "sec_edgar", label: "SEC EDGAR", category: "filings", domain: "sec.gov" },
            { id: "opencorporates", label: "OpenCorporates", category: "filings", domain: "opencorporates.com" },
            { id: "violation_tracker", label: "Violation Tracker", category: "enforcement", domain: "goodjobsfirst.org" },
            { id: "regulations_gov", label: "Regulations.gov", category: "filings", domain: "regulations.gov" }
        ]
    },
    sector_benchmarking: {
        id: "sector_benchmarking",
        label: "Benchmarking",
        themeColor: "violet",
        categories: [
            {
                id: "financial",
                label: "Financial Market",
                description: "Stock & sector performance",
                icon: BarChart3,
                color: "violet",
                bg: "bg-violet-500",
                text: "text-violet-500",
                border: "border-violet-500",
            },
            {
                id: "market_analysis",
                label: "Market Analysis",
                description: "Expert analysis & forecasts",
                icon: Users,
                color: "fuchsia",
                bg: "bg-fuchsia-500",
                text: "text-fuchsia-500",
                border: "border-fuchsia-500",
            },
            { id: "esg_ratings", label: "ESG & Ethics", description: "Independent Ethical Benchmarks", icon: Shield, color: "emerald", bg: "bg-emerald-500", text: "text-emerald-500", border: "border-emerald-500" },
        ],
        sources: [
            { id: "yahoo_finance", label: "Yahoo Finance", category: "financial", domain: "finance.yahoo.com" },
            { id: "marketwatch", label: "MarketWatch", category: "financial", domain: "marketwatch.com" },
            { id: "wikirate", label: "WikiRate", category: "esg_ratings", domain: "wikirate.org" },
            { id: "knowthechain", label: "KnowTheChain", category: "esg_ratings", domain: "knowthechain.org" },
            { id: "ranking_digital_rights", label: "Ranking Digital Rights", category: "esg_ratings", domain: "rankingdigitalrights.org" },
            { id: "as_you_sow", label: "As You Sow", category: "esg_ratings", domain: "asyousow.org" },
            { id: "statista", label: "Statista", category: "market_analysis", domain: "statista.com" }
        ]
    },
    cybersecurity_privacy: {
        id: "cybersecurity_privacy",
        label: "Security & Privacy",
        themeColor: "blue",
        categories: [
            {
                id: "vuln_databases",
                label: "Vulnerability Databases",
                description: "Official security records",
                icon: Shield,
                color: "blue",
                bg: "bg-blue-500",
                text: "text-blue-500",
                border: "border-blue-500",
            },
            {
                id: "privacy_breaches",
                label: "Privacy & Breaches",
                description: "Data leak & privacy records",
                icon: Users,
                color: "indigo",
                bg: "bg-indigo-500",
                text: "text-indigo-500",
                border: "border-indigo-500",
            }
        ],
        sources: [
            { id: "nist_nvd", label: "NIST NVD", category: "vuln_databases", domain: "nvd.nist.gov" },
            { id: "cve_program", label: "CVE Program", category: "vuln_databases", domain: "cve.org" },
            { id: "openssf", label: "OpenSSF", category: "vuln_databases", domain: "openssf.org" },
            { id: "security_scorecard", label: "SecurityScorecard", category: "vuln_databases", domain: "securityscorecard.com" },
            { id: "krebs_security", label: "Krebs on Security", category: "privacy_breaches", domain: "krebsonsecurity.com" },
            { id: "privacy_rights", label: "Privacy Rights Clearinghouse", category: "privacy_breaches", domain: "privacyrights.org" }
        ]
    },
    supply_chain: {
        id: "supply_chain",
        label: "Supply Chain & Human Rights",
        themeColor: "orange",
        categories: [
            {
                id: "global_labor",
                label: "Global Labor",
                description: "Deep dive into labor practices and modern slavery risks.",
                icon: Users,
                color: "orange",
                bg: "bg-orange-500",
                text: "text-orange-500",
                border: "border-orange-500",
            },
            {
                id: "material_sourcing",
                label: "Material Sourcing",
                description: "Traceability of raw materials and environmental impact of sourcing.",
                icon: Globe,
                color: "amber",
                bg: "bg-amber-500",
                text: "text-amber-500",
                border: "border-amber-500",
            }
        ],
        sources: [
            { id: "open_supply_hub", label: "Open Supply Hub", category: "global_labor", domain: "opensupplyhub.org" },
            { id: "modern_slavery_registry", label: "Modern Slavery Registry", category: "global_labor", domain: "modernslaveryregistry.org" },
            { id: "workers_rights_consortium", label: "Workers Rights Consortium", category: "global_labor", domain: "workersrights.org" },
            { id: "clean_clothes_campaign", label: "Clean Clothes Campaign", category: "global_labor", domain: "cleanclothes.org" },
            { id: "walk_free", label: "Walk Free", category: "global_labor", domain: "walkfree.org" },
            { id: "responsible_minerals", label: "Responsible Minerals Initiative", category: "material_sourcing", domain: "responsiblemineralsinitiative.org" }
        ]
    }
}
