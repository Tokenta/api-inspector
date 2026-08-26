# Security Policy

## Supported Code

Security fixes are evaluated against the current default branch. API Inspector is an alpha-stage auditing tool and should not be the sole basis for a purchasing, security, or compliance decision.

## Reporting a Vulnerability

Do not open a public issue for a vulnerability, leaked API key, or response containing private account data.

Use GitHub's private vulnerability reporting for this repository when available. Otherwise email `hello@tokenta.space` with the subject `API Inspector security report` and include the affected module or commit, minimal reproduction steps, observed impact, and any suggested mitigation.

Use a synthetic endpoint and placeholder credentials whenever possible. Revoke any live key that may have been exposed before sending a report.

## Credential Handling

API keys are accepted as command-line or environment input and are used for direct requests to the selected endpoint. Command-line arguments may be visible to other local processes or retained in shell history, so environment variables are safer for routine use:

```bash
API_INSPECTOR_KEY="your-test-key" node dist/cli.js verify --provider openai
```

Do not paste credentials into issues, pull requests, CI logs, screenshots, or saved JSON reports. Review custom base URLs before sending a key; a custom endpoint receives the supplied credential.

This repository does not publish a response-time or remediation-time guarantee.
