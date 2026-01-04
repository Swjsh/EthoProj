# Spline Robot Integration Guide

This document serves as a reference for integrating 3D Spline scenes into a specific Next.js/React environment, documenting the hurdles overcome to get the robot working reliably.

## 🚀 The Solution (Final Working State)

To get the Spline robot working without "Failed to fetch" or hydration errors, the following configuration is required:

### 1. Local Binary File
**CRITICAL**: Do NOT load the scene from `https://prod.spline.design/...`.
*   **Why?**: Reliability, caching, and CORS issues.
*   **How**: Download the `.splinecode` file and save it to `public/robot_v2.splinecode`.
*   **Gotcha**: PowerShell's `Invoke-WebRequest` and sometimes `curl` (alias) can **corrupt binary files**.
*   **Fix**: Use a Node.js script to download ensure binary integrity.

```javascript
/* download-spline.js (Run with: node download-spline.js) */
const fs = require('fs');
fetch("YOUR_URL")
  .then(res => res.arrayBuffer())
  .then(buffer => fs.writeFileSync('public/robot_v2.splinecode', Buffer.from(buffer)));
```

### 2. File Size Matters
*   We initially downloaded a 328KB file (`genkub_robot.splinecode`) but the scene in `page.tsx` expected a richer scene.
*   **Solution**: We identified the correct remote URL from `page.tsx` (`...kZDD...`) which was ~1.3MB (`robot_v2.splinecode`). Always check the file size matches the expectation (headers > 200KB usually).

### 3. Middleware Exclusion
Next.js middleware intercepts requests. We MUST exclude `.splinecode` files so they are served as static assets.
**File**: `middleware.ts`
```typescript
export const config = {
    matcher: [
        // Exclude .splinecode from middleware processing
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.splinecode$).*)',
    ],
};
```

### 4. Component Implementation (The "Splite" Wrapper)
The React component wrapper requires specific handling to avoid Server-Side Rendering (SSR) issues ("Text content does not match server-rendered HTML").

**File**: `components/ui/splite.tsx`
*   **Requirement A**: `next/dynamic` with `ssr: false`.
*   **Requirement B**: `Suspense` wrapping the inner component.

```typescript
'use client';
import { Suspense } from 'react'; // MUST IMPORT SUSPENSE
import dynamic from 'next/dynamic';

const Spline = dynamic(() => import('@splinetool/react-spline'), {
    ssr: false, // CRITICAL: Disable SSR
});

export function SplineScene({ scene, className, onLoad }: any) {
    return (
        <Suspense fallback={<div className="animate-spin"></div>}>
             <Spline scene={scene} onLoad={onLoad} className={className} />
        </Suspense>
    );
}
```

### 5. Consistently Use Local Path
Ensure ALL components referencing the scene use the local path, not the URL.
*   `app/page.tsx` -> `const ROBOT_SCENE_URL = "/robot_v2.splinecode"`
*   `components/EnhancedOnboardingTour.tsx` -> `const ROBOT_SCENE_URL = "/robot_v2.splinecode"`

---

## 🚧 Hurdles & Troubleshooting Log

1.  **"Failed to Fetch" (Corruption)**
    *   *Symptom*: File existed but scene wouldn't load.
    *   *Cause*: PowerShell corrupted the binary download.
    *   *Fix*: Switched to Node.js `fs.writeFileSync`.

2.  **"Failed to Fetch" (Wrong File/URL)**
    *   *Symptom*: File loaded (200 OK) but scene crashed.
    *   *Cause*: We were using a 300KB file for a component expecting a 1.3MB file (different export IDs).
    *   *Fix*: Downloaded the correct ID (`kZDD...`) as `robot_v2.splinecode`.

3.  **Runtime Error: `new Promise` / Element Type invalid**
    *   *Cause*: Missing `Suspense` boundary when using `React.lazy` or `next/dynamic`.
    *   *Fix*: Added `<Suspense>` wrapper in `splite.tsx`.

4.  **Middleware Blocking**
    *   *Symptom*: 404 or 403 on the .splinecode file.
    *   *Fix*: Added `.*\.splinecode$` to `config.matcher` in `middleware.ts`.
