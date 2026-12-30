import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { ContentPublishedEvent } from '@repo/shared-types';

const snsClient = new SNSClient({
  region: process.env.AWS_REGION ?? 'ap-south-1',
});

export async function publishContentEvent(event: ContentPublishedEvent): Promise<string> {
  const topicArn = process.env.SNS_TOPIC_ARN;

  if (!topicArn) {
    console.warn('[SNS Mock] SNS_TOPIC_ARN not set. Logged event locally:', JSON.stringify(event));
    return `mock-msg-${event.eventId}`;
  }

  const command = new PublishCommand({
    TopicArn: topicArn,
    Message: JSON.stringify(event),
    MessageAttributes: {
      eventType: {
        DataType: 'String',
        StringValue: event.eventType,
      },
    },
  });

  const response = await snsClient.send(command);
  return response.MessageId ?? event.eventId;
}
