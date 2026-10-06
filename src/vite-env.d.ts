/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Node.js API, e.g. https://api.pccinewmarikina.ph */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
