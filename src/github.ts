import { createAppAuth } from '@octokit/auth-app';
import { Octokit } from '@octokit/rest';
import { config } from './config.js';

export function getInstallationClient(installationId: number): Octokit {
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: config.github.appId,
      privateKey: config.github.privateKey,
      installationId,
    },
  });
}

export async function getPrDiff(
  octokit: Octokit,
  owner: string,
  repo: string,
  pullNumber: number,
): Promise<string> {
  const { data } = await octokit.pulls.get({
    owner,
    repo,
    pull_number: pullNumber,
    mediaType: { format: 'diff' },
  });
  return data as unknown as string;
}

export async function postReviewComment(
  octokit: Octokit,
  owner: string,
  repo: string,
  pullNumber: number,
  body: string,
): Promise<void> {
  await octokit.issues.createComment({
    owner,
    repo,
    issue_number: pullNumber,
    body: `🤖 **prbot review**\n\n${body}\n\n---\n*Powered by [prbot](https://github.com/niklasmarderx/prbot) · model: \`${config.llm.model}\`*`,
  });
}

export async function deleteExistingBotComments(
  octokit: Octokit,
  owner: string,
  repo: string,
  pullNumber: number,
  botLogin: string,
): Promise<void> {
  const { data: comments } = await octokit.issues.listComments({
    owner,
    repo,
    issue_number: pullNumber,
  });

  for (const comment of comments) {
    if (comment.user?.login === botLogin && comment.body?.includes('🤖 **prbot review**')) {
      await octokit.issues.deleteComment({ owner, repo, comment_id: comment.id });
    }
  }
}
