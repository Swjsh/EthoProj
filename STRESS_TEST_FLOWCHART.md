# EthoScan Stress Test: Visual Flowchart & Timeline

---

## 🗺️ Complete User Journey Flowchart

```
┌─────────────────────────────────────────────────────────────────┐
│                    START: CLEAN BROWSER STATE                  │
│                    (All storage cleared)                         │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  1. CLEAR ALL BROWSER DATA   │
        │  ─────────────────────────── │
        │  • Cookies                   │
        │  • localStorage              │
        │  • Session Storage           │
        │  • Cache                     │
        │  • Service Workers           │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  2. NAVIGATE TO ETHOSCAN     │
        │  ─────────────────────────── │
        │  URL: localhost:3000         │
        │  Wait for Spline scene       │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  3. HOME PAGE LOADS          │
        │  ─────────────────────────── │
        │  ✓ Logo renders              │
        │  ✓ Robot scene loads         │
        │  ✓ 2 buttons visible         │
        │  ✓ No errors in console      │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  4. CLICK "ENTER ETHOSCAN"   │
        │  ─────────────────────────── │
        │  Navigate to: /explore       │
        │  Page should load < 3s       │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  5. EXPLORE PAGE DISPLAYS    │
        │  ─────────────────────────── │
        │  ✓ Search bar visible        │
        │  ✓ 8 default tiles shown     │
        │  ✓ Section: "Trending..."    │
        │  ✓ "Reset Session" button    │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  6. SEARCH FOR COMPANY       │
        │  ─────────────────────────── │
        │  • Click search bar          │
        │  • Type: "Nike"              │
        │  • Press Enter or click btn  │
        │  • Wait 2-5 seconds          │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  7. SEARCH RESULTS APPEAR    │
        │  ─────────────────────────── │
        │  ✓ Nike found in results     │
        │  ✓ Dropdown or page nav      │
        │  ✓ No errors                 │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  8. CLICK NIKE RESULT        │
        │  ─────────────────────────── │
        │  Navigate to: /company/Nike  │
        │  Page load time: < 2s        │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  9. NIKE COMPANY PAGE LOADS  │
        │  ─────────────────────────── │
        │  ✓ Hero section visible      │
        │  ✓ Ethics card visible       │
        │  ✓ Company info displayed    │
        │  ✓ "Generate Report" button  │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  10. CLICK "GENERATE REPORT" │
        │  ─────────────────────────── │
        │  Button triggers analysis    │
        │  Loading indicator appears   │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  11. ANALYSIS IN PROGRESS    │
        │  ─────────────────────────── │
        │  ⏳ Spinner visible           │
        │  ⏳ Status message showing    │
        │  ⏳ Duration: 10-20 seconds   │
        │  ⏳ No timeout/errors         │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  12. ANALYSIS COMPLETES      │
        │  ─────────────────────────── │
        │  ✓ Loading ends              │
        │  ✓ No error message          │
        │  ✓ Report content appears    │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  13. REPORT DISPLAYS         │
        │  ─────────────────────────── │
        │  ✓ Title: Nike Ethics Report │
        │  ✓ Overall rating visible    │
        │  ✓ Ethics breakdown (5x)     │
        │  ✓ Key evidence bullets      │
        │  ✓ Sources with links        │
        │  ✓ Professional formatting   │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  14. NAVIGATE BACK HOME      │
        │  ─────────────────────────── │
        │  Click: "Back to Explore" OR │
        │  OR logo OR home link        │
        │  Navigate < 1s               │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  15. EXPLORE PAGE RELOADS    │
        │  ─────────────────────────── │
        │  ✓ Page loads within 2s      │
        │  ✓ Tiles section visible     │
        │  ✓ No console errors         │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  16. VERIFY TILE APPEARS     │
        │  ─────────────────────────── │
        │  ✓ Nike tile visible         │
        │  ✓ Position: FIRST (index 0) │
        │  ✓ Name: Nike                │
        │  ✓ Sector: Apparel & Footwear│
        │  ✓ Score visible (number)    │
        │  ✓ Rating badge (color)      │
        │  ✓ Tags visible (2-3)        │
        │  ✓ No duplicates             │
        │  ✓ Total tiles = 8           │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  17. VERIFY DATA INTEGRITY   │
        │  ─────────────────────────── │
        │  ✓ localStorage has Nike     │
        │  ✓ 4 backend files created   │
        │  ✓ JSON/markdown valid       │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │  18. CHECK USER EXPERIENCE   │
        │  ─────────────────────────── │
        │  ✓ No visual glitches        │
        │  ✓ Smooth animations         │
        │  ✓ Clear loading states      │
        │  ✓ Responsive design works   │
        │  ✓ Keyboard accessible       │
        └──────────────┬───────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ✅ TEST COMPLETE                            │
│              (All steps successful = PASS)                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## ⏱️ Timeline & Duration

### Estimated Time Breakdown

```
┌─────────────────────────────────────────────────────────────┐
│            TOTAL TEST DURATION: 35-45 minutes               │
└─────────────────────────────────────────────────────────────┘

