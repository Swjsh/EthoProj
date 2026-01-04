# EthoScan Stress Test: "Making a Report" with Clean State

**Date:** January 3, 2026
**Test Focus:** User can clear all history, start with 0 tiles, search for a company, generate a report, and see exactly 1 tile appear on home page
**Objective:** Ensure flawless user experience from clean slate to first successful report generation

---

## Executive Summary

This stress test validates the complete workflow of creating a company ethics report from a clean browser state. It ensures that:
- ✅ Users can completely clear all historical data
- ✅ The home page starts with 0 tiles (clean slate)
- ✅ Searching for a company and generating a report works flawlessly
- ✅ Exactly 1 tile appears on the home page after generation
- ✅ No errors, data corruption, or unexpected UI behavior occurs

---

## Test Prerequisites

### System Requirements
- **Browser:** Chrome/Firefox/Safari (latest version)
- **Network:** Stable internet connection (no throttling for baseline test)
- **Environment:** Frontend running on `localhost:3000`, Backend API accessible
- **LLM Provider:** Mock or GROQ (set in environment)

### Clean State Setup
**IMPORTANT:** Before starting this test, you MUST clear all browser data:

```
FOR CHROME:
1. Press Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
2. Select "All time" in the Time range dropdown
3. Check: Cookies and other site data, Cached images and files
4. Uncheck: Everything else
5. Click "Clear data"

FOR FIREFOX:
1. Press Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
2. Select "Everything" in the Time range dropdown
3. Check: Cookies, Cache, Offline Website Data
4. Click "Clear Now"

FOR SAFARI:
1. Menu → Develop → Clear Caches (or Cmd+E)
2. Menu → Safari → Clear History → select "all history"
3. Menu → Safari → Preferences → Privacy → Remove All Website Data
```

---

## Test Workflow

### Phase 1: Verify Clean State (5 min)

#### Test 1.1: Clear All Storage
- [ ] Open DevTools (F12)
- [ ] Go to **Application** tab → **Storage** → **Local Storage**
- [ ] For each domain (localhost:3000), click "Clear All"
- [ ] Check **Session Storage** → Clear All
- [ ] Check **Cookies** → Delete all cookies for localhost:3000
- [ ] Close and reopen DevTools

**Expected Result:**
```
✓ No ethoscan_history in localStorage
✓ No session data present
✓ Application Storage shows empty
```

#### Test 1.2: Navigate to Home Page
- [ ] Go to `http://localhost:3000`
- [ ] Wait for page to fully load (no skeleton loaders visible)
- [ ] Open DevTools → Console → Check for errors

**Expected Result:**
```
✓ No console errors (warnings OK)
✓ Page loads in < 3 seconds
✓ Spline 3D robot scene renders without errors
```

#### Test 1.3: Navigate to Explore (Search) Page
- [ ] Click "Enter EthoScan" button on home page
- [ ] OR navigate to `http://localhost:3000/explore`
- [ ] Wait for page to fully load

**Expected Result:**
```
✓ Header loads with "Corporate Ethics, Illuminated" title
✓ Search bar appears and is interactive (can focus)
✓ Company tiles section shows: "Your Research History" or default grid
✓ 8 placeholder tiles appear (default companies: Patagonia, Tesla, Apple, etc.)
✓ "Reset Session" button visible and clickable
```

---

### Phase 2: Generate First Report (15-20 min)

#### Test 2.1: Search for Test Company
- [ ] Click on the **Search Bar** on the explore page
- [ ] Type: `"Nike"` (use a company we know has complete analysis data)
- [ ] Press **Enter** or click search button
- [ ] Wait for search results (typically 2-5 seconds)

**Expected Result:**
```
✓ Search bar accepts input without errors
✓ Dropdown or redirect shows search results
✓ Nike company result appears in search results
```

#### Test 2.2: Click on Nike Result
- [ ] Click on **Nike** in the search results
- [ ] You'll be navigated to `/company/Nike` page
- [ ] Wait for page to fully load

**Expected Result:**
```
✓ Page navigates without errors
✓ Nike company page loads with hero section
✓ Ethics card visible with:
  - Company name (Nike)
  - Ethical score/rating badge
  - Short summary
  - Ethics tags (e.g., "Labor", "Athletics")
```

#### Test 2.3: Trigger Analysis/Report Generation
- [ ] Look for a button like "Generate Full Report" or "Analyze" on the page
- [ ] Click it to start the analysis process
- [ ] Watch the page during generation (should show loading state)

**Expected Result:**
```
✓ Button click triggers analysis without errors
✓ Loading indicator appears (spinner, skeleton, or toast)
✓ No network errors in DevTools Network tab
✓ API calls are made to:
  - /api/company/Nike/analyze (POST or GET)
  - /api/company/Nike/report (GET)
```

