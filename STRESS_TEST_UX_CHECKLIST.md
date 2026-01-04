# EthoScan Stress Test: User Experience Checklist

**Purpose:** Ensure the "Making a Report" workflow is flawless from the user's perspective

---

## 👤 User Journey Map

```
[Clean Browser]
    ↓
[Clear All Data]
    ↓
[Open EthoScan]
    ↓
[See Home Page with 0 tiles*] ← *displays 8 defaults
    ↓
[Click "Enter EthoScan"]
    ↓
[Land on Explore Page]
    ↓
[See Search Bar + 8 Company Tiles]
    ↓
[Search: Type "Nike"]
    ↓
[Select Nike from results]
    ↓
[Load Company Page]
    ↓
[See Ethics Card]
    ↓
[Click "Generate Report"]
    ↓
[Wait for Analysis (10-20 sec)]
    ↓
[View Full Report]
    ↓
[Return to Home/Explore]
    ↓
[See 1 Nike Tile + 7 Defaults]
    ↓
[✅ Test Complete]
```

---

## 1️⃣ Home Page Experience

### Visual Design
- [ ] Logo loads without flickering
- [ ] "Etho" part (warm orange) renders properly
- [ ] "Scan" part (cool blue) renders properly
- [ ] Electric bolt SVG between words is smooth
- [ ] 3D Spline robot scene loads and displays
- [ ] Robot responds to mouse movement
- [ ] Buttons ("Learn How It Works" and "Enter EthoScan") appear correctly
- [ ] Text is readable against background (color contrast ✓)
- [ ] No text overlapping or overflow
- [ ] Bottom gradient fade is visible and smooth
- [ ] Overall page is centered and responsive

### Interactions
- [ ] Hover over left button → robot looks/responds
- [ ] Hover over right button → robot responds differently
- [ ] Left button: Hover glow effect works
- [ ] Right button: Hover glow effect works
- [ ] Mouse tracking effect on robot is smooth (not laggy)
- [ ] Button scale animation works on hover (smooth, not jumpy)
- [ ] Clicking "Learn How It Works" opens onboarding tour
- [ ] Clicking "Enter EthoScan" navigates to `/explore`
- [ ] Navigation feels instant (no lag)

### Loading & Performance
- [ ] Page loads within 3 seconds
- [ ] Spline scene loads within 5 seconds
- [ ] No layout shift after load (CLS = 0)
- [ ] Text appears before Spline scene (progressive enhancement)
- [ ] No skeleton loaders or placeholder content
- [ ] First Contentful Paint (FCP) < 2 seconds
- [ ] Largest Contentful Paint (LCP) < 3 seconds

### Error Handling
- [ ] No console errors on initial load
- [ ] No "Failed to load" messages visible
- [ ] No broken images or missing assets
- [ ] Graceful fallback if Spline doesn't load (still shows text)

---

## 2️⃣ Explore Page - Initial State

### Header & Navigation
- [ ] EthoScan logo visible and clickable (goes home)
- [ ] Navigation menu readable on desktop
- [ ] Navigation responsive on mobile (hamburger menu ✓)
- [ ] Page title "Corporate Ethics, Illuminated" displays correctly
- [ ] Subtitle text readable and inspiring
- [ ] No text overlap or cutoff

### Search Bar Experience
- [ ] Search bar is prominently visible
- [ ] Input field has clear focus state (outline/border)
- [ ] Placeholder text says something helpful (e.g., "Search companies...")
- [ ] Cursor appears when clicking in field
- [ ] Can type without lag (input feels responsive)
- [ ] Search button is visible and clickable
- [ ] Search bar works on mobile (not hidden or cramped)
- [ ] Accessibility: Can tab to search bar
- [ ] Accessibility: Can use keyboard to search (Enter key works)

### Company Tiles Grid
- [ ] Grid displays 8 company tiles initially
- [ ] Section title: "Trending Investigations" or "Your Research History"
- [ ] Subtitle: "Live corporate footprints & ethical impact scores"
- [ ] "Reset Session" button visible in top right
- [ ] Tiles are properly aligned (no gaps or overlapping)
- [ ] Responsive:
  - [ ] 1 column on mobile
  - [ ] 2 columns on tablet
  - [ ] 4 columns on desktop
- [ ] Tiles have consistent height (not misaligned)
- [ ] Tiles load smoothly (no jank or flickering)

### Tile Content (Each Company Card)
- [ ] Company logo loads (top left)
- [ ] Company name visible and readable (bold, large text)
- [ ] Sector/category visible (e.g., "Apparel & Footwear")
- [ ] Ethics score visible (number + "/100" badge)
- [ ] Score badge has correct color:
  - [ ] Green for Positive
  - [ ] Yellow/Amber for Mixed
  - [ ] Red for Negative
