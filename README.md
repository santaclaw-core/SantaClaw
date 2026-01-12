# @santaclaw/sdk

AI agent session monitoring SDK — detect context drift in real-time.

Monitors Anthropic and OpenAI agent sessions for:
- Coherence degradation
- Instruction echo loss
- Entropy spikes (hallucination)
- Topic drift

## Installation

```bash
npm install @santaclaw/sdk
```

## Quick Start

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import Anthropic from '@anthropic-ai/sdk';

const client = SantaClaw.wrap(new Anthropic(), {
  project: 'my-agent',
  endpoint: 'https://your-app.com/api/ingest',
  apiKey: 'sc_...',
});
```

## License

MIT
