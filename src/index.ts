import express from 'express';
import { config } from './config.js';
import { deleteExistingBotComments, getInstallationClient, getPrDiff, postReviewComment } from './github.js';
import { reviewDiff } from './llm.js';
import { verifySignature } from './webhook.js';

const app = express();

app.use(express.json({
  verify: (req: express.Request & { rawBody?: string }, _res, buf) => {
    req.rawBody = buf.toString();
  },
}));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', model: config.llm.model, baseUrl: config.llm.baseUrl });
});

app.post('/webhook', async (req, res) => {
  const sig = req.headers['x-hub-signature-256'] as string;
  const rawBody = (req as express.Request & { rawBody?: string }).rawBody ?? '';

  if (sig && !verifySignature(rawBody, sig)) {
    res.status(401).send('Invalid signature');
    return;
  }

  const event = req.headers['x-github-event'];
  const payload = req.body;

  if (event !== 'pull_request') {
    res.status(200).send('ignored');
    return;
  }

  const { action, pull_request: pr, repository, installation } = payload;
  if (!['opened', 'synchronize', 'reopened'].includes(action)) {
    res.status(200).send('ignored');
    return;
  }

  res.status(202).send('accepted');

  try {
    const octokit = getInstallationClient(installation.id);
    const owner = repository.owner.login;
    const repo = repository.name;
    const pullNumber = pr.number;

    const { data: appData } = await octokit.apps.getAuthenticated();
    const botLogin = `${appData?.slug ?? 'prbot'}[bot]`;

    const [diff] = await Promise.all([
      getPrDiff(octokit, owner, repo, pullNumber),
      deleteExistingBotComments(octokit, owner, repo, pullNumber, botLogin),
    ]);

    if (!diff || diff.trim() === '') {
      console.log(`PR #${pullNumber} has no diff, skipping`);
      return;
    }

    console.log(`Reviewing PR #${pullNumber} in ${owner}/${repo} (${diff.length} bytes)`);
    const review = await reviewDiff(diff, pr.title);
    await postReviewComment(octokit, owner, repo, pullNumber, review);
    console.log(`Posted review for PR #${pullNumber}`);
  } catch (err) {
    console.error('Review failed:', err);
  }
});

app.listen(config.port, () => {
  console.log(`prbot listening on :${config.port}`);
  console.log(`LLM: ${config.llm.model} @ ${config.llm.baseUrl}`);
});
