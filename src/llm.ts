import OpenAI from 'openai';
import { config } from './config.js';

const client = new OpenAI({
  baseURL: config.llm.baseUrl,
  apiKey: config.llm.apiKey,
});

const SYSTEM_PROMPT = `You are an expert code reviewer. Your job is to review pull request diffs and provide concise, actionable feedback.

Focus on:
- Bugs and correctness issues
- Security vulnerabilities
- Performance problems
- Code clarity and maintainability

Format your review as markdown. Use bullet points. Be direct and specific — mention file names and line numbers.
If the code looks good, say so briefly. Keep the review under 400 words.`;

export async function reviewDiff(diff: string, prTitle: string): Promise<string> {
  const truncated = diff.length > config.review.maxDiffLines * 80
    ? diff.slice(0, config.review.maxDiffLines * 80) + '\n\n... (diff truncated)'
    : diff;

  const response = await client.chat.completions.create({
    model: config.llm.model,
    max_tokens: config.llm.maxTokens,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Please review this pull request.\n\n**Title:** ${prTitle}\n\n**Diff:**\n\`\`\`diff\n${truncated}\n\`\`\``,
      },
    ],
  });

  return response.choices[0]?.message?.content ?? 'No review generated.';
}
