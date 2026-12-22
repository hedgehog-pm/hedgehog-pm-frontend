/// <reference types="vite/client" />
/// <reference types="vite/client" />

/// <reference types="vite/client" />

declare module "*.module.scss" {
  const classes: Record<string, string>;
  export default classes;
}

declare module "*.scss" {
  const classes: Record<string, string>;
  export default classes;
}

/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
  readonly VITE_USER_API: string;
  readonly VITE_CLASS_API: string;
  readonly VITE_RATING_API: string;
  readonly VITE_CHECKER_API: string;
  readonly VITE_TSU_AUTH_URL: string;
  readonly VITE_TASK_BANK_URL: string;
  readonly VITE_VM_RUNNER_API: string;
  readonly VITE_DIAGRAM_TESTING_MODULE_API: string;

  readonly VITE_TSU_APPLICATION_ID?: string;

  readonly VITE_HOSTNAME_1?: string;
  readonly VITE_HOSTNAME_2?: string;

  readonly VITE_TSU_APPLICATION_ID_1?: string;
  readonly VITE_TSU_APPLICATION_ID_2?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
