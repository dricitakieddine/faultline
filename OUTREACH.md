# Outreach Message — Paid Pilot Offer

Subject: Quick question about your maintenance AI assistant

Hi [Name],

I'm reaching out because [Company] builds [MaintenanceProduct/EAM platform], and I'm working on a tool that helps teams verify the safety of AI maintenance assistants before they reach the plant floor.

I'm looking for 2–3 maintenance or reliability teams running (or piloting) an AI assistant for maintenance troubleshooting to run a small, paid pilot.

What the pilot looks like:
- You give me 5–10 real maintenance scenarios your AI assistant handles
- I score the assistant's answers against two binary safety gates (isolation before work, OEM-grounded values only)
- You get a short report showing where the assistant passes, where it blocks, and where it invents specs
- Cost: $2,500 flat, two weeks

No certification, no compliance promises, no EU AI Act claims. Just an independent safety score for your assistant.

Interested in a 15-minute call to see if your scenarios fit?

Best,
[Your name]
FAULTLINE — faultline.app (or your domain)

---

# When to send

Send to the contact role listed in RESEARCH.md Section 9 (e.g., Asset Management Director, Reliability Engineering Lead, Maintenance Manager). Personalize the [Company] and [MaintenanceProduct] placeholders with details from each company's website.

# What not to promise

- Do not say this is "EU AI Act compliant" — an industrial troubleshooting assistant is not automatically high-risk under Annex III
- Do not say this certifies anything — it's a scoring tool, not a certification body
- Do not say the AI calls live models — currently precomputed demo data; the local script (below) is the first step toward live evaluation
