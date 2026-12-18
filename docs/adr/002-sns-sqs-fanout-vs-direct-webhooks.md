# ADR-002: SNS/SQS Fan-Out Architecture vs. Direct Webhooks

## Status

Accepted

## Context

When a CMS publishes an article, it must be syndicated to multiple external destinations (e.g., Search Index, Partner APIs, Newsletter Service). Executing HTTP calls directly inside the ingestion API request lifecycle creates tight coupling: if one downstream partner is slow or down, the CMS webhook times out and retries the entire payload.

## Decision

We will decouple ingestion from syndication using an **AWS SNS Topic fanned out to dedicated SQS Queues (with Dead-Letter Queues)** per downstream consumer:

- The Express ingestion API persists the payload to MongoDB, publishes a single `ContentPublishedEvent` to SNS, and immediately returns `202 Accepted`.
- Each downstream channel subscribes via its own SQS queue, triggering isolated AWS Lambda workers.
- Failed messages after `maxReceiveCount` are routed to dedicated DLQs for inspection and replay.

## Consequences

- **Positive:** Fault isolation (one failing partner does not block others), built-in backpressure buffering via SQS, automatic retries, and zero-downtime addition of new syndication channels.
- **Negative:** Requires strict idempotency in Lambda consumers (at-least-once delivery semantics and additional infrastructure configuration in AWS CDK
