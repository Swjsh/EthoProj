# Landing Page CSS Updates

## Overview
This document outlines the CSS changes needed to:
1. Remove the white background containers from the "Learn How it works" and "Enter EthoScan" buttons
2. Adjust the vertical position of the sources section

## Button Transparency Modifications

### 1. "Learn How it works" Button (Amber/Orange Theme)

#### Current Implementation (Lines 152-178)
```jsx
<button
    onClick={() => setWalkthroughOpen(true)}
    onMouseEnter={() => handleButtonHover(true)}
    onMouseLeave={() => handleButtonHover(false)}
    className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-extrabold rounded-full transition-all duration-700 hover:scale-110 text-lg lg:text-2xl whitespace-nowrap border border-amber-500/20"
    style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
>
    {/* Nebula Background Layers - with overflow clipping */}
    <div className="absolute inset-0 bg-[#0c0600] rounded-full overflow-hidden">
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_50%_50%,#f59e0b_0%,transparent_60%)] opacity-35 animate-nebula" />
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_20%_80%,#ea580c_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-2s]" />
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_80%_20%,#fbbf24_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-5s]" />
    </div>

    {/* Outer Ethereal Glow */}
    <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(245,158,11,0.4),0_0_100px_rgba(245,158,11,0.2)]" />

    {/* Inner Ethereal Glow */}
    <div className="absolute inset-0 rounded-full border border-amber-400/30 group-hover:border-amber-400/60 transition-colors duration-500" />

    <span className="relative z-10 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
        <span className="text-xl">↑</span> Learn How It Works
    </span>

    {/* Ethereal Shine */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</button>
```

#### Proposed Changes
```jsx
<button
    onClick={() => setWalkthroughOpen(true)}
    onMouseEnter={() => handleButtonHover(true)}
    onMouseLeave={() => handleButtonHover(false)}
    className="group relative px-8 lg:px-12 py-4 lg:py-5 text-white font-extrabold rounded-full transition-all duration-700 hover:scale-110 text-lg lg:text-2xl whitespace-nowrap border border-amber-500/20"
    style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
>
    {/* Nebula Background Layers - with overflow clipping */}
    <div className="absolute inset-0 bg-transparent rounded-full overflow-hidden">
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_50%_50%,#f59e0b_0%,transparent_60%)] opacity-35 animate-nebula" />
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_20%_80%,#ea580c_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-2s]" />
        <div className="absolute -inset-20 bg-[radial-gradient(circle_at_80%_20%,#fbbf24_0%,transparent_50%)] opacity-25 animate-nebula [animation-delay:-5s]" />
    </div>

    {/* Outer Ethereal Glow */}
    <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(245,158,11,0.4),0_0_100px_rgba(245,158,11,0.2)]" />

    {/* Inner Ethereal Glow */}
    <div className="absolute inset-0 rounded-full border border-amber-400/30 group-hover:border-amber-400/60 transition-colors duration-500" />

    <span className="relative z-10 flex items-center gap-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
        <span className="text-xl">↑</span> Learn How It Works
    </span>

    {/* Ethereal Shine */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</button>
```

### 2. "Enter EthoScan" Button (Blue/Indigo Theme)

#### Current Implementation (Lines 202-229)
```jsx
<Link
    href="/explore"
    onMouseEnter={() => handleButtonHover(true)}
    onMouseLeave={() => handleButtonHover(false)}
    className="group relative px-8 lg:px-12 py-4 lg:py-5 bg-black text-white font-bold rounded-full transition-all duration-700 hover:scale-110 flex items-center justify-center gap-3 text-lg lg:text-2xl whitespace-nowrap border border-blue-500/20"
    style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
>
    {/* Nebula Background Layers - Blue/Indigo/Purple - with overflow clipping */}
    <div className="absolute inset-0 bg-[#000212] rounded-full overflow-hidden">
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_50%_50%,#4f46e5_0%,transparent_60%)] opacity-30 animate-nebula" />
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_80%_80%,#7c3aed_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-3s]" />
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_20%_20%,#2563eb_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-6s]" />
    </div>

    {/* Outer Ethereal Glow */}
    <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(79,70,229,0.4),0_0_100px_rgba(79,70,229,0.2)]" />

    {/* Inner Ethereal Glow */}
    <div className="absolute inset-0 rounded-full border border-blue-400/30 group-hover:border-blue-400/60 transition-colors duration-500" />

    <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Enter EthoScan</span>
    <span className="relative z-10 inline-block transition-transform duration-300 group-hover:translate-x-1">
        →
    </span>

    {/* Ethereal Shine */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</Link>
```

