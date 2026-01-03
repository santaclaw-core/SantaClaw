# @santaclaw/sdk

AI agent session monitoring SDK — detect context drift in real-time.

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
});
```

## License

MIT
