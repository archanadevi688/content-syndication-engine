import { SQSEvent, SQSBatchResponse, SQSBatchItemFailure } from 'aws-lambda';
import { ContentPublishedEvent } from '@repo/shared-types';
import {
  aquireIdempotencyLock,
  updateSyndicationStatus,
} from '../repositories/dynamoRepository.js';

interface SnsEnvelope {
  Message: string;
}

export async function handler(event: SQSEvent): Promise<SQSBatchResponse> {
  const batchItemFailures: SQSBatchItemFailure[] = [];

  for (const record of event.Records) {
    try {
      const snsEnvelope = JSON.parse(record.body) as SnsEnvelope;
      const publishedEvent = JSON.parse(snsEnvelope.Message) as ContentPublishedEvent;
      const { articleId, title } = publishedEvent.data;

      // 1. Idempotency check via DynamoDB conditional write
      const isNew = await aquireIdempotencyLock(articleId, 'PARTNER_API', publishedEvent.eventId);
      if (!isNew) {
        console.log(`[PartnerWorker] Skipping duplicate event for articleId=${articleId}`);
        continue;
      }

      // 2. Simulate outbound Partner Webhook / Syndication Feed Push
      console.log(
        `[PartnerWorker] Pushing article "${title}" (${articleId}) to external Partner API...`,
      );

      // 3. Mark delivery status as DELIVERED
      await updateSyndicationStatus(articleId, 'PARTNER_API', 'DELIVERED');
    } catch (error) {
      console.error(`[PartnerWorker] Failed processing SQS message ${record.messageId}:`, error);
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }

  return { batchItemFailures };
}
