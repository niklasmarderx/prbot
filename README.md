# prbot

A GitHub PR Review Bot that uses any OpenAI-compatible LLM (Ollama by default) to automatically review pull requests and post feedback as comments.

## Features

- Works with any OpenAI-compatible LLM backend (Ollama, Groq, OpenAI, etc.)
- Automatically reviews PRs when opened, synchronized, or reopened
- Replaces its own previous comments on re-review (no spam)
- Configurable review language and diff size limit

## Setup

### 1. Create a GitHub App

1. Go to **GitHub Settings → Developer settings → GitHub Apps → New GitHub App**
2. Set the **Webhook URL** to your server (e.g. `https://your-server.com/webhook`)
3. Set a **Webhook secret** (save it for `.env`)
4. Under **Permissions**, grant:
   - **Pull requests**: Read & Write
   - **Contents**: Read-only
5. Subscribe to the **Pull request** event
6. Generate and download a **private key** (`.pem` file)
7. Install the app on your repos
8. Note the **App ID** and **Installation ID** (visible in the app's installation URL)

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your values
```

Required env vars:
- `GITHUB_APP_ID` — from your GitHub App settings
- `GITHUB_PRIVATE_KEY` — contents of the downloaded `.pem` file (use `\n` for newlines)
- `GITHUB_WEBHOOK_SECRET` — the secret you set in the app
- `GITHUB_INSTALLATION_ID` — from the app installation URL

### 3. Start Ollama (or another LLM)

```bash
ollama serve
ollama pull llama3.2
```

Or set `LLM_BASE_URL` to any OpenAI-compatible API.

### 4. Run prbot

```bash
npm install
npm run dev      # development (hot reload)
npm run build    # production build
npm start        # production
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP server port |
| `GITHUB_APP_ID` | — | GitHub App ID |
| `GITHUB_PRIVATE_KEY` | — | GitHub App private key |
| `GITHUB_WEBHOOK_SECRET` | — | Webhook HMAC secret |
| `GITHUB_INSTALLATION_ID` | — | App installation ID |
| `LLM_BASE_URL` | `http://localhost:11434/v1` | OpenAI-compatible API base URL |
| `LLM_API_KEY` | `ollama` | API key (use any string for Ollama) |
| `LLM_MODEL` | `llama3.2` | Model name |
| `LLM_MAX_TOKENS` | `2048` | Max tokens in review response |
| `MAX_DIFF_LINES` | `500` | Max diff lines sent to LLM |
| `REVIEW_LANGUAGE` | `en` | Language for the review comment |

## Using with other LLMs

**Groq:**
```
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_API_KEY=your-groq-key
LLM_MODEL=llama-3.3-70b-versatile
```

**OpenAI:**
```
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=your-openai-key
LLM_MODEL=gpt-4o-mini
```

## License

MIT
