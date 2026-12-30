export type SyndicationChannel = 'SEARCH_INDEX' | 'PARTNER_API';

export type SyndicationStatus = 'PENDING' | 'DELIVERED' | 'FAILED';

export interface CmsWebhookPayload {
  articleId: string;
  title: string;
  slug: string;
  body: string;
  authorId: string;
  tags?: string[];
  publishedAt: string;
  metadata?: Record<string, unknown>;
}

export interface ContentPublishedEvent {
  eventId: string;
  eventType: 'CONTENT_PUBLISHED';
  occuredAt: string;
  data: {
    articleId: string;
    mongoDocumentId: string;
    title: string;
    slug: string;
    publishedAt: string;
  };
}