- [ ] Short description visible (2-3 lines)
- [ ] Ethics tags visible (3 max per card)
- [ ] No text truncation or overflow
- [ ] Card has subtle border/shadow
- [ ] Card appears clickable (clear CTA)

### Tile Interactions
- [ ] Hover on tile → border color changes
- [ ] Hover on tile → shadow increases
- [ ] Hover on tile → background subtle change
- [ ] Hover on tile → small upward translation (-2px)
- [ ] Arrow icon appears on hover (right side)
- [ ] Animation is smooth and not distracting
- [ ] Click tile → Navigate to company page
- [ ] Navigation happens within 1 second
- [ ] No console errors on hover or click

### Performance
- [ ] Tiles render within 2 seconds
- [ ] No layout shift as tiles load
- [ ] Smooth scrolling through tiles
- [ ] No jank on mobile when hovering
- [ ] Smooth animations at 60fps

---

## 3️⃣ Search Experience

### Typing in Search Bar
- [ ] Can type company name: "Nike"
- [ ] Text appears as you type (no lag)
- [ ] Suggestions appear below search bar (if implemented)
- [ ] Suggestions are relevant and easy to read
- [ ] Suggestions are clickable

### Search Submission
- [ ] Pressing Enter submits search
- [ ] Clicking search button submits
- [ ] Loading indicator appears (spinner/toast)
- [ ] Loading message is clear (e.g., "Searching...")
- [ ] Loading doesn't block the UI (smooth)
- [ ] Search completes within 5 seconds

### Search Results
- [ ] Results display without errors
- [ ] Nike appears in results with correct info
- [ ] Result shows:
  - [ ] Company name: Nike
  - [ ] Small description or context
  - [ ] Clickable/selectable
- [ ] Other related companies don't appear (focused results)
- [ ] Results are ranked by relevance

### Error States (if applicable)
- [ ] Searching for non-existent company shows helpful message
- [ ] No 404 or server error messages
- [ ] Suggestion to "check spelling" or "try different terms"

---

## 4️⃣ Company Page (Nike)

### Page Load
- [ ] Page navigates within 1 second
- [ ] Header loads with company name "Nike"
- [ ] Hero section displays company background/image
- [ ] Ethics card visible below hero
- [ ] No console errors during load
- [ ] All assets load without 404 errors

### Ethics Card Display
- [ ] Company name: "Nike"
- [ ] Overall rating badge visible (color-coded)
- [ ] Overall score visible (number/100)
- [ ] Short summary text visible and readable
- [ ] Ethics breakdown section:
  - [ ] Customers: ✓ rating + summary
  - [ ] Workers: ✓ rating + summary
  - [ ] Communities & Culture: ✓ rating + summary
  - [ ] Environment: ✓ rating + summary
  - [ ] Governance: ✓ rating + summary
- [ ] Key evidence bullets visible (3-5 bullets)
- [ ] Sources section visible with citations
- [ ] No layout shifts or misalignments
- [ ] Text is readable (good font size, contrast)

### Report Generation Button
- [ ] Button is prominent and visible
- [ ] Button text is clear (e.g., "Generate Full Report" or "Analyze")
- [ ] Button has hover effect (color change, scale, etc.)
- [ ] Button appears clickable
- [ ] Accessibility: Can tab to button
- [ ] Accessibility: Can activate with Enter/Space

### Clicking Generate Report
- [ ] Button click registered immediately
- [ ] Loading indicator appears (spinner)
- [ ] Page doesn't freeze or become unresponsive
- [ ] User can scroll while loading
- [ ] Loading message is displayed (e.g., "Analyzing...")
- [ ] No console errors during process

---

## 5️⃣ Report Generation (10-20 seconds)

