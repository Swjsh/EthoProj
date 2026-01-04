# 🧪 EthoScan Stress Test Suite

**Complete testing documentation for the "Making a Report" feature**

---

## 📚 Quick Navigation

### 🚀 Start Here (Choose Your Path)

| Duration | Document | Best For |
|----------|----------|----------|
| **5 min** | [STRESS_TEST_QUICK_START.md](./STRESS_TEST_QUICK_START.md) | Quick smoke tests, rapid regression |
| **30-45 min** | [STRESS_TEST_REPORT_CLEAN_STATE.md](./STRESS_TEST_REPORT_CLEAN_STATE.md) | Comprehensive QA testing, detailed validation |
| **20-30 min** | [STRESS_TEST_UX_CHECKLIST.md](./STRESS_TEST_UX_CHECKLIST.md) | UX validation, accessibility testing |
| **10 min** | [STRESS_TEST_INDEX.md](./STRESS_TEST_INDEX.md) | Understanding the test suite structure |
| **5 min** | [STRESS_TEST_FLOWCHART.md](./STRESS_TEST_FLOWCHART.md) | Visual guidance, timeline, flowchart |
| **5 min** | [STRESS_TEST_SUMMARY.md](./STRESS_TEST_SUMMARY.md) | Overview and final checklist |

---

## 🎯 Test Objective

**Verify that a user can:**
1. Start with a completely clean browser (0 tiles)
2. Search for a company ("Nike")
3. Generate a complete ethics report
4. See exactly 1 new tile appear on the home page
5. Experience a flawless, error-free workflow

---

## ⏱️ Quick Time Reference

```
Need to test in 5 minutes?       → Use STRESS_TEST_QUICK_START.md
Need full validation?             → Use STRESS_TEST_REPORT_CLEAN_STATE.md
Want to focus on UX?              → Use STRESS_TEST_UX_CHECKLIST.md
Unsure which to choose?           → Use STRESS_TEST_INDEX.md
Need visual reference?            → Use STRESS_TEST_FLOWCHART.md
Want executive summary?           → Use STRESS_TEST_SUMMARY.md
```

---

## 📋 Document Descriptions

### 1. 🚀 STRESS_TEST_QUICK_START.md
**5 minutes** | Quick execution guide

Quick 4-step process for rapid testing:
- Clear browser storage
- Search for Nike
- Generate report
- Verify 1 tile appears

Best for daily testing and quick regression checks.

---

### 2. ⭐ STRESS_TEST_REPORT_CLEAN_STATE.md
**30-45 minutes** | Main comprehensive test guide

Complete testing methodology with 4 phases:
- **Phase 1:** Clean state verification (5 min)
- **Phase 2:** Report generation (15-20 min)
- **Phase 3:** Tile verification (10 min)
- **Phase 4:** UX validation (10 min)

Includes:
- Detailed step-by-step instructions
- Success criteria checklists
- Failure modes and troubleshooting
- Technical debugging appendices
- Execution log template

**This is the main test document.**

---

### 3. 👤 STRESS_TEST_UX_CHECKLIST.md
**20-30 minutes** | User experience validation

Comprehensive UX/accessibility testing with 14 sections:
1. Home page experience
2. Explore page initial state
3. Search experience
4. Company page display
5. Report generation button
6. Report generation process
7. Generated report display
8. Navigation back to home
9. Tile appearance verification
10. Data integrity checks
11. Browser console & network
12. Responsive design
13. Accessibility (keyboard, screen reader)
14. Error handling & edge cases

Plus final UX assessment and 1-10 rating.

---

### 4. 🗺️ STRESS_TEST_INDEX.md
**10 minutes to read** | Test suite master index

Navigation guide for the entire test suite:
- Test paths for different scenarios
- Document navigation tree
- Troubleshooting by topic
- Test execution checklist
- Learning resources
- Success criteria

Use this if you're unsure which document to start with.

---

### 5. 📊 STRESS_TEST_FLOWCHART.md
**5 minutes** | Visual reference and timeline

Visual representation of the complete test:
- Complete flowchart (18 steps)
- Real-time execution timeline
- Critical checkpoints
- Failure recovery procedures
- Success metrics at each phase
- Print-friendly execution checklist

Use this during test execution as a visual guide.

---

### 6. 📝 STRESS_TEST_SUMMARY.md
**5 minutes** | Overview and quick reference

