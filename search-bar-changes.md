# Search Bar Changes Analysis

## Current State vs Target (img123b)

### CURRENT ISSUES (from current1.png):

1. **Search Bar Layout:**
   - Currently showing large search input with integrated scan button
   - Search input appears too wide
   - Gap between search and scan button is too small
   - Search bar background is connected/unified

2. **Filter Buttons Issues:**
   - Buttons appear too large and spread out
   - Purple "All Companies" button looks correct
   - Other buttons (Labor Rights, Environment, Governance) are too big
   - Spacing between buttons is excessive

### TARGET REQUIREMENTS (from img123b.png):

1. **Search Bar Should Be:**
   - Separate white rounded search input field (smaller/more compact)
   - Separate purple "Scan" button with adequate gap
   - Search icon inside the white input field
   - Both elements should be independent, not connected

2. **Filter Buttons Should Be:**
   - Much smaller, compact pill-shaped buttons
   - Tighter spacing between buttons
   - Purple "All Companies" button with star icon
   - Other buttons smaller with appropriate icons

### EXACT CHANGES NEEDED:

#### Search Bar:
- [x] Reduce search input width (changed to w-80, max-w-xl container)
- [x] Increase gap between search input and scan button (gap-6)
- [x] Ensure search input and scan button are completely separate elements
- [x] Make search input more compact vertically (py-2.5, text-sm)

#### Filter Buttons:
- [x] Reduce padding on all filter buttons (px-3 py-1.5)
- [x] Decrease gap between filter buttons (gap-1.5)
- [x] Ensure proper icon sizing (text-xs for both icon and text)
- [x] Match exact button heights from reference

### IMPLEMENTATION PLAN:

1. **Search Bar Container:**
   - Change from unified container to flexbox with gap
   - Adjust max-width of search input
   - Increase gap between elements

2. **Filter Buttons:**
   - Reduce px/py values
   - Decrease gap between buttons
   - Ensure proper icon scaling

3. **Testing:**
   - Compare visually with img123b after each change
   - Ensure responsive behavior maintained