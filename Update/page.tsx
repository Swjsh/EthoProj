"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/* ═══════════════════════════════════════════════════════════════════════════
   ETHOSCAN — Home Page (MEMORY LEAK FIXES APPLIED)
   ═══════════════════════════════════════════════════════════════════════════ */

// ─── Panel Colors - No mint, more purple pastels ───
const panelColors = [
  "#f3e8ff", // Soft Purple - Patagonia
  "#dbeafe", // Light Blue - Apple  
  "#fed7aa", // Light Orange - Amazon
  "#e0e7ff", // Light Indigo - Nike
  "#fce7f3", // Light Pink - Shein
  "#fef9c3", // Light Yellow - Nestle
  "#e9d5ff", // Light Purple - Starbucks
  "#ede9fe", // Soft Lavender - Tesla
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

  const handleError = () => {
    setImgError(prev => Math.min(prev + 1, sources.length));
  };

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
    <div 
      className="relative flex items-center justify-center rounded-lg"
      style={{
        width: size,
        height: size
      }}
    >
      <div 
        className="absolute inset-1 rounded-lg"
        style={{
          background: "#ffffff",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
        }}
      />
      <img
        src={sources[imgError]}
        alt={`${name} logo`}
        className="relative z-10"
        style={{ 
          width: size * 0.75,
          height: size * 0.75,
          objectFit: "contain",
          maxWidth: "100%",
          maxHeight: "100%"
        }}
        onError={handleError}
        loading="lazy"
      />
    </div>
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
  { id: "all", label: "All Companies", icon: "🏢" },
  { id: "labor", label: "Labor Rights", icon: "👥" },
  { id: "environment", label: "Environment", icon: "🌱" },
  { id: "governance", label: "Governance", icon: "⚖️" },
];

