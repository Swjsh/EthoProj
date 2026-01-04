# Button Hover State Fix

## Problem
The buttons on the landing page still show a white rectangular background when hovered, which disrupts the "floating in space" effect we're trying to achieve.

## Analysis
After examining the code, I've identified potential causes:

1. The "Ethereal Shine" effect uses `via-white/10` in its gradient, which might be too visible on hover
2. The hover scaling effect (`hover:scale-110`) might be revealing edges or backgrounds
3. The transition effects might be interacting in unexpected ways

## Solution Plan

### 1. Modify the "Learn How It Works" Button

#### Current Implementation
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

    {/* Ethereal Shine - Modified to remove white */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</button>
```

### 2. Modify the "Enter EthoScan" Button

#### Current Implementation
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

    {/* Ethereal Shine - Modified to remove white */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out z-20" />
</Link>
```

## Key Changes

1. **Ethereal Shine Effect**: 
   - Changed `via-white/10` to `via-amber-500/5` for the amber/orange button
   - Changed `via-white/10` to `via-indigo-500/5` for the blue/indigo button
   - This replaces the white color with a very subtle tint that matches each button's color scheme

2. **Opacity Reduction**:
   - Reduced the opacity from 10% to 5% to make the effect more subtle

## Expected Result
The buttons should now maintain their transparent appearance even when hovered, with only the glow effects, scaling, and subtle color-matched shine providing visual feedback. This will create the desired "floating in space" effect without any white rectangular backgrounds appearing.

## Implementation Approach
These changes should be implemented in the Code mode by applying the diff to the frontend/app/page.tsx file.