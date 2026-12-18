import { ContentPublishedEvent } from '@repo/shared-types';

export function validateEvent(event: ContentPublishedEvent): boolean {
  return Boolean(event.articleId && event.title);
}