/* ═══════════════════════════════════════════════════════════════════════════
   HOME COMPONENT - MEMORY LEAK FIXES APPLIED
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

  // ═══════════════════════════════════════════════════════════════════════════
  // MEMORY LEAK FIX: AbortController for all parallel fetches
  // ═══════════════════════════════════════════════════════════════════════════
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Create a single AbortController for all fetches
    const controller = new AbortController();
    abortControllerRef.current = controller;
    
    // Track if component is still mounted
    let isMounted = true;
    
    // Fetch scores for all companies with proper cleanup
    const fetchAllScores = async () => {
      const fetchPromises = demoCompanies.map(async (company) => {
        try {
          const res = await fetch(
            `/api/company/${encodeURIComponent(company.name)}/summary`,
            { signal: controller.signal }
          );
          
          if (!isMounted || controller.signal.aborted) return;
          
          if (res.ok) {
            const data = await res.json();
            
            if (!isMounted || controller.signal.aborted) return;
            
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
          } else {
            if (!isMounted || controller.signal.aborted) return;
            setCompanies((prev) =>
              prev.map((c) => (c.name === company.name ? { ...c, isLoading: false } : c))
            );
          }
        } catch (e) {
          // Ignore abort errors
          if (e instanceof Error && e.name === 'AbortError') return;
          
          if (!isMounted) return;
          setCompanies((prev) =>
            prev.map((c) => (c.name === company.name ? { ...c, isLoading: false } : c))
          );
        }
      });
      
      // Wait for all fetches to complete (or be aborted)
      await Promise.allSettled(fetchPromises);
    };
    
    fetchAllScores();
    
    // CRITICAL: Cleanup function to abort all pending fetches
    return () => {
      isMounted = false;
      controller.abort();
      abortControllerRef.current = null;
    };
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
    <div className="min-h-screen" style={{ background: "#0F172A" }}>
      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 1: HERO / SEARCH AREA - Centered to match tiles
          ═══════════════════════════════════════════════════════════════════ */}
      <section className="w-full pt-10 sm:pt-12 lg:pt-16 pb-8">
        <div className="company-grid-container text-center flex flex-col items-center">
          {/* Hero Title with Logo Icon to the right */}
          <div className="flex items-center justify-center gap-4 mb-3">
            <h1 
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
              style={{ color: "#ffffff", lineHeight: 1.1 }}
            >
              EthoScan
            </h1>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" }}>
              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          {/* Subtitle */}
          <p className="text-base sm:text-lg mb-1 font-medium" style={{ color: "#e2e8f0" }}>
            Know the truth behind the brands you support
          </p>
          <p className="text-sm sm:text-base mb-8 font-semibold" style={{ color: "#94a3b8" }}>
            Ethics scores based on labor practices, environmental impact, legal history, IP integrity & employee treatment
          </p>

          {/* ═══ SEARCH BAR - Security Ops Command Center ═══ */}
          <div className="mb-12 mt-8" style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <form onSubmit={handleSearch} style={{ width: '100%', maxWidth: '650px', position: 'relative' }}>
              <div 
                className="relative"
                style={{
                  background: '#1A1A1A',
                  borderRadius: '50px',
                  border: '1px solid #64748b',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(59, 130, 246, 0.1)',
                  padding: '4px',
                  minHeight: '64px'
                }}
              >
                <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-10" style={{ color: "#94a3b8" }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any company..."
                  className="w-full border-0 outline-none bg-transparent"
                  style={{ 
                    paddingLeft: '48px',
                    paddingRight: '140px',
                    paddingTop: '18px',
                    paddingBottom: '18px',
                    color: "#ffffff",
                    fontSize: "16px",
                    fontWeight: '500'
                  }}
                />
                <button 
                  type="submit" 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 font-bold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
                  style={{ 
                    background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    borderRadius: '50px',
                    padding: '12px 32px',
                    fontSize: "16px",
                    fontWeight: '700',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)',
                    minWidth: '100px'
                  }}
                >
                  Scan
                </button>
              </div>
            </form>
          </div>

          {/* ═══ FILTER BUTTONS - Security Command Controls ═══ */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className="flex items-center gap-3 px-6 py-3 rounded-full font-bold text-sm transition-all duration-200 hover:scale-105"
                style={{
                  background: activeFilter === filter.id 
                    ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                    : "rgba(255, 255, 255, 0.05)",
                  color: activeFilter === filter.id ? "#ffffff" : "#94a3b8",
                  border: activeFilter === filter.id 
                    ? "1px solid #3b82f6" 
                    : "1px solid #334155",
                  backdropFilter: "blur(20px)",
                  boxShadow: activeFilter === filter.id 
                    ? "0 4px 16px rgba(59, 130, 246, 0.3)" 
                    : "0 4px 16px rgba(0, 0, 0, 0.2)"
                }}
              >
                <span style={{ fontSize: "16px" }}>{filter.icon}</span>
                <span>{filter.label}</span>
              </button>
            ))}
          </div>
          
          {/* Featured Companies Label */}
          <div className="text-center mb-2">
            <span className="text-sm font-medium" style={{ color: "#94a3b8" }}>
              FEATURED COMPANIES • {filteredCompanies.length}
            </span>
            <div className="flex items-center justify-center gap-4 mt-2 text-sm" style={{ color: "#64748b" }}>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: "#22c55e" }} />
                Verified
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: "#64748b" }} />
                Click to scan
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 2: COMPANY TILES GRID - Responsive Centered Design
          ═══════════════════════════════════════════════════════════════════ */}
      <section className="w-full py-8 sm:py-12">
        <div className="company-grid-container">
          {/* Responsive Auto-Fit Grid */}
          <div className="company-grid">
            {filteredCompanies.map((company) => {
              const scoreStyle = getScoreStyle(company.score);
              const categoryStyle = getCategoryColor(company.ethicsCategory);
              
              return (
                <button
                  key={company.name}
                  onClick={() => router.push(`/company/${encodeURIComponent(company.name)}`)}
                  className="text-left transition-all duration-300 ease-out transform hover:scale-[1.02] hover:-translate-y-1 active:scale-[0.98]"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1.5px solid #334155',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    position: 'relative',
                    overflow: 'hidden',
                    width: '100%',
                    minHeight: '300px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
                  }}
                >
                  {/* Header: Logo + Terminal Intel Badge */}
                  <div className="flex items-start justify-between mb-6">
                    <div 
                      className="flex items-center justify-center rounded-lg"
                      style={{
                        width: "80px",
                        height: "80px",
                        background: "rgba(0, 0, 0, 0.2)",
                        border: "1px solid #334155",
                        boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.1)"
                      }}
                    >
                      <CompanyLogo name={company.name} size={64} />
                    </div>
                    {/* Terminal-Style Intel Badge */}
                    <div
                      className="text-technical"
                      style={{
                        padding: "8px 16px",
                        background: "rgba(0, 0, 0, 0.4)",
                        border: `1.5px solid ${company.score !== null ? scoreStyle.color : "#64748b"}`,
                        borderRadius: "4px",
                        color: company.score !== null ? scoreStyle.color : "#94a3b8",
                        fontSize: "14px",
                        fontWeight: "700",
                        letterSpacing: "0.05em",
                        minWidth: "70px",
                        textAlign: "center",
                        fontFamily: "monospace"
                      }}
                    >
                      {company.score !== null ? company.score : "—"}
                    </div>
                  </div>

                  {/* Company Information */}
                  <div>
                    <h3 
                      className="font-black leading-tight mb-2"
                      style={{ 
                        color: "#ffffff", 
                        fontWeight: "900",
                        fontSize: "1.75rem",
                        lineHeight: "1.1"
                      }}
                    >
                      {company.name}
                    </h3>
                    <p 
                      className="font-medium leading-tight mb-6"
                      style={{ 
                        color: "#94a3b8", 
                        fontWeight: "500",
                        fontSize: "1rem",
                        lineHeight: "1.2"
                      }}
                    >
                      {company.category}
                    </p>
                  </div>

                  {/* Footer: Technical Status Pills */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      style={{
                        padding: "6px 12px",
                        background: "rgba(0, 0, 0, 0.3)",
                        border: `1.5px solid ${company.score !== null ? scoreStyle.color : "#64748b"}`,
                        borderRadius: "20px",
                        color: company.score !== null ? scoreStyle.color : "#94a3b8",
                        fontSize: "12px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em"
                      }}
                    >
                      {scoreStyle.label}
                    </span>
                    <span 
                      style={{ 
                        padding: "6px 12px",
                        background: "rgba(0, 0, 0, 0.3)",
                        border: `1.5px solid ${categoryStyle.text}`,
                        borderRadius: "20px",
                        color: categoryStyle.text,
                        fontSize: "12px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em"
                      }}
                    >
                      {categoryStyle.label}
                    </span>
                    <div 
                      className="rounded-full" 
                      style={{ 
                        width: "8px",
                        height: "8px",
                        background: company.isAnalyzed ? "#22c55e" : "#64748b",
                        boxShadow: company.isAnalyzed 
                          ? "0 0 8px rgba(34, 197, 94, 0.6)" 
                          : "none"
                      }} 
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 3: CTA + FOOTER - Centered to match tiles
          ═══════════════════════════════════════════════════════════════════ */}
      <section className="w-full py-10 sm:py-14">
        <div className="company-grid-container text-center">
          {/* CTA */}
          <div className="mb-10 sm:mb-12">
            <h3 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: "#ffffff" }}>
              Don't see your company?
            </h3>
            <p className="text-sm sm:text-base mb-5" style={{ color: "#e2e8f0" }}>
              Search for any company and we'll generate a comprehensive ethics report.
            </p>
            <button
              onClick={() => document.querySelector("input")?.focus()}
              className="px-8 sm:px-10 py-3 sm:py-3.5 rounded-full font-bold text-white text-sm sm:text-base transition-all duration-200 hover:opacity-90 active:scale-95"
              style={{ 
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                boxShadow: "0 4px 16px rgba(59, 130, 246, 0.3)",
                border: "none"
              }}
            >
              Start Searching
            </button>
          </div>

          {/* Footer */}
          <footer className="pt-6 border-t" style={{ borderColor: "#334155" }}>
            <p className="text-sm font-semibold mb-1" style={{ color: "#3b82f6" }}>
              EthoScan — Evidence-based corporate ethics intelligence
            </p>
            <p className="text-xs" style={{ color: "#94a3b8" }}>
              Sources: FTC, SEC, DOJ, OSHA, EPA • ProPublica, AP, Reuters, The Guardian
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