#### Test 2.4: Wait for Report Generation Completion
- [ ] Monitor the page until generation completes
- [ ] Check browser console for any errors
- [ ] Note the time taken (baseline: 10-20 seconds for full analysis)

**Expected Result:**
```
✓ Report generates successfully
✓ No timeout errors
✓ No "Provider error" or "LLM error" messages
✓ Analytics data is saved to backend logs
```

#### Test 2.5: View Generated Report
- [ ] Scroll down to see the full report content
- [ ] Verify the report contains:
  - Company name: Nike
  - Overall rating (should be one of: Positive, Mostly Positive, Mixed, Mostly Negative, Negative)
  - Ethics breakdown (Customers, Workers, Communities, Environment, Governance)
  - Key evidence bullets
  - Sources cited

**Expected Result:**
```
✓ Report displays without layout issues
✓ All sections properly formatted
✓ No missing data or broken elements
✓ Report is readable and professional
```

---

### Phase 3: Verify Tile Creation (10 min)

#### Test 3.1: Navigate Back to Home Page
- [ ] Click **Home** link or navigate to `http://localhost:3000`
- [ ] Wait for page to fully load

**Expected Result:**
```
✓ Page loads without errors
✓ Spline robot scene renders properly
```

#### Test 3.2: Navigate to Explore Page to Check Tiles
- [ ] Click "Enter EthoScan" button OR go to `/explore`
- [ ] Wait for company tiles to load

**Expected Result:**
```
✓ Explore page loads properly
✓ Company tiles section title shows: "Your Research History" (not "Trending Investigations")
```

#### Test 3.3: Verify EXACTLY 1 New Tile for Nike
- [ ] Count the tiles on the page
- [ ] Look for Nike in the first position (most recent)
- [ ] Verify tile content:
  - Company name: Nike
  - Sector: Apparel & Footwear
  - Ethics score visible (number + /100)
  - Rating badge with color coding
  - 2-3 ethics tags visible
  - Description text

**Expected Result:**
```
✓ EXACTLY 1 Nike tile appears (not duplicated)
✓ Nike is in the first position (sorted by recency)
✓ Tile displays all correct information
✓ Other default tiles still appear after Nike (padded to 8 total)
```

#### Test 3.4: Check localStorage Verification
- [ ] Open DevTools → Application → Local Storage → localhost:3000
- [ ] Look for key: `ethoscan_history`
- [ ] Click on it to view the value

**Expected Result:**
```
✓ ethoscan_history exists
✓ Value is a JSON array with at least 1 item
✓ First item in array:
  {
    "name": "Nike",
    "sector": "Apparel & Footwear",
    "score": <number>,
    "rating": "<string>",
    "description": "<string>",
    "tags": [<array>],
    "domain": "nike.com",
    "timestamp": <number>
  }
```

#### Test 3.5: Verify Backend Logs
- [ ] Check `logs/` directory for generated files:
  - `Nike_assessment.json` (or updated if exists)
  - `Nike_context.json`
  - `Nike_verification.json`
  - `Nike_report.md`

**Expected Result:**
```
✓ All 4 files exist for Nike
✓ Files contain valid JSON/markdown data
✓ No truncated or corrupted content
```

---

### Phase 4: User Experience Validation (10 min)

#### Test 4.1: UI/UX Polish
- [ ] [ ] Check for any visual glitches (overlapping text, misaligned elements)
- [ ] [ ] Verify all buttons are clickable and responsive
- [ ] [ ] Check hover states (buttons should have visual feedback)
- [ ] [ ] Verify animations are smooth (no jank)
- [ ] [ ] Check responsive design (resize window to mobile, tablet, desktop)

**Expected Result:**
```
✓ No visual glitches
✓ All interactive elements responsive
✓ Animations smooth at 60fps
✓ Layout adapts properly to screen size
```

#### Test 4.2: Error Handling
- [ ] [ ] Check console for any errors/warnings
- [ ] [ ] Verify no 404 or 500 errors in Network tab
- [ ] [ ] Look for any unhandled promise rejections

**Expected Result:**
```
✓ No critical errors in console
✓ All API requests return 200/201 status
✓ No unhandled promise rejections
```

#### Test 4.3: Performance
- [ ] Open DevTools → Performance tab
- [ ] Record while navigating from Nike report back to explore page
- [ ] Check metrics:
  - Time to Interactive (TTI): < 3 seconds
  - First Contentful Paint (FCP): < 2 seconds
  - Largest Contentful Paint (LCP): < 3 seconds

**Expected Result:**
```
✓ FCP < 2s
✓ LCP < 3s
✓ TTI < 3s
✓ No long tasks (> 50ms)
```

