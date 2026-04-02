/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_WS_URL: string;
  readonly VITE_MAPBOX_TOKEN: string;
  readonly VITE_OPENAI_API_KEY: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
}