#### Proposed Changes
```jsx
<Link
    href="/explore"
    onMouseEnter={() => handleButtonHover(true)}
    onMouseLeave={() => handleButtonHover(false)}
    className="group relative px-8 lg:px-12 py-4 lg:py-5 text-white font-bold rounded-full transition-all duration-700 hover:scale-110 flex items-center justify-center gap-3 text-lg lg:text-2xl whitespace-nowrap border border-blue-500/20"
    style={{ willChange: 'transform', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
>
    {/* Nebula Background Layers - Blue/Indigo/Purple - with overflow clipping */}
    <div className="absolute inset-0 bg-transparent rounded-full overflow-hidden">
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_50%_50%,#4f46e5_0%,transparent_60%)] opacity-30 animate-nebula" />
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_80%_80%,#7c3aed_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-3s]" />
        <div className="absolute -inset-12 bg-[radial-gradient(circle_at_20%_20%,#2563eb_0%,transparent_50%)] opacity-20 animate-nebula [animation-delay:-6s]" />
    </div>

    {/* Outer Ethereal Glow */}
    <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_50px_rgba(79,70,229,0.4),0_0_100px_rgba(79,70,229,0.2)]" />

    {/* Inner Ethereal Glow */}
    <div className="absolute inset-0 rounded-full border border-blue-400/30 group-hover:border-blue-400/60 transition-colors duration-500" />

    <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">Enter EthoScan</span>
    <span className="relative z-10 inline-block transition-transform duration-300 group-hover:translate-x-1">
        →
    </span>

    {/* Ethereal Shine */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</Link>
```

## Sources Section Vertical Position Adjustment

### Current Implementation (Lines 234-260)
```jsx
{/* Trust Badge - Bottom */}
<div className="relative z-10 text-center pb-8 flex flex-col items-center gap-3">
    <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-semibold mb-2">
        Intelligence backed by reputable open data
    </div>
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-4xl px-4 text-sm md:text-base font-medium text-neutral-400">
        <span className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            EPA ECHO
        </span>
        <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            OSHA
        </span>
        <span className="flex items-center gap-2 hover:text-amber-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            OpenSecrets
        </span>
        <span className="flex items-center gap-2 hover:text-red-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Violation Tracker
        </span>
        <span className="flex items-center gap-2 hover:text-purple-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Climate TRACE
        </span>
    </div>
</div>
```

### Proposed Changes
```jsx
{/* Trust Badge - Bottom */}
<div className="relative z-10 text-center pb-8 flex flex-col items-center gap-3 -mt-6">
    <div className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-semibold mb-2">
        Intelligence backed by reputable open data
    </div>
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 max-w-4xl px-4 text-sm md:text-base font-medium text-neutral-400">
        <span className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            EPA ECHO
        </span>
        <span className="flex items-center gap-2 hover:text-blue-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            OSHA
        </span>
        <span className="flex items-center gap-2 hover:text-amber-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            OpenSecrets
        </span>
        <span className="flex items-center gap-2 hover:text-red-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Violation Tracker
        </span>
        <span className="flex items-center gap-2 hover:text-purple-400 transition-colors cursor-help">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Climate TRACE
        </span>
    </div>
</div>
```

## Summary of Changes

1. **Button Transparency**:
   - Removed `bg-black` from both buttons' className
   - Changed the nebula background divs from `bg-[#0c0600]` and `bg-[#000212]` to `bg-transparent`
   - Enhanced text shadow/drop shadow to ensure readability against transparent backgrounds

2. **Sources Section Adjustment**:
   - Added `-mt-6` (negative margin top) to move the section upward
   - This provides enough vertical adjustment to ensure the content is fully visible without disrupting the layout

## Implementation Notes

1. These changes maintain the visual integrity of the buttons while removing the solid background containers
2. The nebula effects and gradients are preserved, creating a floating effect directly on the page background
3. Text readability is maintained with enhanced drop shadows
4. The sources section is adjusted upward to ensure full visibility

## Testing Recommendations

1. Test on various screen sizes to ensure the buttons remain visually appealing
2. Verify that the text remains readable against different background elements
3. Check that the sources section is fully visible and doesn't overlap with other elements
4. Ensure hover effects and animations still work correctly