Executive summary with:
- Complete suite overview
- Getting started guide (3 options)
- Pre-test checklist
- Key metrics to track
- Critical pass/fail criteria
- Troubleshooting quick reference
- Example test report
- Success definition checklist

Use this for understanding what you're testing and why.

---

## ✅ Quick Success Criteria

Test **PASSES** if all of these are true:

- ✅ Browser storage completely cleared at start
- ✅ Home page loads without errors
- ✅ Search for "Nike" works
- ✅ Report generates within 20 seconds
- ✅ Report displays all required sections
- ✅ Exactly 1 Nike tile appears on home page
- ✅ Nike tile is in first position (most recent)
- ✅ localStorage has Nike entry
- ✅ 4 backend files created (assessment, context, verification, report)
- ✅ 0 console errors
- ✅ 0 network failures (200 status codes)
- ✅ User experience is smooth and intuitive

---

## 🚦 Test Path Selection

### Path A: Quick Smoke Test (5 minutes)
```
→ Open STRESS_TEST_QUICK_START.md
→ Follow 4-step process
→ Mark PASS/FAIL
→ Done
```

### Path B: Comprehensive QA Test (45 minutes) ⭐ RECOMMENDED
```
→ Read STRESS_TEST_SUMMARY.md (5 min overview)
→ Follow STRESS_TEST_REPORT_CLEAN_STATE.md (45 min full test)
→ Cross-reference STRESS_TEST_UX_CHECKLIST.md for UX validation
→ Fill in results and sign off
→ Done
```

### Path C: UX/Accessibility Focus (30 minutes)
```
→ Execute quick workflow from STRESS_TEST_QUICK_START.md
→ Then follow STRESS_TEST_UX_CHECKLIST.md in detail
→ Focus on sections 1-9 and 12-13
→ Rate UX and accessibility
→ Done
```

---

## 🛠️ Common Issues & Quick Fixes

| Issue | Solution |
|-------|----------|
| Storage won't clear | Close browser completely, clear cookies (not just cache) |
| Search doesn't work | Reload page, verify backend running |
| Report times out | Set GROQ_API_KEY, or use `--provider mock` |
| Tile won't appear | Hard refresh (Ctrl+Shift+R), check console |
| Wrong data on tile | Clear storage, regenerate |

**Full troubleshooting:** See STRESS_TEST_REPORT_CLEAN_STATE.md

---

## 📈 What Gets Tested

### ✅ Functional Testing
- Clean state initialization
- Company search
- Report generation
- Tile creation
- Data persistence

### ✅ Data Integrity
- localStorage persistence
- Backend file creation
- Frontend/backend sync
- Data structure validation

### ✅ Performance
- Page load times (< 3s)
- Report generation (10-20s)
- Navigation responsiveness
- Animation smoothness

### ✅ User Experience
- Navigation flows naturally
- Clear loading indicators
- Error messages helpful
- No confusing steps

### ✅ Accessibility
- Keyboard navigation works
- Color contrast sufficient
- Screen reader compatible
- Mobile responsive

### ✅ Quality Assurance
- No console errors
- No network failures
- No visual glitches
- Professional appearance

---

## 📊 Test Metrics to Track

### Performance
```
Home Page Load:        Target < 3 seconds
Report Generation:     Target 10-20 seconds
Navigation Speed:      Target < 2 seconds
```

### Data Integrity
```
Tile Count:            Expected 8 (1 Nike + 7 defaults)
Nike Position:         Expected 1 (first/most recent)
Backend Files:         Expected 4 files created
```

### Quality
```
Console Errors:        Expected 0
Network Errors:        Expected 0
Visual Glitches:       Expected 0
UX Rating:             Target 8/10 or higher
```

---

## 🎓 Which Document Should I Read?

### "I have 5 minutes and want to test"
→ **STRESS_TEST_QUICK_START.md**

### "I'm doing a full QA review"
→ **STRESS_TEST_REPORT_CLEAN_STATE.md** (main)
→ + **STRESS_TEST_UX_CHECKLIST.md** (UX validation)

### "I want to focus on user experience"
→ **STRESS_TEST_UX_CHECKLIST.md**

### "I don't know where to start"
→ **STRESS_TEST_INDEX.md** (navigation guide)

### "I want to see the visual flow"
→ **STRESS_TEST_FLOWCHART.md**

### "I want an executive summary"
→ **STRESS_TEST_SUMMARY.md**

### "Something went wrong, need debugging help"
→ **STRESS_TEST_REPORT_CLEAN_STATE.md** → Failure Modes section

