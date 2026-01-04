# EthoScan Stress Test: Quick Start Guide

**Test Goal:** Start with 0 tiles → Search Nike → Generate report → See exactly 1 tile appear

---

## 🚀 Quick Start (5 minutes)

### Step 1: Clear Everything (1 min)

**Windows (Chrome):**
```
Ctrl+Shift+Delete → Select "All time" → Check "Cookies and other site data" + "Cached images" → Clear data
```

**Mac (Chrome):**
```
Cmd+Shift+Delete → Same steps as above
```

**Then clear DevTools storage:**
```
F12 → Application → Storage → Local Storage → Clear All
      → Session Storage → Clear All
      → Cookies → Delete all for localhost:3000
```

### Step 2: Start Fresh (1 min)

1. Close browser completely (not just tab)
2. Open browser → `http://localhost:3000`
3. Click "Enter EthoScan" button

**Expected:** See 8 default company tiles (Patagonia, Tesla, Apple, etc.)

### Step 3: Search and Generate Report (2 min)

1. Type `Nike` in search bar
2. Press Enter or click search result for Nike
3. Click "Generate Report" / "Analyze" button
4. Wait 10-20 seconds for report to generate

**Expected:** Full report appears with ethics breakdown

### Step 4: Verify Results (1 min)

1. Go back to explore page (`/explore` or click home)
2. Look at company tiles section

**Expected:** Exactly 1 Nike tile in first position + 7 other defaults = 8 total tiles

---

## ✅ Success Criteria

| Check | Expected | Result |
|-------|----------|--------|
| Clean start (0 tiles) | ✓ | [ ] |
| Search works | ✓ | [ ] |
| Report generates | ✓ | [ ] |
| Nike tile appears | 1 | [ ] |
| No errors | 0 | [ ] |
| localStorage has Nike | ✓ | [ ] |

---

## 🔍 Verification Checklist

### Tile Data (should be visible on card)
- [ ] Company name: Nike
- [ ] Sector: Apparel & Footwear
- [ ] Score: 50-100 range
- [ ] Rating: Positive/Mixed/Negative
- [ ] 2-3 tags visible
- [ ] Description text present

### Backend Files (check logs/ folder)
- [ ] Nike_assessment.json ✓
- [ ] Nike_context.json ✓
- [ ] Nike_verification.json ✓
- [ ] Nike_report.md ✓

### Browser Console (F12)
- [ ] No red errors ✓
- [ ] No network 404/500 errors ✓

---

## ⚠️ Common Issues

| Issue | Fix |
|-------|-----|
| Old tiles still showing | Close browser completely, clear cookies (not just cache) |
| Search doesn't work | Reload page, check backend server running |
| Report hangs 30s+ | Check GROQ_API_KEY is set, or use `--provider mock` |
| Tile doesn't appear | Hard refresh Ctrl+Shift+R, check browser console |
| Wrong data on tile | Clear storage again, regenerate report |

---

## 📊 Performance Baselines

| Metric | Target | Actual |
|--------|--------|--------|
| Home page load | < 3s | [ ] |
| Report generation | 10-20s | [ ] |
| Page navigation | < 1s | [ ] |
| Tile render | < 0.5s | [ ] |

---

## 🎯 Final Checklist

- [ ] Started with clean state (storage cleared)
- [ ] Searched for Nike without errors
- [ ] Report generated successfully
- [ ] Navigated back to explore page
- [ ] Exactly 1 Nike tile appears first
- [ ] No console errors
- [ ] No visual glitches
- [ ] All tile data correct
- [ ] Backend files created
- [ ] User experience was smooth

**Test Result:** [ ] PASS [ ] FAIL

---

## 📞 Need Help?

**Check these resources:**
1. Full test guide: `STRESS_TEST_REPORT_CLEAN_STATE.md`
2. Browser console (F12) for errors
3. DevTools Network tab for failed requests
4. Backend logs in `logs/` folder
5. `SECURITY_AUDIT_REPORT.md` for known issues

---

**Ready? Start at Step 1 above! ⬆️**
