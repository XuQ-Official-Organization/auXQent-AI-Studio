# aûXQént AI Studio

**aûXQént AI Studio** is the personal AI application and workspace. It is designed to bring multiple AI models and providers into one coherent experience.

AétherX is a separate AI model project. It is one model that may be selected inside aûXQént AI Studio; it is not the name of the whole application.

## Current phase: frontend only

- Responsive chat workspace for desktop, tablet, and mobile
- Conversation list, new chat, and local search
- Model selector UI for AétherX and additional provider families
- Prompt starters and message composer
- Accessible controls and responsive navigation
- Preview mode that clearly discloses that no AI backend is connected

## Development

Requirements: Node.js 22+

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run typecheck
npm run build
```

## Scope boundary

This phase implements the frontend only. It does not connect to model APIs, persist conversations to a server, configure credentials, or execute tools. Messages entered in preview mode are held in application memory and are not sent to an external provider.

## Security

Never commit API keys, access tokens, private model weights, private datasets, or production credentials. Configure future secrets only through approved secret-management workflows.

## Cloudflare Workers preview

The frontend is configured for Cloudflare Workers Static Assets:

- Worker name: `auxqent-ai-studio`
- Build command: `npm run build`
- Static output: `./dist`
- SPA fallback: enabled

A preview Worker is deployed at https://auxqent-ai-studio.auxqent.workers.dev/. GitHub Actions type-checks and builds the React application, publishes the generated static assets to the dedicated `preview-dist` branch, and the preview Worker serves those exact build outputs. The preview URL is for frontend review only.

## Release status

Unified frontend preview deployed. This is not a production release and does not include a live AI backend, provider credentials, server-side persistence, or external tool execution.
