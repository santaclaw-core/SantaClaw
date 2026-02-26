# @santaclaw/sdk

AI agent session monitoring SDK — detect context drift in real-time.

Monitors Anthropic and OpenAI agent sessions for:
- **Coherence degradation** — response quality declining over time
- **Instruction echo loss** — agent forgetting system prompt directives  
- **Entropy spikes** — signs of hallucination or incoherent generation
- **Topic drift** — agent wandering off-topic
- **Repetition loops** — agent stuck repeating similar responses

## Installation

```bash
npm install @santaclaw/sdk
```

## Quick Start

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();
const client = SantaClaw.wrap(anthropic, {
  project: 'my-agent',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',  // from Dashboard > Settings
});

// Use the wrapped client exactly like the original
const response = await client.messages.create({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  messages: [{ role: 'user', content: 'Hello!' }],
});
```

## OpenAI Support

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import OpenAI from 'openai';

const client = SantaClaw.wrap(new OpenAI(), {
  project: 'my-agent',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',
});
```

## Configuration

```typescript
SantaClaw.wrap(client, {
  // Required
  project: 'my-agent',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',

  // Optional
  sessionId: 'session_123',     // auto-generated if omitted
  batchSize: 1,                 // turns to batch before sending
  flushInterval: 5000,          // auto-flush interval (ms)
  onDrift: (event) => { ... },  // drift detection callback
  onError: (err) => { ... },    // error callback (silent by default)
  sendContent: false,           // send response content (default: false)
  enabled: true,                // enable/disable monitoring
  metadata: { ... },            // custom metadata per session
});
```

## How It Works

1. `SantaClaw.wrap()` auto-detects your AI provider (Anthropic or OpenAI)
2. Creates a transparent proxy around the API call method
3. After each API response, extracts metrics and sends to your SantaClaw server
4. Never blocks the original response — monitoring is fully async
5. Fires `onDrift` callback when the server detects context drift

## License

MIT
<!-- release step 0 -->
<!-- release step 1 -->
<!-- release step 2 -->
<!-- release step 3 -->
<!-- release step 4 -->
<!-- release step 5 -->
<!-- release step 8 -->
<!-- release step 9 -->
<!-- release step 10 -->
<!-- release step 11 -->
<!-- release step 12 -->
<!-- release step 13 -->
<!-- release step 14 -->
