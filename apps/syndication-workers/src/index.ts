// import { ContentPublishedEvent } from '@repo/shared-types';

// export async function processSyndication(event: ContentPublishedEvent): Promise<void> {
//   console.log(`Syndicating article: ${event.data.articleId}`);
// }
export { handler as SearchWorkerHandler } from './handlers/searchWorker.js';
export { handler as PartnerWorkerHandler } from './handlers/partnerWorker.js';
