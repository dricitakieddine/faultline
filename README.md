# FAULTLINE

Deterministic safety evals for industrial AI. A four-route React + Vite site
(`/`, `/workbench`, `/pricing`, `/pilot`) with Anime.js 5 motion and EN / FR / AR (RTL) support.

## Local development

```bash
npm install
npm run dev     # http://localhost:3000/faultline/
npm run build   # tsc --noEmit && vite build -> dist/
npm run preview
```

The site is built for the GitHub Pages project URL `https://<user>.github.io/faultline/`.
If the repo name changes or you use a custom domain, update `base` in `vite.config.ts`
(and the matching `base` value in `public/404.html`).

## Environment variables

- `VITE_FORM_ENDPOINT` — optional. URL that accepts a JSON `POST` for the `/pilot` intake form
  (for example Formspree `https://formspree.io/f/<id>` or Web3Forms `https://api.web3forms.com/submit`
  with your access key). Leave it unset to keep the local demo confirmation state. If the request
  fails, the form shows an error and a button to fall back to the demo confirmation.
- `VITE_SITE_URL` — optional at build time. Absolute site URL used for the canonical link and
  Open Graph / Twitter image tags. The Pages workflow sets it automatically to
  `https://<owner>.github.io/<repo>`.

## Free tier setup

These free-tier services are for future **server/scripts-only** integrations. Do not put
provider secrets in browser code, prefix them with `VITE_`, or store them in a client-side
`.env.local` file. Keep real credentials in a private server/scripts environment; never commit
secrets. No email, database, or generative-AI integration is currently wired into the browser app.

- **Email**: Brevo (9,000 emails/month) — <https://www.brevo.com/free/> or
  Resend (3,000 emails/month) — <https://resend.com/free/>. Use `BREVO_API_KEY` or
  `RESEND_API_KEY` only in server/scripts code.
- **Database**: Neon Postgres (0.5 GB/project, 100 CU-hrs/month) — <https://neon.tech/pricing>.
  Use `DATABASE_URL` only in server/scripts code.
- **Generative AI**: Google AI Studio (Gemini Flash) —
  <https://makersuite.google.com/app/apikey> or OpenRouter free models —
  <https://openrouter.ai/models?free=true>. Use `GEMINI_API_KEY` or `OPENROUTER_API_KEY`
  only in server/scripts code.

See `.env.example` for placeholder names and free-tier links; it is not a file of real credentials.

Example `.env.local`:

```bash
VITE_FORM_ENDPOINT=https://formspree.io/f/your-form-id
```

## GitHub Pages deployment

1. Push to `main`. `.github/workflows/deploy.yml` runs `npm ci`, `npm run build` and publishes
   `dist/` with the official GitHub Actions Pages workflow. It sets `VITE_SITE_URL` from the
   repository owner and name.
2. In the repo, open **Settings → Pages → Build and deployment** and set **Source** to
   **GitHub Actions**.
3. Direct visits and refreshes on client routes (`/workbench?tab=gates`, `/pricing#faq`, `/pilot`)
   are handled by `public/404.html`, which redirects to the base URL with a `?redirect=` query
   parameter. The inline script in `index.html` restores the real path before the router starts.