PHASE 1: CLEAN STATE (5 minutes)
├─ Clear browser storage ..................... 2 min
├─ Verify home page loads ................... 1 min
└─ Navigate to explore page ................. 2 min

PHASE 2: REPORT GENERATION (20 minutes)
├─ Search for Nike .......................... 2 min
├─ Navigate to company page ................. 1 min
├─ Click "Generate Report" button ........... 1 min
├─ ⏳ Wait for report generation ........... 15 min ⚠️ LONGEST WAIT
│  (Expected: 10-20 seconds, plus time for reading report)
└─ View and scroll through report ........... 1 min

PHASE 3: TILE VERIFICATION (8 minutes)
├─ Navigate back to explore ................. 1 min
├─ Visually verify Nike tile ............... 2 min
├─ Check localStorage (DevTools) ........... 2 min
├─ Check backend files in logs/ ............ 2 min
└─ Verify data integrity ................... 1 min

PHASE 4: USER EXPERIENCE (8 minutes)
├─ Check console for errors ................ 2 min
├─ Check network tab for failures .......... 2 min
├─ Test mobile responsiveness .............. 2 min
└─ Test keyboard navigation ................ 2 min

FINAL: DOCUMENTATION (4 minutes)
├─ Fill in execution log ................... 2 min
├─ Note any issues ......................... 1 min
└─ Sign off ................................ 1 min

TOTAL: 35-45 minutes
```

### Real-Time Execution Timeline

```
TIME    ACTIVITY                        WHAT YOU'RE LOOKING FOR
────    ────────────────────────────    ──────────────────────────────
00:00   Start test                      ✓ Browser open, storage cleared
00:05   Home page                       ✓ Spline robot loads, buttons visible
00:07   Click "Enter EthoScan"          ✓ Navigate to /explore
00:10   Explore page loaded             ✓ 8 default tiles visible
00:12   Type "Nike" in search           ✓ Input accepts text, no lag
00:14   Press Enter                     ✓ Search results appear within 3s
00:16   Click Nike result               ✓ Navigate to /company/Nike
00:18   Company page loaded             ✓ Ethics card visible
00:20   Click "Generate Report"         ✓ Loading indicator appears
00:22   ⏳ Waiting... (10-20 sec)
00:32   Report appears                  ✓ Ethics breakdown visible
        (actual time: 10-20 sec range)
00:35   Scroll through report           ✓ All sections readable, no errors
00:38   Click back button               ✓ Navigate back to /explore
00:40   Back on explore                 ✓ Tiles loading
00:42   Verify Nike tile                ✓ EXACTLY 1 Nike, position 1
00:44   Check DevTools localStorage     ✓ Nike entry in ethoscan_history
00:46   Check logs/ folder              ✓ 4 files created
00:48   Final verification              ✓ No console errors
        Final documentation & sign-off  ✓ Test marked PASS/FAIL

