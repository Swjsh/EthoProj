"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/* ═══════════════════════════════════════════════════════════════════════════
   ETHOSCAN — Home Page (Matching Reference Design)
   ═══════════════════════════════════════════════════════════════════════════ */

// ─── Panel Colors matching the reference image ───
const panelColors = [
  "#ede9fe", // Violet/Lavender - Patagonia
  "#fce7f3", // Pink - Apple  
  "#fef3c7", // Amber/Yellow - Amazon
  "#d1fae5", // Green/Mint - Nike
  "#fce7f3", // Pink - Shein
  "#fef3c7", // Amber - Nestle
  "#d1fae5", // Green - Starbucks
  "#d1fae5", // Green - Tesla
];

// ─── Company Logo Domains ───
const companyDomains: Record<string, string> = {
  "Patagonia": "patagonia.com",
  "Apple": "apple.com",
  "Amazon": "amazon.com",
  "Nike": "nike.com",
  "Shein": "shein.com",
  "Nestle": "nestle.com",
  "Starbucks": "starbucks.com",
  "Tesla": "tesla.com",
};

// ─── Demo Companies ───
const demoCompanies = [
  { name: "Patagonia", category: "Outdoor Apparel", ethicsCategory: "environment" },
  { name: "Apple", category: "Consumer Electronics", ethicsCategory: "labor" },
  { name: "Amazon", category: "E-commerce & Cloud", ethicsCategory: "labor" },
  { name: "Nike", category: "Athletic Apparel", ethicsCategory: "labor" },
  { name: "Shein", category: "Fast Fashion", ethicsCategory: "labor" },
  { name: "Nestle", category: "Food & Beverage", ethicsCategory: "environment" },
  { name: "Starbucks", category: "Coffee & Retail", ethicsCategory: "labor" },
  { name: "Tesla", category: "Automotive & Energy", ethicsCategory: "governance" },
];

// ─── Types ───
interface Company {
  name: string;
  score: number | null;
  category: string;
  ethicsCategory: string;
  colorIndex: number;
  isAnalyzed: boolean;
  isLoading?: boolean;
}

// ─── Score Styling ───
function getScoreStyle(score: number | null) {
  if (score === null) return { color: "#9ca3af", label: "Not Scanned" };
  if (score >= 80) return { color: "#059669", label: "Excellent" };
  if (score >= 60) return { color: "#16a34a", label: "Good" };
  if (score >= 40) return { color: "#ca8a04", label: "Moderate" };
  if (score >= 20) return { color: "#ea580c", label: "Concerning" };
  return { color: "#dc2626", label: "Poor" };
}

// ─── Category Tag Color ───
function getCategoryColor(category: string) {
  switch (category) {
    case "environment": return { bg: "#dcfce7", text: "#15803d", label: "ENVIRONMENT" };
    case "labor": return { bg: "#dbeafe", text: "#1d4ed8", label: "LABOR" };
    case "governance": return { bg: "#fef3c7", text: "#b45309", label: "GOVERNANCE" };
    default: return { bg: "#f3f4f6", text: "#6b7280", label: category.toUpperCase() };
  }
}

// ─── Company Logo Component ───
function CompanyLogo({ name, size = 48 }: { name: string; size?: number }) {
  const [imgError, setImgError] = useState(0);
  const domain = companyDomains[name] || `${name.toLowerCase().replace(/\s+/g, "")}.com`;
  
  const sources = [
    `https://logo.clearbit.com/${domain}`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
  ];

  if (imgError >= sources.length) {
    return (
      <div 
        className="flex items-center justify-center rounded-xl font-bold text-white"
        style={{ 
          width: size, 
          height: size,
          background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
          fontSize: size * 0.4,
        }}
      >
        {name.charAt(0)}
      </div>
    );
  }

  return (
    <img
      src={sources[imgError]}
      alt={`${name} logo`}
      className="object-contain"
      style={{ width: size, height: size }}
      onError={() => setImgError(prev => prev + 1)}
    />
  );
}

// ─── Icons ───
function SearchIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

// ─── Filter Categories ───
const filters = [
  { id: "all", label: "All Companies", icon: "✦" },
  { id: "labor", label: "Labor Rights", icon: "👥" },
  { id: "environment", label: "Environment", icon: "🌱" },
  { id: "governance", label: "Governance", icon: "⚖️" },
];

