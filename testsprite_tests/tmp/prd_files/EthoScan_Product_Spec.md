# Product Specification: EthoScan

## 1. Product Overview
**EthoScan** is an AI-powered corporate ethics analysis platform. It democratizes access to corporate ethics information by aggregating data from the web, analyzing it using Large Language Models (LLMs), and presenting it in an interactive, 3D-enhanced dashboard. Users can search for any company to receive a real-time, evidence-based assessment of its ethical practices across multiple domains.

## 2. User Personas
*   **Conscious Consumer:** Wants to know if the brands they buy match their values (sustainability, labor rights).
*   **Researcher/Journalist:** Needs a quick summary of controversies and sources for a specific company.
*   **Investor:** Looks for ESG (Environmental, Social, Governance) red flags.

## 3. Core User Flows (Happy Paths)

### Flow 1: Search & Analyze Company
1.  **User** lands on the Homepage (`/`).
2.  **User** types a company name (e.g., "Patagonia") into the central search bar.
3.  **User** clicks "Scan" or presses Enter.
4.  **System** validates the input and redirects to the Company Analysis Page (`/company/patagonia`).
5.  **System** initiates a real-time analysis stream:
    *   **Phase 1:** Searching & Scraping (DuckDuckGo, Reddit, Government sites).
    *   **Phase 2:** Analyzing (LLM processing).
    *   **Phase 3:** Verifying (Cross-checking claims).
6.  **User** sees a progress indicator (Researching -> Analyzing -> Verifying).
7.  **System** displays the final "Ethics Label" card with:
    *   **Score:** 0-100 Rating.
    *   **Status:** e.g., "Excellent", "Moderate", "Concerning".
    *   **Summary:** A brief text overview.
    *   **Breakdown:** Scores for Environment, Labor, Social, Governance.
8.  **User** can explore the 3D interactive elements representing the data.

### Flow 2: View Detailed Report
1.  **User** is on the Company Analysis Page (`/company/patagonia`) after an analysis is complete.
2.  **User** clicks the "View Full Report" button.
3.  **System** navigates to the Report View (`/company/patagonia/report`).
4.  **User** reads a detailed Markdown-formatted report containing:
    *   Executive Summary.
    *   Detailed section for each ethical domain.
    *   Cited sources with links.
5.  **User** clicks "Back to Dashboard" to return.

### Flow 3: Explore & Discovery
1.  **User** clicks "Explore" in the navigation bar.
2.  **System** shows the Explore Page (`/explore`).
3.  **User** views a grid of recently analyzed companies and trending searches.
4.  **User** clicks on a company card (e.g., "Tesla").
5.  **System** navigates to that company's existing analysis page (`/company/tesla`).

## 4. Key Features & Requirements

### 4.1. Search & Input
*   **Input Validation:** Must reject empty strings, special characters causing security issues, and extremely long queries.
*   **Rate Limiting:** Users cannot spam searches (limit: 20/min).

### 4.2. Analysis Engine
*   **Real-time Feedback:** The UI must update via Server-Sent Events (SSE) to show progress. The user should not stare at a static loading screen for 30 seconds.
*   **Caching:** If a company was analyzed recently (< 30 days), the system should load the cached result almost instantly.
*   **Sources:** The analysis must provide clickable source links.

### 4.3. User Interface (UI/UX)
*   **3D Visualization:** The homepage includes a Spline 3D scene that must load without blocking the UI.
*   **Responsive Design:** The dashboard and report must include a mobile-friendly layout.
*   **Theme:** Dark mode aesthetic ("Glassmorphism") with specific color coding:
    *   **Green:** Score 75+ (Good)
    *   **Yellow/Orange:** Score 40-74 (Moderate/Mixed)
    *   **Red:** Score < 40 (Bad/Concerning)

## 5. Edge Cases & Error Handling
*   **Company Not Found:** If scraping yields zero relevant results, show a specific "Not enough data" error, not a generic 500.
*   **API Failure:** If the LLM service (Groq) is down, fail gracefully and ask the user to try again later.
*   **Timeout:** If analysis takes > 60 seconds, prompt the user that it's taking longer than expected.
*   **Mobile View:** 3D elements might be disabled or simplified on very small screens to save battery/performance.

## 6. Technical Context for Testing
*   **URL Structure:** `https://ethoscan.vercel.app` (or localhost:3000)
    *   Home: `/`
    *   Analysis: `/company/[company_name]`
    *   Report: `/company/[company_name]/report`
*   **Selectors:**
    *   Search Input: `input[type="text"]` or `[data-testid="search-input"]`
    *   Submit Button: `button[type="submit"]`
    *   Analysis Status: Elements containing "Researching", "Analyzing".
    *   Score Badge: Element containing the numeric score.