---

## 🚀 Getting Started NOW

### Step 1: Choose Your Time
- Have 5 minutes? → QUICK_START.md
- Have 45 minutes? → REPORT_CLEAN_STATE.md
- Have 30 minutes for UX? → UX_CHECKLIST.md

### Step 2: Read the Document
- Skim the overview section
- Set up clean browser state
- Begin testing

### Step 3: Execute the Test
- Follow step-by-step instructions
- Take notes on issues
- Record metrics
- Mark results

### Step 4: Document Results
- Fill in execution log
- Note any issues
- Provide sign-off
- Store results

---

## ✨ Test Suite Features

✅ **Multiple test paths** for different time constraints
✅ **Detailed checklists** for systematic validation
✅ **Visual flowchart** for reference during testing
✅ **Troubleshooting guide** for common issues
✅ **UX validation** for user experience quality
✅ **Performance tracking** for speed metrics
✅ **Accessibility checks** for inclusive design
✅ **Print-friendly** checklists for offline use
✅ **Example test report** as a reference template

---

## 📋 Pre-Test Checklist

Before starting any test:

- [ ] Frontend running on localhost:3000
- [ ] Backend API accessible
- [ ] GROQ_API_KEY set (or use mock provider)
- [ ] logs/ directory exists
- [ ] Browser is current version
- [ ] Network connection stable
- [ ] You have 5-45 minutes (depending on test path)

---

## 🎯 Success Definition

After running the complete test, you should be able to confidently answer:

✅ "Can a new user start with a clean browser and generate a company report?" → YES
✅ "Does exactly 1 tile appear after generation?" → YES
✅ "Is the experience flawless with no errors?" → YES
✅ "Is the workflow intuitive and professional?" → YES
✅ "Are all required sections present in the report?" → YES
✅ "Is the data persistent and correct?" → YES

---

## 📞 Need Help?

**Question:** Where do I start?
→ Read this file, then choose a document above

**Question:** Something failed, what do I do?
→ See STRESS_TEST_REPORT_CLEAN_STATE.md → "Failure Modes & Troubleshooting"

**Question:** How long will this take?
→ See the duration column at the top of this file

**Question:** I only have 5 minutes
→ Use STRESS_TEST_QUICK_START.md

**Question:** I want complete testing
→ Use STRESS_TEST_REPORT_CLEAN_STATE.md

---

## 📝 Test Results Template

After completing any test, fill in:

```markdown
## Test Results - [Date]

**Test Path:** Quick / Comprehensive / UX-Focused
**Duration:** _____ minutes
**Tester:** _________________
**Browser:** _________________

### Results
- [ ] Passed
- [ ] Failed

### Metrics
- Report Generation Time: _____ seconds
- Total Tiles: _____ (expected: 8)
- Console Errors: _____ (expected: 0)
- UX Rating: _____ / 10

### Issues Found
[List any issues]

### Sign-Off
Tester: _________________
Date: _________________
```

---

## 🎬 Example: Quick 5-Minute Test

```
1. Clear browser storage (2 min)
2. Navigate to localhost:3000 (1 min)
3. Click "Enter EthoScan" → /explore (1 min)
4. Type "Nike" in search (1 min)

Total: 5 minutes → DONE

Then check:
✓ Did tile appear? → YES = PASS
✓ Any errors? → NO = PASS
✓ Nike in position 1? → YES = PASS

OVERALL: PASS ✅
```

---

## 🏁 Ready to Test?

**Choose your test duration above and open the corresponding document.**

- **5 min test?** → [STRESS_TEST_QUICK_START.md](./STRESS_TEST_QUICK_START.md)
- **45 min comprehensive?** → [STRESS_TEST_REPORT_CLEAN_STATE.md](./STRESS_TEST_REPORT_CLEAN_STATE.md)
- **30 min UX focus?** → [STRESS_TEST_UX_CHECKLIST.md](./STRESS_TEST_UX_CHECKLIST.md)
- **Need structure?** → [STRESS_TEST_INDEX.md](./STRESS_TEST_INDEX.md)
- **Visual reference?** → [STRESS_TEST_FLOWCHART.md](./STRESS_TEST_FLOWCHART.md)
- **Quick overview?** → [STRESS_TEST_SUMMARY.md](./STRESS_TEST_SUMMARY.md)

---

**Status:** ✅ Complete and Ready for Testing
**Created:** January 3, 2026
**Version:** 1.0

**👉 Start testing now! 🚀**
