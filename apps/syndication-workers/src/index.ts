import { ContentPublishedEvent } from '@repo/shared-types';

export async function processSyndication(event: ContentPublishedEvent): Promise<void> {
  console.log(`Syndicating article: ${event.data.articleId}`);
}
