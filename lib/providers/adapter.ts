/**
 * Server-side provider adapters.
 *
 * These adapters are the ONLY place external learning services would ever be
 * wired in. They run server-side only, hold no keys in code, and are never
 * referenced by name anywhere in the UI or copy. Until a provider is
 * configured through environment variables, every capability reports
 * "not configured" and the API routes answer with a graceful JSON message.
 */

export interface TutorRequest {
  question: string;
  context?: string;
}

export interface TranslateRequest {
  text: string;
  from: string;
  to: string;
}

export interface ProviderAdapter {
  readonly configured: boolean;
  tutor(req: TutorRequest): Promise<{ answer: string }>;
  translate(req: TranslateRequest): Promise<{ text: string }>;
}

class NotConfiguredAdapter implements ProviderAdapter {
  readonly configured = false;

  async tutor(_req: TutorRequest): Promise<{ answer: string }> {
    throw new ProviderNotConfiguredError();
  }

  async translate(_req: TranslateRequest): Promise<{ text: string }> {
    throw new ProviderNotConfiguredError();
  }
}

export class ProviderNotConfiguredError extends Error {
  constructor() {
    super("provider_not_configured");
    this.name = "ProviderNotConfiguredError";
  }
}

export const providerAdapter: ProviderAdapter = new NotConfiguredAdapter();

export const NOT_CONFIGURED_BODY = {
  error: "not_configured",
  message: "Sèvis sa a poko konfigire. Tanpri eseye ankò pita.",
} as const;
