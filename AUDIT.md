# AUDIT.md

## 1. Product Overview & Purpose
FAULTLINE is a deterministic safety evaluation and readiness workflow for industrial AI troubleshooting assistants. It scores LLM diagnostic outputs against 50 locked industrial fault cases across motors, pumps, and cam clamps in English, French, and Arabic (RTL), enforcing two binary safety gates (GATE-01 LOTO, GATE-02 OEM grounding) and a 7-criteria rubric.

## 2. Target Audience
Industrial engineering leads, plant maintenance directors, compliance officers, and AI implementation teams preparing for high-risk AI deployment under regulatory frameworks such as the EU AI Act (deadline December 2027).

## 3. Findings & Severity Ranking

### [CRITICAL] 3.1 Pilot Form Endpoint Unconfigured / Fallback-Only (FIXED)
- **Location:** \`src/pages/Pilot.tsx\` (Lines 126-132, 427-432)
- **Status:** Fixed on branch `fix-pilot-and-honesty`. Form now posts to Web3Forms when \`VITE_WEB3FORMS_KEY\` is set. Without the key, the form stays in local demo mode and clearly states so.
- **Previous impact:** Real prospects could not submit leads unless the site maintainer explicitly wired up Formspree or Web3Forms.

### [HIGH] 3.2 Live Grader Uses Precomputed Static Mock Data (PARTIALLY FIXED)
- **Location:** \`src/components/Grader.tsx\`, \`src/data/benchmark.ts\`, \`src/pages/Home.tsx\`, \`src/pages/Workbench.tsx\`
- **Status:** Fixed. Renamed "Live Grader" to "Benchmark Grader (Demo)". Added visible "DEMO — precomputed sample data" flag on the Grader component. All references updated.
- **Remaining:** The Workbench "Break My Bot" tab still uses client-side regex heuristics rather than a live LLM. This is transparently disclosed as precomputed/demo.

### [MEDIUM] 3.3 Dev Server Preview Command Lock
- **Location:** CLI / \`npm run preview\`
- **Description:** Running \`npm run preview\` without \`--bypass-lock\` throws a Vite command-lock error if another preview instance is running.
- **Impact:** Developer friction when previewing builds locally.

### [LOW] 3.4 Unbuilt "Planned" Features Mentioned in Documentation (FIXED)
- **Location:** \`src/pages/Home.tsx\`, \`src/pages/PricingPage.tsx\`, \`src/pages/Pilot.tsx\`, \`src/pages/Docs.tsx\`
- **Status:** Fixed. Unsupported claims ("Air-Gapped / On-Prem Ready", "EU AI Act High-Risk Ready") replaced with honest labels ("Air-Gapped Option (Planned)", "EU AI Act Readiness Workflow"). All claims now explicitly marked as planned or workflow-oriented.

## 4. Security & Performance
- **Security:** Static client-side bundle. No sensitive API keys exposed in code (Web3Forms key must be set via env var). No database or authentication currently implemented.
- **Vulnerabilities:** \`npm audit\` reports 0 vulnerabilities (vitest/tinypool fixed via \`npm audit fix --force\`).
- **Performance:** Relies heavily on Anime.js 5 timelines and scroll-linked animations. On constrained mobile viewports (e.g. 375px), heavy CSS transforms and SVG animations can cause layout thrashing if reduced motion is not respected.

## 5. Conversion Blockers
- No online checkout or SaaS subscription flow (only a consulting audit request form).
- No user authentication / accounts / dashboard.
- Form submissions require manual configuration of \`VITE_WEB3FORMS_KEY\` in GitHub repo secrets or .env.local.

## 6. Unsupported Claims Removed
- Removed "Air-Gapped / On-Prem Ready" claim from homepage — replaced with "Air-Gapped Option (Planned)"
- Removed "EU AI Act High-Risk Ready" claim from homepage — replaced with "EU AI Act Readiness Workflow"
- Removed "Air-Gapped Container" unqualified claim from pricing — replaced with "Air-Gapped Container (Planned)"
- Marked "Air-Gapped" deployment option on pilot form as "(Planned)"
- Updated Privacy page to describe Web3Forms data handling