TOTAL: 35-48 minutes (depending on report generation speed)
```

---

## 🎯 Critical Checkpoints

```
CHECKPOINT 1: Clean State (T = 5 min)
├─ ✓ localStorage empty
├─ ✓ Home page loads
├─ ✓ No console errors
└─ Decision: Can proceed to Phase 2?
   YES ──→ Continue to checkpoint 2
   NO  ──→ Fix storage clearing, restart

CHECKPOINT 2: Search Works (T = 14 min)
├─ ✓ Search bar accepts input
├─ ✓ Nike appears in results
├─ ✓ No network errors (200 status)
└─ Decision: Can proceed to report generation?
   YES ──→ Continue to checkpoint 3
   NO  ──→ Debug search endpoint, restart

CHECKPOINT 3: Report Generates (T = 32 min)
├─ ✓ Loading indicator appears
├─ ✓ Completes within 25 seconds (20 + buffer)
├─ ✓ No API errors (200 status)
├─ ✓ Report content displays
└─ Decision: Did report generate?
   YES ──→ Continue to checkpoint 4
   NO  ──→ Check GROQ_API_KEY, review error logs

CHECKPOINT 4: Tile Verification (T = 42 min)
├─ ✓ Nike tile appears
├─ ✓ Position = 1 (first)
├─ ✓ Count = 8 total (1 Nike + 7 defaults)
├─ ✓ localStorage has Nike entry
├─ ✓ 4 backend files created
└─ Decision: All verified?
   YES ──→ Continue to checkpoint 5
   NO  ──→ Hard refresh, regenerate, check logs

CHECKPOINT 5: UX Validation (T = 48 min)
├─ ✓ No console errors
├─ ✓ No network failures
├─ ✓ Responsive design works
├─ ✓ Keyboard navigation works
└─ Decision: Overall experience acceptable?
   YES ──→ TEST PASSES ✅
   NO  ──→ Document issues, test fails ❌
```

---

## 🔴 Failure Point Recovery

```
IF TEST FAILS AT:                    DO THIS:

Clean State
└─ Storage not cleared
   → Close browser completely
   → Clear cookies AND cache
   → Try incognito/private window
   → Restart from checkpoint 1

Search Phase
└─ Search returns no results
   → Reload page
   → Check backend is running
   → Try different company name
   → Restart from checkpoint 2

Report Generation
└─ Generation times out (> 30s)
   → Check GROQ_API_KEY is set
   → Try --provider mock instead
   → Check rate limiter state
   → Restart from checkpoint 3

Tile Doesn't Appear
└─ After report, no tile visible
   → Hard refresh: Ctrl+Shift+R
   → Check localStorage (DevTools)
   → Check console errors
   → Delete Nike tile, regenerate
   → Restart from checkpoint 4

Data Mismatch
└─ Tile has wrong data
   → Verify backend files are correct
   → Check API response (/api/company/Nike/summary)
   → Clear localStorage
   → Regenerate report
   → Restart from checkpoint 4
```

---

## 📊 Success Metrics at Each Phase

```
PHASE 1 SUCCESS: ✓ Clean State
├─ localStorage is empty: YES ─────────┐
├─ Home page loads < 3s: YES ──────────├─ YES = Proceed
├─ No console errors: YES ─────────────┤
└─ Explore page shows 8 tiles: YES ────┘
   Metric: Page Performance = EXCELLENT

PHASE 2 SUCCESS: ✓ Report Generation
├─ Search works: YES ───────────────┐
├─ Results display: YES ────────────├─ YES = Proceed
├─ Report generates < 20s: YES ─────┤
├─ Report displays: YES ────────────┤
└─ No errors: YES ──────────────────┘
   Metric: Feature Works = FUNCTIONAL

PHASE 3 SUCCESS: ✓ Tile Appears
├─ Nike tile present: YES ──────────┐
├─ Position is first: YES ──────────├─ YES = Proceed
├─ Count is 8: YES ─────────────────┤
├─ Data matches report: YES ────────┤
└─ Backend files exist: YES ────────┘
   Metric: Data Integrity = COMPLETE

