/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional form endpoint for the /pilot intake form. Accepts a JSON POST (Formspree, Web3Forms). */
  readonly VITE_FORM_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
