# aûXQént AI Studio

**aûXQént AI Studio** is the AI application and multi-model workspace under XûQ. **AétherX** is a separate model project that can be selected inside the Studio; it is not the application name.

## Frontend workspace

The current frontend direction combines a focused conversation workspace with document-first typography, a compact model switcher, and responsive productivity navigation.

- Official aûXQént brand mark and wordmark sourced from this repository.
- Official AétherX model mark sourced from the separate `XuQ-Official-Organization/AetherX` repository.
- Sidebar: Images, Library, Customize, Projects, Scheduled, Plugins, chat history, and Settings.
- Chat modes: Chat, Task, Code, and Automation.
- Composer: attachment menu for Camera, Photos, Files, Plugins, Skills, and Project.
- Model Dynamic Island: model-family list, descriptions, reasoning-effort selector (Low, Medium, High, Extra, Max, Ultra), and More Models.
- Chat actions: Share, Pin, Lock Chat, Add to Project, Connectors, Find in Chat, and Delete.
- Voice controls: browser text-to-speech playback and a live-voice interaction preview.
- Responsive layouts for mobile, tablet, and desktop.

## Development

Requirements: Node.js 22+

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Frontend-only boundary

This is still a frontend preview. The chat controls and workspace navigation demonstrate the intended product experience; they do not imply that AI inference, file uploads, image capture, provider APIs, persistent storage, projects, scheduling, connectors, skills, or external tool execution are active. Text-to-speech uses the browser speech synthesis API. Live voice remains a UI preview and does not stream audio to a model. Messages are not sent to external AI providers.

## Cloudflare Workers preview

- Worker: `auxqent-ai-studio`
- Preview: https://auxqent-ai-studio.auxqent.workers.dev/
- Build command: `npm run build`
- Static output: `./dist`

GitHub Actions type-checks and builds the React frontend, uploads the build artifact, and publishes the generated static files to the dedicated `preview-dist` branch. The preview Worker serves that branch's build output.

## Security and release

No API keys, provider credentials, private model weights, or private datasets belong in this public repository. This preview does not enable paid AI, modify production data, or activate external MCP execution. A frontend preview deployment is not a production release.
