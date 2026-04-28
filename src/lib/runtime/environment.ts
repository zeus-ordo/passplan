import { supportedDocumentLanguages } from '@/lib/schema/case-schema';

type EnvironmentInput = {
  OPENAI_API_KEY?: string | undefined;
  OPENAI_BASE_URL?: string | undefined;
  OPENAI_MODEL?: string | undefined;
  PDF_ENGINE?: string | undefined;
  NODE_ENV?: string | undefined;
  [key: string]: string | undefined;
};

export function getRuntimeEnvironmentStatus(environment: EnvironmentInput = process.env) {
  const hasAi = Boolean(environment.OPENAI_API_KEY);
  const pdfEngine = environment.PDF_ENGINE ?? 'word-com';
  const productionReady = hasAi && (pdfEngine === 'soffice' || pdfEngine === 'word-com');
  const status = productionReady ? 'ready' : 'degraded';

  return {
    status,
    readyForProduction: productionReady,
    ai: {
      available: hasAi,
      provider: hasAi ? 'openai-compatible' : 'fallback-only',
      baseUrl: environment.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
      model: environment.OPENAI_MODEL ?? 'gpt-4.1-mini',
    },
    pdf: {
      configuredEngine: pdfEngine,
      primaryEngine: 'soffice',
      fallbackEngine: 'word-com',
      note: 'Production deployment should provide LibreOffice or Microsoft Word COM automation.',
    },
    storage: {
      mode: 'file-system',
      futureModes: ['database', 'object-storage'],
      caseDirectory: 'data/cases',
      assetDirectory: 'data/cases/assets',
    },
    environment: {
      nodeEnv: environment.NODE_ENV ?? 'development',
    },
    supportedDocumentLanguages,
  };
}