#### Test 4.4: Accessibility
- [ ] Press Tab key multiple times to navigate through page
- [ ] Verify focus outline is visible on all interactive elements
- [ ] Check that form inputs have proper labels
- [ ] Verify color contrast is sufficient (use DevTools or WebAIM checker)

**Expected Result:**
```
✓ All buttons/links are keyboard navigable
✓ Focus indicator clearly visible
✓ No focus traps
✓ Color contrast meets WCAG AA standard
```

---

## Test Results Summary

### Checklist
- [ ] Phase 1: Clean state verified ✓
- [ ] Phase 2: Report generated successfully ✓
- [ ] Phase 3: Exactly 1 tile appears ✓
- [ ] Phase 4: User experience flawless ✓

### Metrics Table

| Metric | Expected | Actual | Status |
|--------|----------|--------|--------|
| Clean state - Storage cleared | Yes | [ ] | ⬜ |
| Home page loads | < 3s | [ ] sec | ⬜ |
| Search functionality | Works | [ ] | ⬜ |
| Report generation time | 10-20s | [ ] sec | ⬜ |
| Tiles count after generation | 1 + padding (8 total) | [ ] | ⬜ |
| localStorage.ethoscan_history has 1 entry | Yes | [ ] | ⬜ |
| Backend files created (4 files) | Yes | [ ] | ⬜ |
| Console errors | 0 | [ ] | ⬜ |
| Network errors | 0 | [ ] | ⬜ |
| Performance: FCP | < 2s | [ ] sec | ⬜ |
| Performance: LCP | < 3s | [ ] sec | ⬜ |
| Performance: TTI | < 3s | [ ] sec | ⬜ |
| Keyboard navigation | Works | [ ] | ⬜ |
| Visual glitches | None | [ ] | ⬜ |

---

## Failure Modes & Troubleshooting

### Failure: Storage not clearing
**Symptom:** Old tiles still appear after "Reset Session"
**Solution:**
1. Clear cookies for localhost:3000 (not just cache)
2. Close browser completely (not just tab)
3. Clear Service Worker: DevTools → Application → Service Workers → Unregister
4. Try incognito/private window

### Failure: Search doesn't work
**Symptom:** Search bar is unresponsive or shows no results
**Solution:**
1. Check backend server is running
2. Check `/api/company/search` endpoint in Network tab
3. Verify company name spelling
4. Try reloading the page
5. Check browser console for errors

### Failure: Report generation hangs
**Symptom:** Loading spinner doesn't complete after 30+ seconds
**Solution:**
1. Check backend logs for errors
2. Verify LLM provider is configured (GROQ_API_KEY set)
3. Try using mock provider: `--provider mock`
4. Check rate limiting (might be hitting limits)
5. Increase timeout in browser (DevTools throttling)

### Failure: Tile doesn't appear after generation
**Symptom:** Report generates but tile doesn't show on explore page
**Solution:**
1. Check localStorage: `ethoscan_history` should have new entry
2. Hard refresh page: Ctrl+Shift+R (or Cmd+Shift+R)
3. Check browser console for errors in company-tiles.tsx
4. Verify fetch request to `/api/company/Nike/summary` succeeds
5. Check that tile data is structured correctly

### Failure: Tile appears but with wrong data
**Symptom:** Tile shows but incorrect name, score, or sector
**Solution:**
1. Check backend API response: `/api/company/Nike/summary`
2. Verify assessment.json file in logs/ is correct
3. Check company name normalization (case sensitivity)
4. Clear cache and localStorage again
5. Regenerate report

---

## Success Criteria

✅ **Test PASSES if:**

1. Browser storage is completely cleared before starting
2. Home page loads with 0 company tiles (only defaults shown)
3. Search for "Nike" returns results without errors
4. Nike report generates within 20 seconds
5. Report displays all required sections properly
6. Navigating back to explore shows exactly 1 Nike tile
7. Nike tile data matches the generated report
8. localStorage.ethoscan_history contains 1 entry for Nike
9. Backend files (assessment, context, verification, report) created
10. No console errors or network failures
11. All performance metrics within threshold
12. Keyboard navigation works
13. Mobile responsive design works
14. No visual glitches or layout issues

✅ **User Experience is FLAWLESS if:**
- Every action completes without errors or confusion
- Loading states are clear and indicate progress
- Animations are smooth and purposeful
- All text is readable with good contrast
- Buttons/links are obvious and clickable
- No unexpected behavior or edge cases
- Page responsiveness is instant/smooth
- Error messages are helpful (if any occur)

---

## Test Execution Log

### Phase 1: Clean State
**Start Time:** [ ]
**End Time:** [ ]
**Duration:** [ ] minutes

