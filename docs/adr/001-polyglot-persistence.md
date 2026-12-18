# ADR-001: Polyglot Persistence (MongoDB + DynamoDB)

## Status

Accepted

## Context

Our content syndication engine has two distinct data access patterns:

1. **Content Ingestion:** Incoming CMS payloads contain deeply nested, semi-structured rich-text blocks, dynamic metadata, and varying schemas per content type.
2. **Syndication State & Delivery Tracking:** Downstream workers need ultra-low-latency, high-throughput key-value lookups (`articleId` + `channelId`) to track idempotency, retry counts, and delivery status across external channels.

## Decision

We will adopt a **polyglot persistence** strategy:

- **MongoDB** as the system of record for raw ingested CMS documents, leveraging flexible BSON document schemas and rich querying.
- **Amazon DynamoDB** as the operational state store for downstream Lambda workers, leveraging singl-digit millisecond latency, conditional writes for idempotency, and native AWS Lambda integration.

## Consequences

- **Positive:** Each workload uses a database optimized for its exact access pattern; eliminates schema migration bottlenecks on CMS changes while guaranteeing high write throughput during syndication spikes.
- **Negative:** Introduces operational complexity of maintaining two database technologies and requires eventual consistency handling between the source document and the syndication state.
