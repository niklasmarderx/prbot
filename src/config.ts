export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),

  github: {
    appId: process.env.GITHUB_APP_ID ?? '',
    privateKey: (process.env.GITHUB_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET ?? '',
  },

  llm: {
    baseUrl: process.env.LLM_BASE_URL ?? 'http://localhost:11434/v1',
    apiKey: process.env.LLM_API_KEY ?? 'ollama',
    model: process.env.LLM_MODEL ?? 'llama3.2',
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS ?? '2048', 10),
  },

  review: {
    maxDiffLines: parseInt(process.env.MAX_DIFF_LINES ?? '500', 10),
    language: process.env.REVIEW_LANGUAGE ?? 'en',
  },
};