**Steps Completed:**
- [ ] 1.1 Storage cleared
- [ ] 1.2 Home page verified
- [ ] 1.3 Explore page verified

**Issues Found:** None / List below
```
[ ]
```

### Phase 2: Report Generation
**Start Time:** [ ]
**End Time:** [ ]
**Duration:** [ ] minutes

**Steps Completed:**
- [ ] 2.1 Search for Nike
- [ ] 2.2 Click Nike result
- [ ] 2.3 Trigger analysis
- [ ] 2.4 Wait for completion
- [ ] 2.5 View report

**Report Quality:**
- Rating: [ ] (Positive/Mixed/Negative)
- Sections Present: [ ] (all 5 ethics areas)
- Sources Cited: [ ] (count: ___)

**Issues Found:** None / List below
```
[ ]
```

### Phase 3: Tile Verification
**Start Time:** [ ]
**End Time:** [ ]
**Duration:** [ ] minutes

**Steps Completed:**
- [ ] 3.1 Navigate to home
- [ ] 3.2 Navigate to explore
- [ ] 3.3 Verify 1 Nike tile
- [ ] 3.4 Check localStorage
- [ ] 3.5 Verify backend logs

**Tile Count:** [ ] (should be 8 total, 1 Nike + 7 defaults)

**Issues Found:** None / List below
```
[ ]
```

### Phase 4: UX Validation
**Start Time:** [ ]
**End Time:** [ ]
**Duration:** [ ] minutes

**Validation Checklist:**
- [ ] 4.1 No visual glitches
- [ ] 4.2 No errors in console
- [ ] 4.3 Performance acceptable
- [ ] 4.4 Keyboard navigation works

**Performance Metrics:**
- FCP: [ ] ms
- LCP: [ ] ms
- TTI: [ ] ms

**Issues Found:** None / List below
```
[ ]
```

---

## Overall Test Result

### PASS / FAIL: [ ]

**Total Issues Found:** [ ]
**Critical Issues:** [ ]
**High Priority Issues:** [ ]
**Medium Priority Issues:** [ ]
**Low Priority Issues:** [ ]

### Tester Notes
```
[Write any observations, insights, or recommendations here]
```

### Sign-off
**Tester Name:** ________________
**Date:** ________________
**Approved By:** ________________

---

## Appendix A: Technical Details

### File Locations
```
Frontend:
- Entry: frontend/app/explore/page.tsx (search page)
- Tiles Component: frontend/components/company-tiles.tsx
- API: frontend/app/api/company/[id]/analyze/route.ts
- API: frontend/app/api/company/[id]/report/route.ts

Backend:
- CLI: src/main.py
- Logs: logs/*.json, logs/*.md

Expected Generated Files for Nike:
- logs/Nike_assessment.json
- logs/Nike_context.json
- logs/Nike_verification.json
- logs/Nike_report.md
```

### Key Code References
- **Tile loading logic:** [company-tiles.tsx:72-127](frontend/components/company-tiles.tsx#L72-L127)
- **localStorage key:** `ethoscan_history`
- **API endpoint for analysis:** `/api/company/[id]/analyze`
- **Storage structure:** Array of objects with `{name, sector, score, rating, description, tags, domain, timestamp}`

### Environment Variables Required
```
GROQ_API_KEY=<your-api-key>  (for real LLM)
# OR use --provider mock for testing
```

---

## Appendix B: Browser DevTools Debugging

### Useful Console Commands

```javascript
// Check localStorage content
JSON.parse(localStorage.getItem('ethoscan_history'))

// Clear everything
localStorage.clear()
sessionStorage.clear()

// Manually add a test entry
localStorage.setItem('ethoscan_history', JSON.stringify([
  {
    name: "Test Company",
    sector: "Testing",
    score: 75,
    rating: "Positive",
    description: "Test",
    tags: ["Test"],
    domain: "test.com",
    timestamp: Date.now()
  }
]))

// Check Service Worker status
navigator.serviceWorker.getRegistrations()
```

### Network Tab Inspection
Check these requests are successful (200 status):
- `GET /api/company/Nike/analyze`
- `GET /api/company/Nike/report`
- `GET /api/company/Nike/summary`
- `POST /api/company/search`

### Performance Profiling
1. DevTools → Performance tab
2. Click "Record"
3. Navigate and perform actions
4. Click "Stop"
5. Analyze flame chart for:
   - Rendering time
   - JavaScript execution time
   - Layout reflows
   - Memory usage

---

## Version Control

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | Jan 3, 2026 | Initial comprehensive stress test guide | EthoScan Team |
| | | | |

---

**Test Document Status:** Ready for Execution
**Last Updated:** January 3, 2026
**Next Review:** After first test execution
