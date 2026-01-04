# Ethics App Specification: Company Ethics Explorer

This document serves as the comprehensive specification for building the **Company Ethics Explorer**, a web application that aggregates information about companies to provide users with clear, accessible ethics assessments.

## 1. Project Overview

The goal of this application is to democratize access to corporate ethics information. Instead of reading through dense sustainability reports or scattered news articles, users can search for a company and receive an immediate, easy-to-understand "ethics label."

**Key Features:**
*   **Company Search:** Users can search for any major company or brand.
*   **Automated Aggregation:** The system scrapes relevant articles, legal summaries, NGO ratings, and news from the web.
*   **LLM Analysis:** An LLM processes the raw text to identify key ethical issues across five domains: Customers, Workers, Communities/Culture, Environment, and Governance.
*   **"Ethics Label" Card:** A short, high-level summary (the "Short View") designed for quick decision-making.
*   **"Learn More" Report:** A detailed, research-grade report (the "Long View") for users who want deep dives and sources.

---

## 2. Technical Stack Assumptions

While the architecture is flexible, this specification assumes the following modern stack for concreteness:

*   **Frontend:** [Next.js](https://nextjs.org/) (React) with TypeScript and Tailwind CSS.
*   **Backend:** Next.js API Routes (Serverless functions) or a dedicated Node.js/Express service.
*   **Database:** PostgreSQL (e.g., via Supabase or Neon) to store company records, scraped contexts, and generated reports.
*   **LLM Integration:** A generic `LLMService` wrapper. This allows swapping providers (OpenAI GPT-4, Anthropic Claude 3.5, etc.) without changing application logic.
*   **Scraping:** A combination of a Search API (e.g., Bing/Google Custom Search) and a headless browser or fetcher (e.g., Puppeteer or Cheerio) with a readability parser (e.g., Mozilla's Readability).

---

## 3. Data Model and JSON Schemas

### 3.1. Ethics Assessment Schema (Core Analysis)

This JSON object is the primary output of the analysis phase.

```json
{
  "company_name": "string",
  "sector": "string",
  "overall_ethics_rating": "Positive" | "Mostly Positive" | "Mixed" | "Mostly Negative" | "Negative" | "Not Enough Information",
  "ethics_confidence": "High" | "Medium" | "Low",
  "ethics_tags": ["string", "string", "string"], // e.g., ["Supply Chain Issues", "Green Energy Leader"]
  "headline_verdict": "string", // 1 sentence high-level verdict
  "short_summary": "string", // 2-3 sentences max
  "ethics_breakdown": {
    "customers": {
      "rating": "Positive" | "Mixed" | "Negative" | "Unknown",
      "summary": "string"
    },
    "workers": {
      "rating": "Positive" | "Mixed" | "Negative" | "Unknown",
      "summary": "string"
    },
    "communities_culture": {
      "rating": "Positive" | "Mixed" | "Negative" | "Unknown",
      "summary": "string"
    },
    "environment": {
      "rating": "Positive" | "Mixed" | "Negative" | "Unknown",
      "summary": "string"
    },
    "governance": {
      "rating": "Positive" | "Mixed" | "Negative" | "Unknown",
      "summary": "string"
    }
  },
  "key_evidence_bullets": ["string", "string"], // Factual bullets extracted from context
  "learn_more_document_outline": ["string", "string"] // Suggested headings for the long report
}
```

### 3.2. Short Card Copy Schema

Used for the UI "Ethics Label" card.

```json
{
  "card_label": "string", // 3-5 words, e.g., "Ethically Mixed Record"
  "card_body": "string"   // 1-2 short sentences, max ~220 chars
}
```

### 3.3. Long Report Schema

The long report is primarily a Markdown string, but stored with metadata.

```json
{
  "report_markdown": "string", // The full markdown content
  "generated_at": "ISO-8601 Date String",
  "sources_used": [
    {
      "title": "string",
      "url": "string"
    }
  ]
}
```

---

## 4. Web Scraping & Ingestion Plan

### 4.1. High-Level Architecture

The **Scraper Service** is an asynchronous job runner. It does not scrape in real-time during the user request if possible (due to latency), but for a prototype, it can be a long-running request (30-60s).

**Inputs:** `company_name`
**Outputs:** Array of `ContextDocument` objects.

### 4.2. Workflow Pseudocode

```typescript
async function scrapeContext(companyName: string): Promise<ContextDocument[]> {
  // 1. Search Phase
  // Use a Search API (Bing/Google) to find relevant URLs.
  // Queries: "${companyName} ethics", "${companyName} controversy", "${companyName} sustainability report", "${companyName} lawsuit"
  const searchResults = await searchApi.query(`"${companyName}" ethics controversy environment labor`);

  // 2. Filter Phase
  // Filter out irrelevant domains (e.g., social media feeds, login pages).
  // Prioritize: News outlets, Wikipedia, NGO reports, Official corporate sites.
  const filteredUrls = filterUrls(searchResults).slice(0, 10); // Limit to top 10

  // 3. Fetch & Parse Phase
  const contextDocs = [];
  for (const url of filteredUrls) {
    try {
      const html = await fetchWithTimeout(url, 5000); // 5s timeout
      const article = parseReadability(html); // Extract main text
      
      if (article.textContent.length > 500) { // Min length check
        contextDocs.push({
          url: url,
          title: article.title,
          snippet: article.excerpt,
          full_text: article.textContent.substring(0, 10000) // Truncate very long texts
        });
      }
    } catch (e) {
      console.warn(`Failed to scrape ${url}`, e);
    }
  }

  return contextDocs;
}
```

### 4.3. Context Bundle Structure

This is the data passed to the LLM.

```json
[
  {
    "url": "https://en.wikipedia.org/wiki/Deckers_Brands",
    "title": "Deckers Brands - Wikipedia",
    "snippet": "Deckers Brands is a footwear designer...",
    "full_text": "Deckers Brands is a footwear designer and distributor... [Full text content]..."
  },
  {
    "url": "https://www.news.com.au/finance/business/retail/ugg-boot-feud...",
    "title": "UGG boot feud: Australian shoemakers vs US giant",
    "snippet": "Australian manufacturers are fighting for the right to use the word 'ugg'...",
    "full_text": "The battle over the word 'ugg' has been ongoing for decades... [Full text content]..."
  }
]
```

### 4.4. Scraping Ethics & Limits
*   **Robots.txt:** Respect `User-agent: * Disallow: /` where possible.
*   **Rate Limiting:** Do not hammer a single domain. Add a 1-second delay between requests if multiple results come from the same domain.
*   **Identification:** Set a custom User-Agent header: `User-Agent: EthicsExplorerBot/1.0 (+https://your-site.com/bot)`.

---

## 5. LLM Prompt Designs

These prompts are the core intelligence of the system.

### 5.1. ETHICS SUMMARY PROMPT (Analysis)

**System Prompt:**
You are an expert corporate ethics analyst. Your job is to objectively analyze text sources about a company and produce a structured ethics assessment. You are neutral, factual, and cautious.

**User Prompt:**
```markdown
Analyze the following CONTEXT documents regarding the company: "{{COMPANY_NAME}}".

CONTEXT:
{{JSON_STRING_OF_CONTEXT_DOCUMENTS}}

TASK:
1. Read the context carefully.
2. Identify ethical issues, controversies, or positive actions in 5 areas: Customers, Workers, Communities/Culture, Environment, Governance.
3. Determine an `overall_ethics_rating` from this list: [Positive, Mostly Positive, Mixed, Mostly Negative, Negative, Not Enough Information].
4. Assign an `ethics_confidence` (High/Medium/Low) based on the quantity and quality of sources.
5. Extract 4-10 short `ethics_tags` (e.g., "Deforestation", "Fair Wages", "Data Privacy").
6. Write a `headline_verdict` (1 sentence).
7. Write a `short_summary` (2-3 sentences).
8. Provide a breakdown for each of the 5 areas.
9. List `key_evidence_bullets` (facts found in text).
10. Propose an outline for a detailed report.

CONSTRAINTS:
- Output ONLY valid JSON matching the schema below.
- Do not invent facts. If information is missing for a category, mark it as "Unknown" and rating "Unknown".
- Be objective.

SCHEMA:
{
  "company_name": "{{COMPANY_NAME}}",
  "sector": "string",
  "overall_ethics_rating": "string",
  "ethics_confidence": "string",
  "ethics_tags": ["string"],
  "headline_verdict": "string",
  "short_summary": "string",
  "ethics_breakdown": {
    "customers": { "rating": "string", "summary": "string" },
    "workers": { "rating": "string", "summary": "string" },
    "communities_culture": { "rating": "string", "summary": "string" },
    "environment": { "rating": "string", "summary": "string" },
    "governance": { "rating": "string", "summary": "string" }
  },
  "key_evidence_bullets": ["string"],
  "learn_more_document_outline": ["string"]
}
```

### 5.2. CARD COPY PROMPT (UX Writing)

**System Prompt:**
You are a UX writer for a consumer app. You translate complex data into simple, calm, and helpful text.

**User Prompt:**
```markdown
Based on the following Ethics Assessment JSON, generate the copy for a small UI card.

INPUT JSON:
{{ETHICS_ASSESSMENT_JSON}}

TASK:
1. `card_label`: A 3-5 word summary label (e.g., "Ethically Mixed Record").
2. `card_body`: A 1-2 sentence summary (max 220 chars) explaining the rating to a layperson.

TONE:
Clear, calm, non-judgmental, plain language.

OUTPUT JSON:
{
  "card_label": "string",
  "card_body": "string"
}
```

### 5.3. LEARN MORE REPORT PROMPT (Detailed View)

**System Prompt:**
You are an investigative journalist writing a balanced report. You rely strictly on provided sources.

**User Prompt:**
```markdown
Write a detailed "Learn More" report for {{COMPANY_NAME}} based on the provided assessment and context.

ASSESSMENT:
{{ETHICS_ASSESSMENT_JSON}}

CONTEXT:
{{JSON_STRING_OF_CONTEXT_DOCUMENTS}}

TASK:
Produce a Markdown document.

STRUCTURE:
1. **Title & Intro**: Brief overview.
2. **Domain Sections**: For each domain (Customers, Workers, Communities, Environment, Governance):
   - **Facts from sources**: What actually happened?
   - **Interpretation**: Why does this matter ethically?
3. **Decision Impact**: "How this might affect your decision" (3-5 bullets).
4. **Sources**: List the titles and URLs from the context that were used.

CONSTRAINTS:
- Use Markdown headers (##, ###).
- Do not give legal or financial advice.
- If evidence is weak, explicitly state "Limited information available."
- Cite sources by referring to the titles in the context.

OUTPUT:
Markdown string only.
```

---

## 6. Backend API Design

The API orchestrates the flow.

### 6.1. Endpoints

1.  **`POST /api/company/search`**
    *   **Input:** `{ "query": "Deckers" }`
    *   **Logic:** Searches DB for existing records. If not found, creates a placeholder record.
    *   **Output:** `[{ "id": "123", "name": "Deckers Outdoor Corp", "status": "analyzed" | "pending" | "new" }]`

2.  **`POST /api/company/:id/scrape`**
    *   **Input:** None (uses ID).
    *   **Logic:** Triggers the scraping service. Stores `ContextDocument[]` in DB. Updates status to `scraped`.
    *   **Output:** `{ "success": true, "source_count": 8 }`

3.  **`POST /api/company/:id/analyze`**
    *   **Input:** None.
    *   **Logic:** Fetches `ContextDocument[]` from DB. Calls LLM with **Prompt 5.1**. Stores `EthicsAssessment` JSON. Calls LLM with **Prompt 5.2** for card copy.
    *   **Output:** `{ "success": true, "rating": "Mixed" }`

4.  **`GET /api/company/:id/summary`**
    *   **Input:** None.
    *   **Logic:** Returns the `EthicsAssessment` (subset) and `CardCopy`.
    *   **Output:** JSON object for the frontend "Short View".

5.  **`GET /api/company/:id/report`**
    *   **Input:** None.
    *   **Logic:** Checks if report exists. If not, calls LLM with **Prompt 5.3** and stores it. Returns Markdown.
    *   **Output:** `{ "markdown": "# Report..." }`

---

## 7. UI Design Plan

### 7.1. Global Layout
*   **Header:** Logo (Left), Search Icon (Right).
*   **Footer:** "About", "Methodology", "Disclaimer".

### 7.2. Page 1: Home / Search
*   **Hero Section:** "Check the ethics of the brands you buy."
*   **Search Bar:** Large, centered input field.
*   **Recent/Trending:** Horizontal scroll of previously analyzed companies (e.g., "Patagonia", "Nestle", "Shein").

### 7.3. Page 2: Company Ethics View (The "Card")
*   **Top Bar:** Back button, Company Name, Sector (e.g., "Apparel").
*   **Main Card (Center Screen):**
    *   **Rating Badge:** Large colored pill (Green/Yellow/Red) with text (e.g., "Mixed").
    *   **Headline:** `card_label` (e.g., "Ethically Mixed Record").
    *   **Tags:** Flex-wrap row of pills (e.g., "Labor Disputes", "Sustainable Materials").
    *   **Summary Text:** `card_body` text.
    *   **Action:** Large "Learn More" button.
*   **Metadata:** "Confidence: Medium" | "Last Updated: Dec 2025".

### 7.4. Page 3: Learn More View (The "Report")
*   **Navigation:** "Back to Summary" sticky header.
*   **Content:**
    *   Rendered Markdown.
    *   Use distinct styling for "Facts" (neutral background) vs "Interpretation" (light accent background).
*   **Sources Section:** List of links at the bottom.

---

## 8. Example Walkthrough: Deckers / UGG

1.  **User Action:** User types "Deckers / UGG" into the search bar.
2.  **System:**
    *   Scraper finds articles about "UGG trademark disputes in Australia" and "Deckers sustainability report 2024".
    *   Context is saved.
3.  **Analysis (LLM):**
    *   Identifies:
        *   *Governance/Culture:* Aggressive trademark enforcement against small Australian makers (Negative).
        *   *Environment:* Strong sustainability goals in 2024 report (Positive).
        *   *Labor:* Standard supply chain auditing (Neutral/Mixed).
    *   **Result:** `overall_ethics_rating`: "Mixed".
4.  **Card Generation:**
    *   `card_label`: "Complex Ethical Profile"
    *   `card_body`: "Deckers (UGG) has strong environmental targets but faces significant criticism for aggressive trademark enforcement against Australian manufacturers."
5.  **User View:** User sees the "Mixed" badge and the summary. They click "Learn More".
6.  **Report Generation:**
    *   The LLM writes a report detailing the "UGG" name dispute as a cultural appropriation issue, balanced against their corporate environmental progress.

---

## 9. Implementation Checklist

Use this checklist to track progress.

- [ ] **Project Setup**
    - [ ] Initialize Next.js project with TypeScript.
    - [ ] Set up PostgreSQL database and define schemas (Company, Context, Assessment).
- [ ] **Scraping Service**
    - [ ] Implement Search API integration (Bing/Google).
    - [ ] Implement HTML fetcher and Readability parser.
    - [ ] Create `scrapeContext` function with rate limiting.
- [ ] **LLM Integration**
    - [ ] Create generic `LLMService` class.
    - [ ] Implement `analyzeEthics` (Prompt 5.1).
    - [ ] Implement `generateCardCopy` (Prompt 5.2).
    - [ ] Implement `generateReport` (Prompt 5.3).
- [ ] **API Development**
    - [ ] Build `POST /search`, `POST /scrape`, `POST /analyze` endpoints.
    - [ ] Build `GET /summary` and `GET /report` endpoints.
- [ ] **Frontend Development**
    - [ ] Build Home/Search page.
    - [ ] Build "Ethics Card" component and view.
    - [ ] Build "Markdown Report" renderer (using `react-markdown`).
- [ ] **Refinement**
    - [ ] Add error handling for "No results found".
    - [ ] Add loading states (skeletons) for long-running scrape jobs.
    - [ ] Verify LLM outputs against the JSON schema (using Zod or similar).
