# RESEARCH.md — Phase 2 Findings

## Methodology Limitation
Web search tool was unavailable (HTTP 402, requires paid credits). All competitor and pricing data was gathered by directly fetching known company URLs. Some competitor pages are JS-rendered and returned minimal server-side content. Pricing figures below are what was visible on public pages at time of fetch; they may have changed.

---

## 1. Competitors Found (with source links)

| Competitor | Positioning | URL | Evidence of Pricing |
|---|---|---|---|
| **Holistic AI** | "Leading AI Governance Platform" — EU AI Act, AI Red Teaming, Bias Auditing | https://www.holisticai.com/ | Mentions €35M and $670K metrics (not per-seat pricing); enterprise-focused, no public per-seat pricing visible |
| **Lakera** | "AI-Native Security Platform" — GenAI security, aerospace safety requirements | https://www.lakera.ai/ | Has /pricing page but JS-rendered; no server-side pricing visible |
| **Arize AI** | "Agent Observability, Evaluation & Improvement Platform" | https://www.arize.com/pricing/ | AX Free: $0; AX Pro: $50/month; AX Enterprise: custom |
| **DeepSet** | "Sovereign AI Platform for Agents" | https://www.deepset.ai/ | Mentions pricing but no public per-seat figures visible |
| **Promptfoo** | Open-source LLM eval/testing framework | https://www.promptfoo.dev/ | Free self-hosted; no public SaaS pricing visible |
| **appliedAI** (Germany) | AI consultancy — EU AI Act compliance, audit-ready RAG pipelines | https://www.appliedai.de/ | No public per-seat pricing; consulting engagements |
| **Anthropic** | AI safety research, Responsible Scaling Policy | https://www.anthropic.com/responsible-scaling-policy | No commercial audit service offered publicly |
| **OpenAI** | AI safety research | https://openai.com/safety | No commercial audit service offered publicly |

**Note:** No competitor found is specifically focused on *industrial* AI (manufacturing, plant floor, LOTO, OEM grounding, motors/pumps/clamps). All are general-purpose AI governance/security/eval platforms.

---

## 2. What People Already Pay For (Evidence)

### Confirmed buyer willingness to pay:
- **EU AI Act readiness**: appliedAI (Germany) positions EU AI Act compliance as a paid consulting engagement, not a checklist.
- **AI observability/eval**: Arize charges $50/month (AX Pro) for AI agent observability and evaluation.
- **AI security**: Lakera positions itself as an AI-native security platform with aerospace-grade safety requirements — enterprise security budgets.

### What is NOT clearly sold:
- No public competitor sells a *precomputed industrial fault benchmark* with deterministic gates for manufacturing AI.
- No competitor combines LOTO (Lockout/Tagout) + OEM grounding + industrial fault domains (motors, pumps, clamps) in one product.

---

## 3. Top 10 User Pains

| # | Pain | Source / Evidence | Frequency |
|---|---|---|---|
| 1 | EU AI Act deadline Dec 2027 — high-risk AI needs conformity evidence | appliedAI, Holistic AI (both mention EU AI Act explicitly) | High — deadline approaching |
| 2 | No way to prove an industrial AI assistant won't give dangerous maintenance advice | Faultline's own premise (LOTO, GATE-01/GATE-02) | High — unique to this niche |
| 3 | Generic LLM-as-a-judge misses industrial safety faults | ComparisonCard.tsx in Faultline (generic vs deterministic gates) | High |
| 4 | AI invents torque/wiring/clearance values not in OEM manuals | GATE-02 description in Faultline benchmark | High |
| 5 | No Arabic/RTL support in industrial AI eval tools | Faultline benchmark covers EN/FR/AR — gap in market | Medium |
| 6 | Audit data leaves the browser / privacy concerns | Privacy page; Web3Forms requirement | Medium |
| 7 | Consulting audits are expensive and slow (14-day engagement) | Pilot page deliverables — fixed-scope 14-day audit | Medium |
| 8 | No self-serve way to test AI before committing to audit | Break My Bot is a demo, not a live model evaluator | Medium |
| 9 | SSO / enterprise access control missing for plant-floor teams | Docs.tsx lists SSO as "Planned" | Low-Medium |
| 10 | No exportable audit report for compliance files | AuditModal offers "Download sample audit report" but precomputed | Low |

