# EthoScan Stress Test Suite - Master Index

**Test Suite Version:** 1.0
**Created:** January 3, 2026
**Purpose:** Comprehensive stress testing of the "Making a Report" feature with clean browser state

---

## 📋 Quick Overview

**Test Objective:** Verify that a user can completely clear their browser state, search for a company, generate a complete ethics report, and see exactly 1 new tile appear on the home page.

**Expected Result:** Flawless user experience with no errors, data corruption, or unexpected behavior.

**Test Duration:** 30-45 minutes (complete execution)

---

## 📚 Test Documentation Suite

### Document 1: STRESS_TEST_QUICK_START.md
**Duration:** 5 minutes
**Audience:** Testers who want immediate action steps

**Contents:**
- 4-step quick start process
- Success criteria checklist
- Verification checklist
- Common issues & fixes
- Performance baselines
- Final pass/fail checklist

**When to use:** First-time testers or quick regression tests

---

### Document 2: STRESS_TEST_REPORT_CLEAN_STATE.md ⭐ MAIN TEST GUIDE
**Duration:** 30-45 minutes
**Audience:** QA engineers, comprehensive testers

**Contents:**
- **Phase 1: Verify Clean State (5 min)**
  - Storage clearing instructions (Chrome, Firefox, Safari)
  - Verify home page loads
  - Verify explore page shows defaults

- **Phase 2: Generate First Report (15-20 min)**
  - Search for Nike
  - Navigate to company page
  - Trigger analysis/report generation
  - Wait for completion
  - View generated report

- **Phase 3: Verify Tile Creation (10 min)**
  - Navigate back to home
  - Check explore page for tiles
  - Verify exactly 1 Nike tile appears
  - Verify localStorage data structure
  - Check backend files created

- **Phase 4: User Experience Validation (10 min)**
  - UI/UX polish checks
  - Error handling verification
  - Performance metrics
  - Accessibility validation

- **Failure Modes & Troubleshooting**
  - 5 common failures with solutions

- **Success Criteria**
  - 13 must-pass conditions

- **Test Execution Log**
  - Detailed tracking template

- **Technical Details**
  - File locations
  - Code references
  - Environment variables
  - Debugging commands

**When to use:** Comprehensive test suite, detailed QA review, bug investigation

---

### Document 3: STRESS_TEST_UX_CHECKLIST.md
**Duration:** 20-30 minutes
**Audience:** UX/Product managers, accessibility testers, user-focused QA

**Contents:**
- **User Journey Map:** Visual flow from start to finish
- **13 Detailed Sections:**
  1. Home page experience (visual + interaction + performance)
  2. Explore page - initial state (header, search, tiles)
  3. Search experience (typing, submission, results)
  4. Company page (Nike) display
  5. Report generation button
  6. Report generation process (10-20 seconds)
  7. Generated report display (content + formatting)
  8. Navigation back to home
  9. Verify tile appears (position, content, styling)
  10. Data integrity (localStorage + backend files)
  11. Browser console & network inspection
  12. Responsive design (mobile, tablet, desktop)
  13. Accessibility (keyboard, screen reader, contrast)
  14. Error handling & edge cases

- **Final Assessment:**
  - Overall impression rating
  - Specific UX questions
  - Issue tracking
  - Sign-off section

**When to use:** User experience validation, polish checks, accessibility review

---

## 🎯 How to Use This Test Suite

### Scenario 1: Quick Smoke Test (5 minutes)
```
→ Use: STRESS_TEST_QUICK_START.md
→ Steps: Follow 4-step guide
→ Result: Pass/Fail decision
```

### Scenario 2: Full QA Regression Test (45 minutes)
```
→ Use: STRESS_TEST_REPORT_CLEAN_STATE.md (main)
→ Reference: STRESS_TEST_UX_CHECKLIST.md (for detailed UX checks)
→ Result: Comprehensive report with metrics
```

### Scenario 3: UX/Accessibility Focus (30 minutes)
```
→ Use: STRESS_TEST_UX_CHECKLIST.md
→ Skip: Performance/backend verification sections
→ Result: UX assessment and issues found
```

### Scenario 4: Debugging a Failure (10-20 minutes)
```
→ Use: STRESS_TEST_REPORT_CLEAN_STATE.md - Failure Modes section
→ Reference: Failure Modes & Troubleshooting
→ Result: Root cause identified and fixed
```

---

## ✅ Test Execution Paths

### Path A: First-Time Test
```
1. Read STRESS_TEST_QUICK_START.md (overview)
2. Set up clean state per instructions
3. Execute 4-step workflow
4. Record results in the summary table
```

### Path B: Comprehensive QA Test
```
1. Read STRESS_TEST_REPORT_CLEAN_STATE.md completely
2. Set up clean state per Phase 1 instructions
3. Execute Phases 1-4 step by step
4. Fill in detailed execution log
5. Document any issues in "Failure Modes" section
6. Provide sign-off with metrics
```

