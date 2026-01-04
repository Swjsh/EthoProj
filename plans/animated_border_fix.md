# Animated Border Fix

## Issue
The animated effect around the right and bottom borders in the AntiGravityParticle component is broken. Based on the image provided, the borders should be visible and animated with a pulsing gradient effect.

## Current Implementation
The current implementation in `frontend/components/visuals/AntiGravityParticle.tsx` has the following code for the animated border effect:

```jsx
{/* Animated border effect */}
<div className="absolute inset-0 z-0 overflow-hidden">
    <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-blue-500/30 to-purple-500/30 animate-pulse"></div>
    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-purple-500/30 animate-pulse"></div>
</div>
```

## Proposed Fix
The issue appears to be that the current implementation only has borders on the right and bottom sides, but they might not be properly visible or animated. To fix this, we need to update the CSS classes to ensure the borders are properly displayed and animated.

Here's the proposed fix:

```jsx
{/* Animated border effect */}
<div className="absolute inset-0 z-0 overflow-hidden">
    <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-blue-500/30 to-purple-500/30 animate-pulse"></div>
    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-purple-500/30 animate-pulse"></div>
    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-purple-500/30 via-blue-500/30 to-transparent animate-pulse"></div>
    <div className="absolute top-0 left-0 w-[1px] h-full bg-gradient-to-b from-purple-500/30 via-blue-500/30 to-transparent animate-pulse"></div>
</div>
```

This adds two additional border elements:
1. A top border with a gradient from purple to blue to transparent
2. A left border with a gradient from purple to blue to transparent

This will create a complete border around the entire component with a pulsing gradient effect.

## Alternative Fix
If the issue is that the animation is not working correctly, we might need to adjust the animation properties. Here's an alternative fix that focuses on enhancing the animation:

```jsx
{/* Animated border effect */}
<div className="absolute inset-0 z-0 overflow-hidden">
    <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-blue-500/40 to-purple-500/40 animate-pulse-slow"></div>
    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/40 to-purple-500/40 animate-pulse-slow"></div>
</div>
```

This increases the opacity of the gradients from 30% to 40% and uses a slower pulse animation (which would need to be defined in the tailwind.config.js file).

## Implementation Steps
1. Switch to Code mode
2. Open the AntiGravityParticle.tsx file
3. Update the animated border effect code with the proposed fix
4. Test the changes to ensure the animation works correctly
5. If needed, adjust the opacity, colors, or animation timing to achieve the desired effect