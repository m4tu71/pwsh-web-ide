// Loads pwsh-engine from the static assets fetched by
// scripts/fetch-engine.mjs into public/pwsh-engine/.

export interface ExecuteResult {
  output: string;
  errors: string;
  warnings: string;
  hadErrors: boolean;
}

export interface PwshEngine {
  readonly version: string;
  execute(code: string): ExecuteResult;
  reset(): void;
}

let enginePromise: Promise<PwshEngine> | null = null;

export function loadEngine(): Promise<PwshEngine> {
  enginePromise ??= (async () => {
    const moduleUrl = new URL(
      `${import.meta.env.BASE_URL}pwsh-engine/index.js`,
      window.location.href,
    );
    const { createPwshEngine } = await import(/* @vite-ignore */ moduleUrl.href);
    return createPwshEngine({
      frameworkUrl: new URL(
        `${import.meta.env.BASE_URL}pwsh-engine/framework/`,
        window.location.href,
      ),
    }) as Promise<PwshEngine>;
  })();
  return enginePromise;
}