### During Generation
- [ ] Loading spinner is animated smoothly
- [ ] Text is visible (not stuck at 100%, showing progress)
- [ ] Can still navigate away (don't trap user)
- [ ] No timeout after 30 seconds
- [ ] Network requests visible in DevTools
- [ ] API calls return 200 status (not 500 errors)

### Completion
- [ ] Loading indicator disappears
- [ ] Report content appears smoothly (no flashing)
- [ ] No "Error generating report" message
- [ ] No LLM/API error messages visible
- [ ] Confirmation message (if any) appears

---

## 6️⃣ Generated Report Display

### Report Structure
- [ ] Report title shows: "Nike Company Ethics Report"
- [ ] Date/timestamp visible
- [ ] Report is well-formatted (not wall of text)
- [ ] Sections are clearly separated

### Report Content (Nike)
- [ ] Overall Rating visible (Positive/Mixed/Negative)
- [ ] Confidence level visible (High/Medium/Low)
- [ ] Ethics score visible
- [ ] Headline verdict: clear 1-2 sentence summary
- [ ] Full summary paragraph readable

### Ethics Breakdown
- [ ] 5 sections clearly labeled
- [ ] Each section has:
  - [ ] Rating (Positive/Mixed/Negative)
  - [ ] Detailed explanation (2-3 paragraphs)
  - [ ] Bullet points (if applicable)
- [ ] Sections are in consistent format
- [ ] No duplicate content

### Key Evidence
- [ ] 5-10 bullet points listed
- [ ] Each bullet is specific and sourced
- [ ] Bullets are concise (not too long)
- [ ] Bullets cover multiple ethics areas

### Sources Section
- [ ] Sources listed with:
  - [ ] Title/article name
  - [ ] URL (clickable hyperlinks)
  - [ ] Source tier (e.g., "Government", "Major News")
  - [ ] Publication date (if available)
- [ ] Sources are credible (no spam or low-quality sites)
- [ ] Can click links to verify information

### Visual Design
- [ ] Proper heading hierarchy (H1, H2, H3)
- [ ] Readable font size (not too small)
- [ ] Good line spacing
- [ ] Proper margins/padding
- [ ] Code blocks/quotes formatted correctly (if any)
- [ ] Tables display properly (if any)
- [ ] Markdown renders correctly (bold, italics, lists)

### Print-Friendly
- [ ] Report can be printed/saved as PDF
- [ ] Layout remains readable on print (colors optional)
- [ ] No UI elements print (just content)

---

## 7️⃣ Navigation Back to Home

### Back Button/Link
- [ ] "Back to Explore" or "Back Home" button visible
- [ ] Button is clickable and obvious
- [ ] Clicking it navigates within 1 second
- [ ] No console errors

### OR Direct Navigation
- [ ] Can click EthoScan logo in header
- [ ] Can click "Home" link in navigation
- [ ] Both navigate correctly without errors

---

## 8️⃣ Verify Tile Appears

### Explore Page Reload
- [ ] Page navigates within 1 second
- [ ] Company tiles section loads
- [ ] Section title changed to: "Your Research History" (was "Trending Investigations")
- [ ] No console errors

### Tile Count & Position
- [ ] EXACTLY 8 tiles visible:
  - [ ] 1 Nike tile in FIRST position
  - [ ] 7 default tiles after (Patagonia, Tesla, Apple, etc.)
- [ ] Nike tile is NOT duplicated
- [ ] Nike tile NOT at bottom
- [ ] Grid layout still responsive

### Nike Tile Verification
- [ ] Company name: "Nike" ✓
- [ ] Sector: "Apparel & Footwear" ✓
- [ ] Score: Shows number (e.g., 65, 72, etc.) ✓
- [ ] Rating: Shows correct badge (color matches score) ✓
- [ ] Description: Matches report summary ✓
- [ ] Tags: Show 2-3 relevant ethics tags ✓
- [ ] Timestamp: Shows as most recent ✓

### Tile Styling
- [ ] Card has border (white/amber accent)
- [ ] Card has shadow effect
- [ ] Logo loads in top left
- [ ] Score badge in top right, properly positioned
- [ ] Text is readable (no overflow)
- [ ] Colors consistent with overall theme
- [ ] Hover effects work smoothly

---

## 9️⃣ Data Integrity

### localStorage Verification
**DevTools → Application → Local Storage → localhost:3000**

- [ ] `ethoscan_history` key exists
- [ ] Value is valid JSON
- [ ] Array contains at least 1 object
- [ ] First object has properties:
  ```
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
- [ ] Timestamp is recent (within last minute)
- [ ] All fields populated (no null/undefined)

### Backend Files
**Check `logs/` directory:**

- [ ] `Nike_assessment.json` exists
  - [ ] Contains: company_name, rating, ethics_breakdown, sources, etc.
  - [ ] Valid JSON (can parse)
  - [ ] Not empty or truncated
- [ ] `Nike_context.json` exists
  - [ ] Contains: search results, scraped content
  - [ ] Valid JSON
  - [ ] Not empty
- [ ] `Nike_verification.json` exists
  - [ ] Contains: verification results for claims
  - [ ] Valid JSON
  - [ ] Not empty
- [ ] `Nike_report.md` exists
  - [ ] Contains: markdown formatted report
  - [ ] Readable format
  - [ ] Not empty or corrupted

---

## 🔟 Browser Console & Network

### Console Tab (F12)
- [ ] No red error messages (warnings OK)
- [ ] No "Uncaught" exceptions
- [ ] No "Failed to load" messages
- [ ] No "CORS" errors
- [ ] No "Undefined" errors
- [ ] Any logs are informative (e.g., "Nike report generated")

### Network Tab (F12)
- [ ] All requests show status 200 (or 304 cached)
- [ ] No 404 (not found) errors
- [ ] No 500 (server error) responses
- [ ] No timeouts (requests hanging)
- [ ] CSS files load properly
- [ ] JavaScript bundles load
- [ ] Images load
- [ ] API requests: `/api/company/Nike/...` return 200

### Timeline/Performance
- [ ] No red/yellow warnings in Performance tab
- [ ] Page renders smoothly (60fps)
- [ ] No "long tasks" (> 50ms)
- [ ] FCP: < 2 seconds ✓
- [ ] LCP: < 3 seconds ✓
- [ ] TTI: < 3 seconds ✓
- [ ] CLS: < 0.1 (no jank) ✓

---

## 1️⃣1️⃣ Responsive Design

### Mobile (375px width)
- [ ] All text readable (no tiny fonts)
- [ ] Search bar full width and usable
- [ ] Company tiles stack into 1 column
- [ ] No horizontal scroll
- [ ] Buttons are large enough to tap (48px+ min)
- [ ] Navigation menu collapses (hamburger)
- [ ] Report is readable (proper line length)

### Tablet (768px width)
- [ ] Company tiles in 2 columns
- [ ] Search bar is full width
- [ ] Text is readable
- [ ] No overflow or cutoff
- [ ] Buttons properly spaced

### Desktop (1920px width)
- [ ] Company tiles in 4 columns
- [ ] Wide layout doesn't break
- [ ] Text line length is readable (not too long)
- [ ] Proper use of whitespace
- [ ] No squished or stretched elements

---

## 1️⃣2️⃣ Accessibility (Keyboard & Screen Reader)

### Keyboard Navigation
- [ ] Can Tab through all interactive elements
- [ ] Focus indicator is visible (outline or border)
- [ ] Can reach search bar with Tab
- [ ] Can submit search with Enter key
- [ ] Can click tiles with Enter/Space
- [ ] Can click buttons with Enter/Space
- [ ] No focus traps (can Tab out of elements)
- [ ] Tab order is logical (left to right, top to bottom)

### Screen Reader (if applicable)
- [ ] Page title is descriptive
- [ ] Images have alt text
- [ ] Links have descriptive text (not "click here")
- [ ] Form inputs have labels
- [ ] Buttons have clear labels
- [ ] Headings are properly marked (H1, H2, etc.)
- [ ] No duplicate or confusing labels

### Color Contrast
- [ ] Text on background: WCAG AA standard (4.5:1 for body text)
- [ ] Buttons are visible (not relying on color alone)
- [ ] Score badges are readable (color + number)
- [ ] Links are obvious (color + underline)

---

## 1️⃣3️⃣ Error Handling & Edge Cases

### Invalid Searches
- [ ] Search for "xyzabc123" (fake company)
- [ ] Should show: "No results found" (helpful message)
- [ ] No 500 error or crash
- [ ] User can try another search

### Network Errors
- [ ] Throttle network to "Slow 3G" in DevTools
- [ ] Repeat test with network simulation
- [ ] Page still loads (with longer wait)
- [ ] Loading indicators show progress
- [ ] Can still complete workflow

### Offline
- [ ] Disconnect internet
- [ ] Navigate to explore page
- [ ] Should show helpful error (not blank page)
- [ ] Reconnect, page should work again

---

## 1️⃣4️⃣ Final User Experience Assessment

### Overall Impression
- [ ] Workflow feels natural and intuitive
- [ ] No confusing steps or unclear actions
- [ ] User always knows what's happening (loading states, feedback)
- [ ] No unexpected errors or crashes
- [ ] Performance feels snappy and responsive
- [ ] Design is polished and professional
- [ ] Visual hierarchy guides user properly

### Specific Questions

**Would a user understand what to do?**
- [ ] Yes - next action is always obvious
- [ ] No - some steps need clarification

**Are there any confusing steps?**
- [ ] No - workflow is clear
- [ ] Yes - list below:
  ```
  [ ]
  ```

**Is the experience enjoyable?**
- [ ] Yes - smooth, delightful, fun
- [ ] Neutral - functional but not special
- [ ] No - frustrating or painful

**Would you use this product?**
- [ ] Yes - would recommend
- [ ] Maybe - needs improvements
- [ ] No - too many issues

**Rate overall UX (1-10):**  _____ / 10

---

## ✅ Sign-Off

**All Checks Passed:** [ ] YES [ ] NO

**Critical Issues Found:** [ ] None [ ] Listed Below

**Issues Found:**
```
1.
2.
3.
```

**Tester:** ________________
**Date:** ________________
**Time Spent:** ______ minutes

**Notes:**
```
[Any additional observations about the user experience]
```

---

**This test should take 20-30 minutes to complete fully.**
**Focus on the user experience, not technical details.**
**If anything feels wrong or confusing, note it!**