/* ═══════════════════════════════════════════════════════════════════════════
   HOME COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [companies, setCompanies] = useState<Company[]>(() =>
    demoCompanies.map((company, index) => ({
      ...company,
      score: null,
      colorIndex: index,
      isAnalyzed: false,
      isLoading: true,
    }))
  );

  // ─── Load Scores ───
  useEffect(() => {
    companies.forEach((company) => {
      fetch(`/api/company/${encodeURIComponent(company.name)}/summary`)
        .then((res) => res.json())
        .then((data) => {
          if (data.overall_score !== undefined) {
            setCompanies((prev) =>
              prev.map((c) =>
                c.name === company.name
                  ? { ...c, score: data.overall_score, isAnalyzed: true, isLoading: false }
                  : c
              )
            );
          } else {
            setCompanies((prev) =>
              prev.map((c) => (c.name === company.name ? { ...c, isLoading: false } : c))
            );
          }
        })
        .catch(() => {
          setCompanies((prev) =>
            prev.map((c) => (c.name === company.name ? { ...c, isLoading: false } : c))
          );
        });
    });
  }, []);

  // ─── Search Handler ───
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/company/${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // ─── Filter Companies ───
  const filteredCompanies = companies.filter((company) => {
    if (activeFilter === "all") return true;
    return company.ethicsCategory === activeFilter;
  });

  return (
    <div className="min-h-screen" style={{ background: "#f5f3ff" }}>
      {/* ═══ Main Content ═══ */}
      <main className="w-full px-[5%] lg:px-[8%] xl:px-[12%] py-12 lg:py-16">
        
        {/* ═══ Hero Section ═══ */}
        <header className="text-center mb-8 lg:mb-12">
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold mb-4 lg:mb-6"
            style={{ color: "#1e1b4b", letterSpacing: "-0.02em" }}
          >
            Know what you're <span style={{ color: "#7c3aed" }}>buying into</span>
          </h1>
          
          <p className="text-base sm:text-lg lg:text-xl mb-1" style={{ color: "#6b7280" }}>
            Evidence-based ethics research on any company. Transparent.
          </p>
          <p className="text-base sm:text-lg lg:text-xl mb-8 lg:mb-12" style={{ color: "#6b7280" }}>
            No corporate spin.
          </p>

          {/* ═══ Search Bar - Hero Element ═══ */}
          <form onSubmit={handleSearch} className="flex justify-center mb-8 lg:mb-10">
            <div 
              className="flex items-center gap-4 w-full max-w-3xl px-6 sm:px-8 py-4 sm:py-5 rounded-full"
              style={{
                background: "white",
                border: "2px solid #e5e7eb",
                boxShadow: "0 4px 20px rgba(124, 58, 237, 0.1)",
              }}
            >
              <svg className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0" fill="none" stroke="#9ca3af" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any company..."
                className="flex-1 bg-transparent border-none outline-none text-lg sm:text-xl font-medium"
                style={{ color: "#374151" }}
              />
              <button 
                type="submit" 
                className="px-8 sm:px-10 py-3 sm:py-4 rounded-full font-bold text-white text-base sm:text-lg transition-all hover:scale-105"
                style={{ background: "#7c3aed", boxShadow: "0 4px 14px rgba(124, 58, 237, 0.4)" }}
              >
                Scan
              </button>
            </div>
          </form>

          {/* ═══ Filter Pills ═══ */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 lg:gap-5">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className="px-5 sm:px-7 lg:px-8 py-2.5 sm:py-3 lg:py-4 rounded-full font-semibold text-sm sm:text-base lg:text-lg transition-all hover:scale-105"
                style={{
                  background: activeFilter === filter.id ? "#7c3aed" : "white",
                  color: activeFilter === filter.id ? "white" : "#4b5563",
                  border: "1px solid #e5e7eb",
                  boxShadow: activeFilter === filter.id ? "0 4px 14px rgba(124, 58, 237, 0.3)" : "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                <span className="mr-2">{filter.icon}</span>
                {filter.label}
              </button>
            ))}
          </div>
        </header>

        {/* ═══ Company Grid Section ═══ */}
        <section>
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 mb-6 lg:mb-10">
            <span className="text-sm sm:text-base font-semibold uppercase tracking-wider" style={{ color: "#6b7280" }}>
              Featured Companies · {filteredCompanies.length}
            </span>
            <div className="flex items-center gap-4 sm:gap-6 text-sm sm:text-base" style={{ color: "#9ca3af" }}>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: "#22c55e" }} />
                Verified
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: "#d1d5db" }} />
                Click to scan
              </span>
            </div>
          </div>

          {/* Company Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {filteredCompanies.map((company, index) => {
              const bgColor = panelColors[company.colorIndex % panelColors.length];
              const scoreStyle = getScoreStyle(company.score);
              const categoryStyle = getCategoryColor(company.ethicsCategory);

              return (
                <button
                  key={company.name}
                  onClick={() => router.push(`/company/${encodeURIComponent(company.name)}`)}
                  className="text-left rounded-2xl lg:rounded-3xl overflow-hidden transition-all hover:scale-[1.02] hover:shadow-xl"
                  style={{ background: bgColor }}
                >
                  {/* Top Section: Logo + Name */}
                  <div className="p-4 sm:p-5 lg:p-6 flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl overflow-hidden flex items-center justify-center flex-shrink-0">
                      <CompanyLogo name={company.name} size={64} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base sm:text-lg lg:text-xl truncate" style={{ color: "#1f2937" }}>
                        {company.name}
                      </h3>
                      <p className="text-sm lg:text-base truncate" style={{ color: "#6b7280" }}>
                        {company.category}
                      </p>
                    </div>
                  </div>

                  {/* Score Section */}
                  <div className="px-4 sm:px-5 lg:px-6 pb-3 sm:pb-4">
                    <div className="flex items-baseline gap-2 sm:gap-3">
                      <span 
                        className="text-4xl sm:text-5xl lg:text-6xl font-extrabold"
                        style={{ color: scoreStyle.color }}
                      >
                        {company.score !== null ? company.score : "—"}
                      </span>
                      <div>
                        <div className="text-sm sm:text-base lg:text-lg font-semibold" style={{ color: scoreStyle.color }}>
                          {scoreStyle.label}
                        </div>
                        <div className="text-xs sm:text-sm lg:text-base" style={{ color: "#9ca3af" }}>
                          Ethics Score
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer: Category Tag + Status */}
                  <div className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6 flex items-center justify-between">
                    <span 
                      className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded"
                      style={{ background: categoryStyle.bg, color: categoryStyle.text }}
                    >
                      {categoryStyle.label}
                    </span>
                    <div className="flex items-center gap-2 text-xs sm:text-sm" style={{ color: "#9ca3af" }}>
                      <span>Recently</span>
                      <span 
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full"
                        style={{ background: company.isAnalyzed ? "#22c55e" : "#d1d5db" }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ═══ CTA Section ═══ */}
        <section className="mt-12 lg:mt-20 text-center">
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 lg:mb-4" style={{ color: "#1f2937" }}>
            Don't see your company?
          </h3>
          <p className="text-sm sm:text-base lg:text-lg mb-5 lg:mb-8" style={{ color: "#6b7280" }}>
            Search for any company and we'll generate a comprehensive ethics report.
          </p>
          <button
            onClick={() => document.querySelector("input")?.focus()}
            className="px-8 sm:px-12 py-3 sm:py-4 rounded-full font-bold text-white text-base sm:text-lg transition-all hover:scale-105"
            style={{ background: "#7c3aed", boxShadow: "0 4px 14px rgba(124, 58, 237, 0.4)" }}
          >
            Start Searching
          </button>
        </section>

        {/* ═══ Footer ═══ */}
        <footer className="mt-12 lg:mt-20 pt-6 lg:pt-8 text-center border-t" style={{ borderColor: "rgba(124, 58, 237, 0.1)" }}>
          <p className="text-sm sm:text-base lg:text-lg font-medium mb-2" style={{ color: "#4c1d95" }}>
            EthoScan — Evidence-based corporate ethics intelligence
          </p>
          <p className="text-xs sm:text-sm lg:text-base" style={{ color: "#9ca3af" }}>
            Sources: FTC, SEC, DOJ, OSHA, EPA • ProPublica, AP, Reuters, The Guardian
          </p>
        </footer>
      </main>
    </div>
  );
}