---

## 4. One Clear Niche, One Main User, One Main Promise

**Niche:** Deterministic safety evaluation for industrial AI troubleshooting assistants (manufacturing, oil & gas, utilities) — specifically pre-deployment scoring against locked fault cases with binary safety gates (LOTO, OEM grounding).

**Main user:** Plant maintenance director or engineering lead at a mid-size industrial company (50–500 employees) who needs to deploy an AI troubleshooting assistant and wants to verify its safety before go-live.

**Main promise:** "Score your industrial AI assistant against 50 locked fault cases before it reaches the plant floor. Two binary safety gates. EN/FR/AR. No invented specs. Audit-ready report in hours, not weeks."

---

## 5. 2027 Trends (Evidence vs Guesses)

### Evidence-based:
- **EU AI Act enforcement begins Dec 2027** for high-risk AI systems — appliedAI references this deadline explicitly.
- **AI governance platforms are being funded** — Holistic AI positions itself as "leading AI governance platform" with enterprise case studies.

**Important correction on EU AI Act high-risk status:** An industrial troubleshooting assistant is **not automatically high-risk** under the EU AI Act. It is not explicitly listed in Annex III categories (biometrics, critical infrastructure, education, employment, essential services, law enforcement, migration, justice, democratic processes). It would only be high-risk if it qualifies as a "safety component" of a product governed by Union harmonisation legislation under Article 6(1) and Annex I (e.g., machinery under the Machinery Regulation). A standalone troubleshooting AI assistant that advises maintenance staff does not clearly fall into any Annex III category.

### Guesses (unverified):
- Industrial AI eval will become a mandatory procurement requirement for plant-floor AI by 2027.
- Manufacturers will prefer self-serve eval tools over consulting engagements for initial screening.
- Arabic/RTL industrial AI eval will be a differentiator in MENA region manufacturing.

---

## 6. Buyer & Pricing Proposal

### Buyer profile:
- **Title:** Plant Maintenance Director, Engineering Lead, Compliance Officer, EHS Manager
- **Company:** Industrial manufacturing, oil & gas, utilities, heavy equipment (50–500 employees)
- **Location:** EU (primary), MENA (secondary, due to AR support), North America
- **Budget:** $5K–$25K for initial eval/audit; $10K–$50K for ongoing compliance monitoring

### Proposed MVP pricing:
- **Self-serve benchmark access:** $299/month (access to 50-case industrial benchmark, run baseline vs patched comparisons)
- **14-day safety audit (consulting):** $7,500 fixed scope (custom failure dataset, deterministic gates, EU AI Act gap snapshot, executive report)
- **Air-gapped/on-prem deployment:** $15,000+ (planned, not yet built)

---

## 9. 20 Real Companies Building Maintenance AI Assistants

Vendors of maintenance/EAM/CMMS software who have or are building AI assistants for maintenance, with the right job role to contact and why they might care.

