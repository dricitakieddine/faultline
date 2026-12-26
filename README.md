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
