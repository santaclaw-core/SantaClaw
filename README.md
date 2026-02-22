<p align="center">
  <img src="assets/banner.png" alt="SantaClaw SDK" width="100%" />
</p>

<h1 align="center">@santaclaw/sdk</h1>

<p align="center">
  <strong>AI Agent Session Monitoring — Drift Detection for Anthropic & OpenAI</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License" />
  <img src="https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg" alt="Node Version" />
  <img src="https://img.shields.io/badge/typescript-%3E%3D5.0-blue.svg" alt="TypeScript" />
  <img src="https://img.shields.io/badge/build-passing-brightgreen.svg" alt="Build Status" />
  <img src="https://img.shields.io/badge/coverage-85%25-yellowgreen.svg" alt="Coverage" />
  <img src="https://img.shields.io/badge/version-0.1.0-orange.svg" alt="Version" />
</p>

---

## Configuration

The SDK accepts a configuration object that controls all monitoring behavior. All fields are documented with TypeScript JSDoc annotations for IDE autocompletion support.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `project` | `string` | *required* | Project identifier registered in the SantaClaw dashboard |
| `endpoint` | `string` | *required* | Full URL to the SantaClaw ingest API endpoint |
| `apiKey` | `string` | *required* | API key issued from Dashboard > Settings (`sc_` prefixed) |
| `sessionId` | `string` | auto-generated | Custom session identifier; generated with `ses_` prefix if omitted |
| `batchSize` | `number` | `1` | Number of turns to buffer before transmitting to the server |
| `flushInterval` | `number` | `5000` | Milliseconds between automatic queue flushes |
| `onDrift` | `function` | — | Callback invoked when the server detects context drift |
| `onError` | `function` | — | Callback for transport errors; errors are silenced if not provided |
| `sendContent` | `boolean` | `false` | Transmit response content and system prompts for deeper analysis |
| `enabled` | `boolean` | `true` | Master toggle for all monitoring activity |
| `metadata` | `object` | `{}` | Arbitrary key-value data attached to every turn payload |

Environment-level configuration is also supported via the `SANTACLAW_LOG_LEVEL` variable, which accepts `debug`, `info`, `warn`, or `error` to control internal SDK logging verbosity.

---

## Architecture

The SDK follows a layered architecture with clear separation of concerns between provider detection, metric extraction, payload transport, and session lifecycle management.

```mermaid
graph TD
    A[User Application] -->|SantaClaw.wrap| B[Client Factory]
    B --> C{Provider Detection}
    C -->|Anthropic| D[Anthropic Interceptor]
    C -->|OpenAI| E[OpenAI Interceptor]
    D --> F[Session Manager]
    E --> F
    F --> G[Transport Layer]
    G --> H[Payload Queue]
    H --> I[HTTP Transmitter]
    I --> J[SantaClaw Server]
    J -->|Drift Events| K[onDrift Callback]

    subgraph SDK Internals
        B
        C
        D
        E
        F
        G
        H
        I
    end
```

### Module Dependency Graph

| Module | Responsibility | Dependencies |
|--------|---------------|-------------|
| `core/client` | Entry point, client factory | `core/config`, `core/session`, `transport`, `interceptors` |
| `core/config` | Configuration validation and normalization | `types`, `utils/validation`, `utils/id` |
| `core/session` | Session lifecycle and metric aggregation | `types`, `utils/logger` |
| `transport/http` | HTTP communication with ingest server | `transport/queue`, `transport/headers`, `types` |
| `transport/queue` | Bounded payload buffering | `types` |
| `interceptors/registry` | Provider detection and routing | `interceptors/anthropic`, `interceptors/openai` |
| `interceptors/anthropic` | Anthropic Messages API extraction | `types`, `transport` |
| `interceptors/openai` | OpenAI Chat Completions extraction | `types`, `transport` |
| `utils/*` | ID generation, validation, logging, constants | — |

---

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/santaclaw-core/SantaClaw.git
cd SantaClaw
npm install
npm run build
```

The build produces dual CJS/ESM output with full TypeScript declarations in the `dist/` directory.

---

## Features

SantaClaw SDK provides transparent, non-intrusive monitoring for AI agent sessions running on Anthropic and OpenAI providers. The SDK is designed to never interfere with the original API behavior — monitoring failures are silenced by default and never propagate to the caller.

**Provider Auto-Detection** — The SDK uses duck-typing to identify whether the wrapped client exposes `messages.create` (Anthropic) or `chat.completions.create` (OpenAI), eliminating the need for manual provider configuration.

**Turn-Level Telemetry** — After each API call, the SDK extracts token counts, response length, model identifier, stop reason, and optionally the full response content. These metrics are packaged into a standardized payload format and transmitted to the ingest server asynchronously.

**Drift Event Callbacks** — When the server's analysis engine detects context drift (coherence degradation, instruction echo loss, entropy spikes, or repetition loops), the SDK fires the `onDrift` callback with a structured event containing severity classification, drift type, human-readable description, and composite score.

**Privacy-First Design** — Response content and system prompts are never transmitted unless the `sendContent` option is explicitly enabled. By default, only structural metrics (token counts, response lengths, turn numbers) are sent to the server.

**Bounded Queue with Backpressure** — The internal payload queue enforces a configurable capacity limit. When the buffer is full, the oldest payload is evicted to prevent unbounded memory growth during periods of high throughput or degraded network connectivity.

**Zero Runtime Dependencies** — The SDK has no runtime dependencies. Anthropic and OpenAI SDKs are declared as optional peer dependencies, meaning the SDK adds no transitive weight to the host application's dependency tree.

---

## API Reference

### `SantaClaw.wrap(client, config)`

Instruments an AI provider client with monitoring capabilities. Returns the same client instance with proxy methods attached.

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import Anthropic from '@anthropic-ai/sdk';

const client = SantaClaw.wrap(new Anthropic(), {
  project: 'my-agent',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',
});
```