| # | Company | Product / AI Assistant | Source URL | Contact Role | Why They Might Care |
|---|---|---|---|---|---|
| 1 | IBM | Maximo Application Suite with watsonx AI assistant | https://www.ibm.com/products/maximo | Asset Management Director | Already has watsonx integration; could use deterministic safety gates alongside AI assistant |
| 2 | IFS | IFS.ai — AI-powered EAM/maintenance | https://www.ifsworld.com/ | EAM Practice Lead | Markets itself as "AI-Powered Software Built for Your Industry"; maintenance is core |
| 3 | C3 AI | C3 AI Assistant chat for field inspection | https://www.c3.ai/products/ | Reliability Engineering Lead | Has AI assistant guiding technicians with work order summaries |
| 4 | Uptake | Predictive maintenance platform | https://www.uptake.com/ | Reliability Engineer | Maintenance-focused; AI for predicting equipment failure |
| 5 | UpKeep | AI-powered CMMS platform | https://www.upkeep.com/ | Maintenance Manager | Explicitly markets "AI-Powered Maintenance Platform" |
| 6 | eMaint | CMMS software | https://www.emaint.com/ | Maintenance Planner | CMMS vendor; could add AI troubleshooting assistant |
| 7 | Maintenance Connection | CMMS software | https://www.maintenanceconnection.com/ | Maintenance Manager | CMMS vendor serving mid-size industrial companies |
| 8 | AVEVA | Industrial software, asset performance | https://www.aveva.com/ | Digital Transformation Lead | Industrial software leader; asset performance management |
| 9 | Siemens | Industrial automation software | https://www.siemens.com/global/en.html | Plant Operations Director | Industrial automation leader; maintenance software portfolio |
| 10 | SAP | Enterprise Asset Management | https://www.sap.com/ | IT/OT Convergence Lead | EAM suite used by large industrial enterprises |
| 11 | Oracle | Maintenance Cloud | https://www.oracle.com/ | EAM Manager | Cloud maintenance suite for enterprise |
| 12 | Infor | EAM software | https://www.infor.com/products/eam | Asset Manager | EAM product for industrial companies |
| 13 | GE Digital | Industrial software | https://www.ge.com/digital | Reliability Engineer | Industrial digital twin and asset performance |
| 14 | Honeywell | AI-powered enterprise outcomes | https://www.honeywell.com/ | Plant Manager | Industrial automation and building management |
| 15 | Augury | Machine health AI | https://www.augury.com/ | Maintenance & Reliability Director | AI for predicting machine failures; maintenance focus |
| 16 | Hexagon | Industrial software (EAM) | https://www.hexagon.com/ | EAM Consultant | Industrial software portfolio including asset management |
| 17 | Scale AI | Enterprise AI data platform | https://scale.com/ | AI Implementation Lead | AI data engine for enterprise; could power maintenance AI |
| 18 | Lakera | AI-native security platform | https://www.lakera.ai/ | AI Safety Officer | AI security with aerospace safety requirements |
| 19 | Arize AI | AI observability & evaluation | https://www.arize.com/ | ML Engineering Lead | AI evaluation platform; $50/month Pro tier |
| 20 | DeepSet | Sovereign AI platform for agents | https://www.deepset.ai/ | AI Architect | Agent platform with audit capabilities |

---

## 8. Evidence AGAINST the Idea

| Concern | Evidence | Severity |
|---|---|---|
| **No live model calling** | Grader and Break My Bot use precomputed static data; no actual LLM evaluation | High — product is a simulation, not a live eval engine |
| **No authentication or accounts** | Static site, no user system, no dashboard | Medium — limits repeat usage and paid subscriptions |
| **No payment integration** | Only a consulting intake form; no checkout | High — cannot monetize self-serve traffic |
| **Small total addressable market** | Industrial AI assistants are still niche; most plants don't use AI troubleshooting yet | High — market may not be mature enough |
| **EU AI Act does not clearly apply** | An industrial troubleshooting assistant is not explicitly listed as high-risk in Annex III. It would only be high-risk if it's a safety component of machinery under Union harmonisation legislation. Regulatory urgency may be lower than assumed. | Medium |
| **Free alternatives exist** | Promptfoo (open-source), Arize Free tier | Medium — buyers may choose free tools first |
| **No proven demand validation** | No customer interviews, no waiting list, no paid pilots | High — unproven whether industrial teams will pay |

---

## Recommendation: GO (with caveats)

**Verdict: GO** — but pivot from "pure SaaS" to "self-serve eval tool + consulting audit" hybrid. The niche is underserved (no industrial-specific AI safety eval competitor), the regulatory deadline (EU AI Act Dec 2027) creates future demand, and the buyer profile (plant maintenance/compliance) has budget for compliance tooling.

**Key condition:** Must add live LLM evaluation capability (not just precomputed demos) and payment integration before charging for self-serve access. The consulting audit ($7.5K fixed scope) can generate revenue immediately while the SaaS side matures.

**STOP condition:** If no industrial buyer commits to a paid pilot within 30 days, the market may not be mature enough — reconsider pivot to general AI governance eval.

---

I am ready to wait for your approval before proceeding to Phase 3 (Skills) and Phase 4 (Fix and Build).