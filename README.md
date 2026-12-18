# Event-Driven Content Syndication Engine

A cloud-native event-driven content ingestion and multi-channel syndication pipeline built with Typescript, Express, AWS CDK, SNS/SQS, Lambda, MongoDB, and DynamoDB.

## Architecture Overview

```mermaid
flowchart LR
 CMS[Headless CMS webhook] -->|POST /webhooks/content| API[Express Ingestion API]
 API --> |1. Persist Raw Document| Mongo[(MongoDB)]
 API --> |2. Publish Event| SNS((AWS SNS Topic))

 SNS -->|Fan-Out| SQS1[SQS: Search Channel]
 SNS -->|Fan-Out| SQS2[SQL: Partner API]

 SQS1 -.->|Max Retries Exceeded| DLQ1[DLQ: Search]
 SQS2 -.->|Max Retries Exceeded| DLQ2[DLQ: Partner]

 SQS1 -->L1[Lambda: Search Worker]
 SQS2 -->L2[Lambda: Partner Worker]

 L1 -->|Idempotency & Status| DDB[(Amazon DynamoDB)]
 L2 -->|Idempotency & Status| DDB
```

## Monorepo Structure
- `apps/ingestion-api`: Express Webhook ingestion service with signature verification and MongoDB persistence.
- `apps/syncdication-workers`: Isolated AWS Lammbda functions consuming SQS queues and uppdating the syndication state.
- `packages/shared-types`: Shared Typescript interfaces and event contracts across services.
- `infra/cdk`: Infrastructure as Code defining SNS topics,  SQS queues, DLQs, Lambdas, and DynamoDB tables.
- `docs/adr`: Architecture Decision Records documenting key system design trade-offs ([ADR-001](./docs/adr/001-polyglot-persistence.md), [ADR-002](./docs/adr/002-sns-sqs-fanout-vs-direct-webhooks.md))


## Getting Started
```bash
# Install dependecies across all workspaces
npm install

# Build all apps& packages
npm run build

# Run strict linting 
npm run lint
```