PHASE 4 SUCCESS: ✓ User Experience
├─ No console errors: YES ──────────┐
├─ No network errors: YES ──────────├─ YES = PASS
├─ Responsive design: YES ──────────┤
├─ Keyboard nav works: YES ─────────┤
└─ Overall UX rating ≥ 8/10: YES ───┘
   Metric: User Experience = EXCELLENT

OVERALL TEST STATUS: ✅ PASS
```

---

## 🛠️ Debugging Workflow

```
IF SOMETHING GOES WRONG:

Step 1: IDENTIFY WHERE IT FAILED
├─ Which checkpoint? (1, 2, 3, 4, or 5)
├─ What happened? (error message, visual issue, missing element)
└─ When? (phase/time in timeline)

Step 2: CONSULT DOCUMENTATION
├─ STRESS_TEST_QUICK_START.md → Common Issues section
├─ STRESS_TEST_REPORT_CLEAN_STATE.md → Failure Modes section
└─ STRESS_TEST_UX_CHECKLIST.md → Relevant section

Step 3: INVESTIGATE ROOT CAUSE
├─ Open DevTools (F12)
├─ Check Console tab for errors
├─ Check Network tab for failed requests
├─ Check Application tab for storage issues
└─ Review backend logs (logs/ folder)

Step 4: ATTEMPT FIX
├─ Follow recovery steps from flowchart above
├─ Fix the specific issue (e.g., set GROQ_API_KEY)
├─ Clear browser cache/storage if needed
└─ Restart from the failed checkpoint

Step 5: DOCUMENT & REPORT
├─ Note what went wrong
├─ How you fixed it
├─ Whether test now passes
└─ Report findings in test results
```

---

## 📋 Execution Checklist (Print-Friendly)

```
┌─────────────────────────────────────────────────────────────┐
│           ETHOSCAN STRESS TEST - EXECUTION CHECKLIST         │
│                                                              │
│ Tester: ________________    Date: ________________           │
│ Browser: ________________   Duration: ________________       │
└─────────────────────────────────────────────────────────────┘

PHASE 1: CLEAN STATE (5 min)
┌─────────────────────────────────────────────────────────────┐
│ [ ] Step 1: Clear browser storage
│     ├─ [ ] Cookies deleted
│     ├─ [ ] Cache cleared
│     ├─ [ ] localStorage cleared
│     └─ [ ] Session storage cleared
│
│ [ ] Step 2: Navigate to home (localhost:3000)
│     ├─ [ ] Page loads within 3s
│     ├─ [ ] No console errors
│     └─ [ ] Spline robot visible
│
│ [ ] Step 3: Navigate to explore (/explore)
│     ├─ [ ] Page loads within 3s
│     ├─ [ ] Search bar visible
│     ├─ [ ] 8 default tiles visible
│     └─ [ ] No console errors
│
│ Checkpoint 1: ✓ PASS / ✗ FAIL
└─────────────────────────────────────────────────────────────┘

PHASE 2: REPORT GENERATION (20 min)
┌─────────────────────────────────────────────────────────────┐
│ [ ] Step 4: Search for Nike
│     ├─ [ ] Type "Nike" in search
│     ├─ [ ] Press Enter or click search
│     ├─ [ ] Results appear in 3-5s
│     └─ [ ] Nike visible in results
│
│ [ ] Step 5: Navigate to Nike page
│     ├─ [ ] Click Nike result
│     ├─ [ ] Navigate to /company/Nike
│     ├─ [ ] Page loads within 2s
│     └─ [ ] Ethics card visible
│
│ [ ] Step 6: Generate Report
│     ├─ [ ] Click "Generate Report" button
│     ├─ [ ] Loading indicator appears
│     ├─ [ ] Process completes in 10-20s
│     └─ [ ] No error messages
│
│ [ ] Step 7: View Report
│     ├─ [ ] Report displays correctly
│     ├─ [ ] All sections present (5x ethics areas)
│     ├─ [ ] Sources listed
│     └─ [ ] No layout issues
│
│ Checkpoint 2: ✓ PASS / ✗ FAIL
│ Report generation time: _____ seconds
└─────────────────────────────────────────────────────────────┘

