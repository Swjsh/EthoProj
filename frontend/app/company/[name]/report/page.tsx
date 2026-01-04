"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// Icon component
function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const companyName = decodeURIComponent(params.name as string);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState("");

  // ═══════════════════════════════════════════════════════════════════════════
  // MEMORY LEAK FIX: AbortController for fetch cancellation
  // ═══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    // Create AbortController for this fetch
    const controller = new AbortController();
    let isMounted = true;

    const fetchReport = async () => {
      const companyId = companyName.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-');

      try {
        // Handle case where Firebase is not initialized
        if (!db) {
          if (!isMounted) return;
          setError('Report feature requires Firebase configuration. Please check your environment variables.');
          setLoading(false);
          return;
        }

        const docRef = doc(db, 'companies', companyId);
        const docSnap = await getDoc(docRef);

        // Check if component is still mounted before updating state
        if (!isMounted || controller.signal.aborted) return;

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.report_markdown) {
            setReport(data.report_markdown);
          } else {
            setError('Report generation pending or data unavailable.');
          }
        } else {
          setError('Report not found. Please analyze the company first.');
        }
      } catch (err) {
        // Ignore abort errors
        if (err instanceof Error && err.name === 'AbortError') return;

        if (!isMounted) return;

        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    // CRITICAL: Cleanup function to abort fetch on unmount
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [companyName]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="text-center px-10 py-12 rounded-3xl max-w-md mx-4"
          style={{
            background: 'rgba(255,255,255,0.85)',
            border: '1px solid rgba(0,0,0,0.05)',
            boxShadow: '0 4px 24px rgba(100,80,120,0.08)'
          }}
        >
          <div className="flex justify-center mb-6">
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: '#8a8a9a',
                    animation: 'pulse-subtle 1s ease-in-out infinite',
                    animationDelay: `${i * 0.15}s`
                  }}
                />
              ))}
            </div>
          </div>
          <p className="text-sm" style={{ color: '#6a6a7a' }}>Loading report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="text-center px-10 py-12 rounded-3xl max-w-md mx-4"
          style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(0,0,0,0.05)',
            boxShadow: '0 4px 24px rgba(100,80,120,0.08)'
          }}
        >
          <span className="text-5xl mb-6 block">📄</span>
          <h1 className="text-xl font-semibold mb-2" style={{ color: '#1a1a2e' }}>Report Not Found</h1>
          <p className="text-sm mb-6" style={{ color: '#6a6a7a' }}>{error}</p>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm transition-all"
            style={{
              background: '#1a1a2e',
              color: '#ffffff',
              boxShadow: '0 2px 8px rgba(26,26,46,0.15)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <ArrowLeftIcon />
            <span>Back to Summary</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Sticky Header */}
      <header
        className="sticky top-0 z-10"
        style={{
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(0,0,0,0.05)'
        }}
      >
        <div className="container mx-auto px-4 py-3 max-w-3xl flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all"
            style={{
              color: '#4a4a5a',
              background: 'rgba(255,255,255,0.8)',
              border: '1px solid rgba(0,0,0,0.06)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,1)';
              e.currentTarget.style.borderColor = 'rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.8)';
              e.currentTarget.style.borderColor = 'rgba(0,0,0,0.06)';
            }}
          >
            <ArrowLeftIcon />
            <span>Back to Summary</span>
          </button>
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8a8a9a' }}>
            Full Report
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <article
          className="rounded-2xl p-8"
          style={{
            background: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(0,0,0,0.05)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 4px 16px rgba(100,80,120,0.06)'
          }}
        >
          {/* Markdown rendering */}
          {report.split('\n').map((line, i) => {
            if (line.startsWith('# ')) {
              return (
                <h1
                  key={i}
                  className="text-2xl font-semibold mt-0 mb-4"
                  style={{ color: '#1a1a2e', letterSpacing: '-0.02em' }}
                >
                  {line.slice(2)}
                </h1>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h2
                  key={i}
                  className="text-lg font-semibold mt-8 mb-3 pb-2"
                  style={{
                    color: '#1a1a2e',
                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                    letterSpacing: '-0.01em'
                  }}
                >
                  {line.slice(3)}
                </h2>
              );
            }
            if (line.startsWith('### ')) {
              return (
                <h3
                  key={i}
                  className="text-sm font-semibold mt-5 mb-2"
                  style={{ color: '#3d3d50' }}
                >
                  {line.slice(4)}
                </h3>
              );
            }
            if (line.startsWith('- ')) {
              return (
                <li
                  key={i}
                  className="text-sm ml-4 mb-1.5"
                  style={{ color: '#4a4a5a' }}
                >
                  {line.slice(2)}
                </li>
              );
            }
            if (line.startsWith('---')) {
              return (
                <hr
                  key={i}
                  className="my-6"
                  style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.06)' }}
                />
              );
            }
            if (line.trim() === '') {
              return <br key={i} />;
            }
            return (
              <p
                key={i}
                className="text-sm my-2 leading-relaxed"
                style={{ color: '#4a4a5a' }}
              >
                {line}
              </p>
            );
          })}
        </article>

        {/* Footer */}
        <div className="text-center py-8">
          <p className="text-xs" style={{ color: '#8a8a9a' }}>
            EthoScan • Evidence-based corporate ethics intelligence
          </p>
        </div>
      </main>
    </div>
  );
}