### Path C: Full Test with UX Validation
```
1. Execute Path B (comprehensive test)
2. Additionally run STRESS_TEST_UX_CHECKLIST.md
3. Focus on sections: 1, 2, 3, 4, 5, 9 (critical UX journey)
4. Record UX assessment at end
5. Provide combined result report
```

### Path D: Accessibility-Focused Test
```
1. Execute core workflow from QUICK_START
2. Use STRESS_TEST_UX_CHECKLIST.md sections:
   - Section 12: Responsive Design
   - Section 13: Accessibility (keyboard, screen reader, contrast)
3. Record accessibility issues
4. Note any WCAG violations
```

---

## 🔍 Key Verification Points

### Critical Success Factors
```
✓ Clean state: Browser storage cleared completely
✓ Home page: Loads without errors, 0 custom tiles
✓ Search: Works for "Nike" without errors
✓ Report generation: Completes within 20 seconds
✓ Tile creation: Exactly 1 Nike tile appears first
✓ Data persistence: localStorage has Nike entry
✓ Backend files: All 4 files created (assessment, context, verification, report)
✓ User experience: Smooth, intuitive, error-free
```

### Technical Validation Points
```
✓ No console errors (F12 → Console)
✓ No network errors (F12 → Network)
✓ Performance: FCP < 2s, LCP < 3s, TTI < 3s
✓ Responsive: Works on mobile, tablet, desktop
✓ Accessibility: Keyboard navigable, color contrast OK
✓ Data integrity: localStorage and backend match
```

---

## 📊 Test Results Template

Use this template to report test results:

```markdown
# Test Execution Report - [Date]

**Test Suite:** EthoScan Clean State Stress Test
**Duration:** [X] minutes
**Tester:** [Name]
**Test Path:** A / B / C / D (circle one)

## Results

### Clean State Phase
- [ ] Storage cleared successfully
- [ ] Home page loaded
- [ ] Explore page shows 8 defaults

### Report Generation Phase
- [ ] Nike search successful
- [ ] Report generated in: [X] seconds
- [ ] No errors during generation

### Tile Verification Phase
- [ ] Tile count: [X] (expected: 8)
- [ ] Nike in position: [X] (expected: 1)
- [ ] Tile data correct: YES / NO

### Data Integrity
- [ ] localStorage has Nike entry: YES / NO
- [ ] Backend files created: [X]/4
- [ ] File integrity: OK / ISSUES

### User Experience
- [ ] No visual glitches: YES / NO
- [ ] No console errors: YES / NO
- [ ] Navigation smooth: YES / NO
- [ ] Loading states clear: YES / NO
- [ ] Overall UX rating: [X]/10

## Issues Found

| Issue | Severity | Status |
|-------|----------|--------|
| [Issue 1] | High/Med/Low | New/Open/Fixed |
| [Issue 2] | High/Med/Low | New/Open/Fixed |

## Notes
[Any observations or recommendations]

## Sign-Off
**Test Result:** PASS / FAIL
**Approved By:** [Name] [Date]
```

---

## 🚨 Critical Issues to Watch For

### Show-Stoppers (Test FAILS)
1. **Tile doesn't appear** after report generation
2. **localStorage corrupted** or data missing
3. **Backend files not created** (any of the 4 files)
4. **Console errors** during workflow
5. **Report generation timeout** (> 30 seconds)
6. **UI crashes** or blank page

### Major Issues (Test CONDITIONAL)
1. **Wrong data on tile** (name, score, rating)
2. **Duplicate Nike tile** appears
3. **Multiple tile entries** in localStorage
4. **Report displays incorrectly** (broken layout)
5. **Network 500 error** during any step
6. **Mobile layout broken** (unreadable or unusable)

### Minor Issues (Test PASSES, but note for improvement)
1. **Slow performance** (10-20s acceptable range)
2. **Missing animation** or visual polish
3. **Color contrast** could be better (but WCAG compliant)
4. **Loading spinner** could be more visible
5. **Error messages** could be more helpful

---

## 📋 Pre-Test Checklist

Before running ANY stress test:

- [ ] Frontend running on `localhost:3000`
- [ ] Backend API accessible
- [ ] LLM provider configured (GROQ_API_KEY or use mock)
- [ ] `logs/` directory exists and writable
- [ ] Browser is current version (Chrome/Firefox/Safari)
- [ ] Network connection is stable
- [ ] No VPN/proxy that might block APIs
- [ ] Sufficient disk space for new files

### Browser Setup
- [ ] Extensions disabled (if possible)
- [ ] Privacy mode OFF (might block localStorage)
- [ ] No plugins interfering (especially ad blockers)
- [ ] DevTools available (F12)

---

## 🔧 Troubleshooting by Document