PHASE 3: TILE VERIFICATION (8 min)
┌─────────────────────────────────────────────────────────────┐
│ [ ] Step 8: Navigate back to explore
│     ├─ [ ] Click back button or navigate /explore
│     ├─ [ ] Page loads within 2s
│     └─ [ ] No console errors
│
│ [ ] Step 9: Verify Nike tile
│     ├─ [ ] Nike tile is visible
│     ├─ [ ] Position: FIRST (index 0)
│     ├─ [ ] Name: Nike ✓
│     ├─ [ ] Sector: Apparel & Footwear ✓
│     ├─ [ ] Score visible ✓
│     ├─ [ ] Rating badge ✓
│     ├─ [ ] Tags visible ✓
│     └─ [ ] NO DUPLICATES
│
│ [ ] Step 10: Data Integrity
│     ├─ [ ] localStorage has Nike entry
│     ├─ [ ] File 1: Nike_assessment.json ✓
│     ├─ [ ] File 2: Nike_context.json ✓
│     ├─ [ ] File 3: Nike_verification.json ✓
│     └─ [ ] File 4: Nike_report.md ✓
│
│ Total tile count: _____ (should be 8)
│ Checkpoint 3: ✓ PASS / ✗ FAIL
└─────────────────────────────────────────────────────────────┘

PHASE 4: USER EXPERIENCE (8 min)
┌─────────────────────────────────────────────────────────────┐
│ [ ] Step 11: Console & Network Check
│     ├─ [ ] No red console errors
│     ├─ [ ] No 404 or 500 errors
│     ├─ [ ] No API failures
│     └─ [ ] FCP < 2s, LCP < 3s, TTI < 3s
│
│ [ ] Step 12: Visual & Responsiveness
│     ├─ [ ] No visual glitches
│     ├─ [ ] Smooth animations
│     ├─ [ ] Mobile responsive (test at 375px)
│     ├─ [ ] Tablet responsive (test at 768px)
│     └─ [ ] Desktop responsive (test at 1920px)
│
│ [ ] Step 13: Accessibility
│     ├─ [ ] Can tab through elements
│     ├─ [ ] Focus outline visible
│     ├─ [ ] Keyboard can submit search (Enter)
│     ├─ [ ] Color contrast acceptable
│     └─ [ ] Can use app with keyboard only
│
│ Checkpoint 4: ✓ PASS / ✗ FAIL
│ UX Rating: _____ / 10
└─────────────────────────────────────────────────────────────┘

FINAL RESULTS
┌─────────────────────────────────────────────────────────────┐
│ Checkpoint 1 (Clean State):        [ ] PASS  [ ] FAIL
│ Checkpoint 2 (Report Gen):         [ ] PASS  [ ] FAIL
│ Checkpoint 3 (Tile Verified):      [ ] PASS  [ ] FAIL
│ Checkpoint 4 (UX Validation):      [ ] PASS  [ ] FAIL
│
│ OVERALL TEST RESULT:               [ ] PASS  [ ] FAIL
│
│ Issues Found: _____
│ Critical: _____    High: _____    Medium: _____
│
│ Notes:
│ _______________________________________________________
│ _______________________________________________________
│ _______________________________________________________
│
│ Signed: ________________  Date: ________________
└─────────────────────────────────────────────────────────────┘
```

---

## 🎬 Quick Visual Summary

```
CLEAN BROWSER
     ↓
   HOME PAGE
     ↓
  EXPLORE PAGE (8 default tiles)
     ↓
  SEARCH "NIKE"
     ↓
  NIKE PAGE (ethics card)
     ↓
  GENERATE REPORT (10-20 sec)
     ↓
  REPORT DISPLAYS ✓
     ↓
  BACK TO EXPLORE
     ↓
  VERIFY: 8 TILES (1 NIKE FIRST + 7 DEFAULTS)
     ↓
  CHECK: localStorage + backend files
     ↓
  VERIFY: No errors, good UX
     ↓
  ✅ TEST PASSES
```

---

**Use this flowchart as your visual guide during testing!**
**Print the checklist and mark off items as you go.**
**Reference the timeline to stay on track.**
