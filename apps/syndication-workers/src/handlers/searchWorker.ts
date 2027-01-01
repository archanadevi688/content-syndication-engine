import { SQSEvent, SQSBatchResponse, SQSBatchItemFailure } from 'aws-lambda';
import { ContentPublishedEvent } from '@repo/shared-types';
import {
  aquireIdempotencyLock,
  updateSyndicationStatus,
} from '../repositories/dynamoRepository.js';

interface SnsEnvelop {
  Message: string;
}

export async function handler(event: SQSEvent): Promise<SQSBatchResponse> {
  const batchItemFailures: SQSBatchItemFailure[] = [];

  for (const record of event.Records) {
    try {
      // Unwrap SNS envelope inside SQS record body
      const snsEnvelope = JSON.parse(record.body) as SnsEnvelop;
      const publishedEvent = JSON.parse(snsEnvelope.Message) as ContentPublishedEvent;
      const { articleId, title, slug } = publishedEvent.data;

      // 1. Idempotency check via DynamoDB conditional write
      const isNew = await aquireIdempotencyLock(articleId, 'SEARCH_INDEX', publishedEvent.eventId);
      if (!isNew) {
        console.log(`[SearchWorker] Skipping duplicate event for articleId=${articleId}`);
        continue;
      }

      // 2. Simulate indexing into Search Engine (e.g., OpenSearch / Algolia)
      console.log(`[SearchWorker] Indexing article "${title}" (${slug}) into Search Index...`);

      // 3. Mark delivery status as DELIVERED
      await updateSyndicationStatus(articleId, 'SEARCH_INDEX', 'DELIVERED');
    } catch (error) {
      console.error(`[SearchWorker] Failed processing SQS message ${record.messageId}:`, error);
      // Report ONLY this failed message ID back to SQS for retry / DLQ routing
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
}