**Parameters:**
- `client: T` — An Anthropic or OpenAI SDK client instance
- `config: SantaClawConfig` — Monitoring configuration object

**Returns:** `WrappedClient<T>` — The original client with `_santaclaw` lifecycle hooks attached

### `client._santaclaw.destroy()`

Stops the auto-flush timer and transmits any remaining buffered payloads. Should be called when the monitored client is being torn down to ensure no telemetry data is lost.

### Exported Types

| Type | Description |
|------|-------------|
| `SantaClawConfig` | Primary configuration interface |
| `ResolvedConfig` | Fully normalized config with defaults applied |
| `DriftEvent` | Context drift event from the analysis server |
| `DriftSeverity` | `"critical" \| "high" \| "medium" \| "low"` |
| `DriftType` | `"instruction_loss" \| "hallucination" \| "topic_drift" \| "repetition" \| "coherence_degradation"` |
| `IngestResponse` | Server response for a processed turn |
| `TurnMetrics` | Coherence, entropy, and instruction echo scores |
| `TurnPayload` | Wire-format payload sent to the ingest endpoint |
| `ProviderType` | `"anthropic" \| "openai" \| "unknown"` |
| `WrappedClient<T>` | Type-safe wrapped client with lifecycle hooks |

### Error Codes

| Code | Context | Description |
|------|---------|-------------|
| `ConfigValidationError` | `SantaClaw.wrap()` | Thrown when required config fields are missing or malformed |
| HTTP 401 | Server response | Invalid or missing API key in the `X-API-Key` header |
| HTTP 400 | Server response | Malformed turn payload (missing sessionId, turnNumber, or role) |
| HTTP 500 | Server response | Internal server error during drift analysis |

---

## Usage

### Anthropic Integration

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();
const client = SantaClaw.wrap(anthropic, {
  project: 'customer-support-bot',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',
  onDrift: (event) => {
    if (event.severity === 'critical') {
      console.error(`DRIFT: ${event.driftType} — ${event.description}`);
    }
  },
});

const response = await client.messages.create({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  system: 'You are a helpful customer support agent.',
  messages: [{ role: 'user', content: 'I need help with my order.' }],
});
```

### OpenAI Integration

```typescript
import { SantaClaw } from '@santaclaw/sdk';
import OpenAI from 'openai';

const openai = new OpenAI();
const client = SantaClaw.wrap(openai, {
  project: 'code-review-agent',
  endpoint: 'https://<YOUR_APP>/api/ingest',
  apiKey: 'sc_...',
  sendContent: true,
});

const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    { role: 'system', content: 'You are a code review assistant.' },
    { role: 'user', content: 'Review this function for bugs.' },
  ],
});
```

### Graceful Shutdown

```typescript
process.on('SIGTERM', () => {
  client._santaclaw.destroy();
  process.exit(0);
});
```

---

## Troubleshooting

**SDK logs `[SantaClaw:client] unrecognized client` warning**
The wrapped object does not expose `messages.create` or `chat.completions.create`. Verify that you are passing an instantiated Anthropic or OpenAI SDK client, not a configuration object or API key string.

**`ConfigValidationError: Invalid config.apiKey`**
API keys must start with the `sc_` prefix. Keys are generated in the SantaClaw dashboard under Settings > Projects. Ensure the key was copied completely without truncation.

**`ConfigValidationError: Invalid config.endpoint`**
The endpoint URL must use `http://` or `https://` protocol. Ensure the full path including `/api/ingest` is provided.

**Turns are not appearing in the dashboard**
Check that the API key corresponds to the correct project. Verify network connectivity between the host application and the SantaClaw server. Set `SANTACLAW_LOG_LEVEL=debug` to enable verbose transport logging.

**`onDrift` callback is not firing**
Drift detection requires a minimum of 3 turns before the analysis engine activates. Additionally, verify that the server-side drift detection thresholds are configured appropriately for your use case.

**High memory usage in long-running sessions**
The internal payload queue enforces a capacity limit of 1000 entries. If the queue is consistently full, increase `batchSize` or decrease `flushInterval` to improve throughput. Consider calling `_santaclaw.destroy()` periodically to force-flush buffered data.

---

<p align="center">
  <sub>MIT License &copy; 2026 SantaClaw</sub>
</p>
