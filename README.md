# API Inspector

API Inspector is a dependency-free TypeScript CLI for auditing LLM API endpoints. It compares advertised model access with observable endpoint behavior and produces an explainable trust report for OpenAI, Anthropic, Gemini, and OpenAI-compatible gateways.

[![CI](https://github.com/Tokenta/api-inspector/actions/workflows/ci.yml/badge.svg)](https://github.com/Tokenta/api-inspector/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%20or%2022-3c873a.svg)](https://nodejs.org/)

Status: alpha. Treat the report as engineering evidence, not a security or purchasing guarantee.

## Checks

| Check | What it observes |
| --- | --- |
| Reachability | Whether the configured host responds |
| Authentication and discovery | Whether the key is accepted and which models the endpoint advertises |
| Claim comparison | Exact, family-level, absent, or unknown model-name match |
| Latency | p50 and p95 over a configurable set of small requests |
| Context probe | The largest attempted prompt accepted by the endpoint |
| Fingerprint | Multi-prompt heuristics and whether they contradict the claimed model |
| Rate-limit transparency | Standard rate-limit headers returned by the endpoint |
| Trust score | Fixed, inspectable weights from `src/scoring.ts` |

All required project tests are deterministic and run without provider credentials. Live endpoint behavior depends on the provider, account, model, network, and gateway configuration at inspection time.

## Install From Source

The supported installation method for the current alpha is a source checkout. The package is not yet published to the npm registry.

```bash
git clone https://github.com/Tokenta/api-inspector.git
cd api-inspector
npm ci
npm test
node dist/cli.js --version
```

Requires Node.js 20 or 22.

## Usage

Show help:

```bash
node dist/cli.js --help
```

Audit an OpenAI endpoint using an environment variable:

```bash
API_INSPECTOR_KEY="your-test-key" \
  node dist/cli.js verify \
  --provider openai \
  --claimed gpt-4o
```

Audit an OpenAI-compatible gateway:

```bash
API_INSPECTOR_KEY="your-test-key" \
  node dist/cli.js verify \
  --provider custom \
  --base-url https://gateway.example.com/v1 \
  --claimed gpt-4o
```

Emit JSON for a build pipeline or an audit record:

```bash
API_INSPECTOR_KEY="your-test-key" \
  node dist/cli.js verify \
  --provider openai \
  --json > report.json
```

On PowerShell, set the key with `$env:API_INSPECTOR_KEY="your-test-key"` before running the command.

### Options

| Flag | Description |
| --- | --- |
| `--provider <name>` | `openai`, `anthropic`, `gemini`, or `custom` |
| `--key <api-key>` | API key; `API_INSPECTOR_KEY` is safer for routine use |
| `--claimed <model>` | Model name advertised by the seller or gateway |
| `--base-url <url>` | Base URL override; required for `custom` |
| `--quick` | Skip the context-window probe |
| `--full-context` | Extend attempted context sizes up to 128K |
| `--latency-samples <n>` | Number of latency samples; default 5 |
| `--timeout <ms>` | Per-request timeout; default 30000 |
| `--json` | Emit a machine-readable report |
| `--no-color` | Disable ANSI color output |
| `-h`, `--help` | Show help |
| `-v`, `--version` | Show version |

## Explainable Scoring

The score is a fixed additive model, not a learned classifier:

| Evidence | Maximum contribution |
| --- | ---: |
| Authentication | 20 |
| Reachability | 5 |
| Model discovery and claim match | 20 |
| Fingerprint and claim consistency | 25 |
| Context probe | 10 |
| Latency probe | 10 |
| Rate-limit transparency | 10 |

Scores at or above 80 are labeled `VERIFIED`, scores from 60 through 79 are `SUSPECT`, and lower scores are `HIGH_RISK`. A fingerprint contradiction applies a penalty. Read [src/scoring.ts](./src/scoring.ts) and [the scoring tests](./test/scoring.test.mjs) for the exact contract.

## Development

```bash
npm ci
npm test
npm pack --dry-run
```

Project structure:

```text
src/
  cli.ts          CLI entry and validation
  pipeline.ts     Ordered inspection orchestration
  scoring.ts      Explainable trust-score weights
  providers/      Provider request and response adapters
  checks/         Independent evidence checks
  util/           Argument, HTTP, prompt, and color helpers
test/
  args.test.mjs
  scoring.test.mjs
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for provider boundaries and testing rules. Report vulnerabilities through [SECURITY.md](./SECURITY.md), not a public issue.

## Roadmap

- Streaming verification mode
- Additional provider adapters with deterministic fixtures
- Burst testing for observed rate-limit behavior
- Tokenizer-divergence fingerprint experiments
- Tamper-evident audit receipts
- A versioned npm release after the alpha contract is stable

## License

MIT. See [LICENSE](./LICENSE).

Built by [Tokenta](https://tokenta.space).
