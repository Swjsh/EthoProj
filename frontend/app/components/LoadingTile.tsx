'use client'

/* ═══════════════════════════════════════════════════════════════════════════
   ETHOSCAN — LoadingTile Component
   Premium shimmer loading state that matches homepage tile dimensions
   ═══════════════════════════════════════════════════════════════════════════ */

interface LoadingTileProps {
  className?: string
}

export default function LoadingTile({ className = '' }: LoadingTileProps) {
  return (
    <div
      className={`text-left ${className}`}
      style={{
        background: '#1e1e1e',
        border: '1px solid #333',
        borderRadius: '16px',
        padding: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        minHeight: '300px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}
    >
      {/* Header: Logo Placeholder + Badge Placeholder */}
      <div className="flex items-start justify-between mb-6">
        <div
          className="flex items-center justify-center rounded-lg animate-pulse"
          style={{
            width: "80px",
            height: "80px",
            background: "#2a2a2a",
            border: "1px solid #333"
          }}
        >
          <div className="w-12 h-12 rounded bg-slate-700 opacity-50" />
        </div>
        {/* Loading Badge */}
        <div
          className="animate-pulse"
          style={{
            padding: "8px 16px",
            background: "#2a2a2a",
            borderRadius: "4px",
            width: "70px",
            height: "36px"
          }}
        />
      </div>

      {/* Company Information Placeholders */}
      <div>
        <div
          className="h-7 rounded mb-2 bg-slate-700 animate-pulse"
          style={{ width: '80%', opacity: 0.5 }}
        />
        <div
          className="h-4 rounded mb-6 bg-slate-700 animate-pulse"
          style={{ width: '65%', opacity: 0.3 }}
        />
      </div>

      {/* Footer: Status Pills Placeholders */}
      <div className="flex items-center gap-3 flex-wrap">
        <div
          className="animate-pulse bg-slate-700 opacity-30"
          style={{
            borderRadius: "20px",
            width: "80px",
            height: "28px"
          }}
        />
        <div
          className="animate-pulse bg-slate-700 opacity-30"
          style={{
            borderRadius: "20px",
            width: "90px",
            height: "28px"
          }}
        />
      </div>
    </div>
  )
}