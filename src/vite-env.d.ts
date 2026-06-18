/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_IMAGE_PATH?: string;
  readonly REACT_APP_API_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
