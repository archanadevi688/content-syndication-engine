import { DynamoDBClient, ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { SyndicationChannel, SyndicationStatus } from '@repo/shared-types';

const client = new DynamoDBClient({ region: process.env.AWS_REGION ?? 'ap-south-1' });
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.SYNDICATION_TABLENAME ?? 'SyndicationStateTable';

/**
 * Attempts to aquire and idempotency lock for (articleId, channel).
 * Returns true if this is the first time processing; false if already processed/in-flight.
 */
export async function aquireIdempotencyLock(
  articleId: string,
  channel: SyndicationChannel,
  eventId: string,
): Promise<boolean> {
  try {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `ARTICLE#${articleId}`,
          SK: `CHANNEL#${channel}`,
          articleId,
          channel,
          eventId,
          status: 'PENDING' satisfies SyndicationStatus,
          updatedAt: new Date().toISOString(),
        },
        // Prevents duplicate processing if this article+channel already exists
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      }),
    );
    return true;
  } catch (error) {
    if (error instanceof ConditionalCheckFailedException) {
      return false;
    }
    throw error;
  }
}

export async function updateSyndicationStatus(
  articleId: string,
  channel: SyndicationChannel,
  status: SyndicationStatus,
  errorMessage?: string,
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `ARTICLE#${articleId}`,
        SK: `CHANNEL#${channel}`,
      },
      UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt, errorMessage = :error',
      ExpressionAttributeNames: {
        '#status': 'status',
      },
      ExpressionAttributeValues: {
        ':status': status,
        ':updatedAt': new Date().toISOString(),
        ':error': errorMessage ?? null,
      },
    }),
  );
}