### "Quick Start says something failed"
→ See: STRESS_TEST_QUICK_START.md - "⚠️ Common Issues" section

### "Need detailed debugging info"
→ See: STRESS_TEST_REPORT_CLEAN_STATE.md - "Failure Modes & Troubleshooting" section

### "User experience seems off"
→ See: STRESS_TEST_UX_CHECKLIST.md - Check relevant section

### "Need to know what to check"
→ See: STRESS_TEST_REPORT_CLEAN_STATE.md - "Technical Details" section

---

## 📞 Support & Questions

### Where to look for answers:

| Question | Document |
|----------|----------|
| "How do I clear browser storage?" | STRESS_TEST_REPORT_CLEAN_STATE.md - Phase 1 |
| "What's the expected workflow?" | STRESS_TEST_QUICK_START.md or UX_CHECKLIST |
| "What should the tile look like?" | UX_CHECKLIST.md - Section 8 & 9 |
| "How do I debug localStorage?" | STRESS_TEST_REPORT_CLEAN_STATE.md - Appendix B |
| "What if report generation fails?" | STRESS_TEST_REPORT_CLEAN_STATE.md - Failure Modes |
| "Is my performance OK?" | STRESS_TEST_QUICK_START.md - Baselines table |
| "Is my UX acceptable?" | UX_CHECKLIST.md - Final Assessment |

---

## 📈 Success Metrics

### By the Numbers
```
Test passes if:
✓ 0 critical errors
✓ 0-2 major issues (acceptable if documented)
✓ 0-5 minor issues (expected, for polish)
✓ Report generation: 10-20 seconds
✓ Performance: FCP < 2s, LCP < 3s, TTI < 3s
✓ UX rating: 8/10 or higher
✓ 100% of critical success factors met
```

### User Experience Quality
```
Excellent (9-10/10): Smooth, intuitive, delightful
Good (7-8/10): Works well, minor polish issues
Acceptable (6-7/10): Functional, some friction
Poor (< 6/10): Confusing or broken

Target: 8/10 or higher
```

---

## 📝 Document Navigation

```
START HERE:
  ↓
Are you in a hurry? (< 5 min)
  → YES: STRESS_TEST_QUICK_START.md
  → NO: Continue
  ↓
Want comprehensive QA test? (45 min)
  → YES: STRESS_TEST_REPORT_CLEAN_STATE.md
  → NO: Continue
  ↓
Want deep UX/accessibility focus? (30 min)
  → YES: STRESS_TEST_UX_CHECKLIST.md
  → NO: Continue
  ↓
Want to understand the suite structure?
  → Read: This document (STRESS_TEST_INDEX.md)
```

---

## 🎓 Learning Resources

### Understanding the Architecture
- See: `md/OVERVIEW.md` - Full system architecture
- Key files: `frontend/components/company-tiles.tsx`, `frontend/app/explore/page.tsx`

### API Documentation
- Company summary: `/api/company/[id]/summary`
- Full analysis: `/api/company/[id]/analyze`
- Report: `/api/company/[id]/report`

### Developer Debugging
- Backend CLI: `python src/main.py "Nike" --provider mock`
- Logs directory: `logs/` (stores all generated assessments)
- Frontend: `npm run dev` in `/frontend` directory

---

## ✨ Final Notes

### This Test is About:
✓ Validating the complete user journey
✓ Ensuring data integrity (UI + backend)
✓ Confirming flawless user experience
✓ Checking performance and responsiveness
✓ Identifying any blocking issues

### This Test is NOT About:
✗ Finding minor UI tweaks
✗ Load testing with 1000s of users
✗ Exhaustive testing of all companies
✗ Testing every edge case
✗ Performance optimization (unless critical)

### Success Definition:
**A new user can search for a company, generate a report, and see it in their history with a single clean tile on the home page—all without confusion or errors.**

---

## 📅 Test Schedule Template

```
Week of: _____________

Monday:    Quick Start smoke test (5 min)
Wednesday: Full comprehensive test (45 min)
Friday:    UX/accessibility focus (30 min)

Notes:
[ ]
```

---

## 🔐 Data Confidentiality

Note: These tests may generate files in `logs/` directory containing analysis data. Ensure:
- [ ] Backend server is local or secure
- [ ] `logs/` directory is not exposed publicly
- [ ] API keys are not logged (they're redacted automatically)
- [ ] Generated data stays in your environment

---

**Test Suite Version:** 1.0
**Last Updated:** January 3, 2026
**Status:** Ready for Execution

**👉 Start with:** STRESS_TEST_QUICK_START.md (for 5-min overview)
**👉 Or jump to:** STRESS_TEST_REPORT_CLEAN_STATE.md (for full test)
**👉 Or focus on:** STRESS_TEST_UX_CHECKLIST.md (for UX validation)

---
