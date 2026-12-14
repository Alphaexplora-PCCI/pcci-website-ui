/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the PCCI API (pcci-backend-v1), e.g. http://localhost:4000/api/v1 */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
