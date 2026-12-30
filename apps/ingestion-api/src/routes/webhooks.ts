import crypto from 'node:crypto';
import { Router, Request, Response } from 'express';
import { CmsWebhookPayload, ContentPublishedEvent } from '@repo/shared-types';
import { verifyWebhookSignature } from '../middleware/verifySignature.js';
import { ArticleModel } from '../models/Article.js';
import { publishContentEvent } from '../services/snsPublisher.js';

export const webhookRouter = Router();

webhookRouter.post(
  '/content',
  verifyWebhookSignature,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const payload = req.body as CmsWebhookPayload;

      if (!payload.articleId || !payload.title || !payload.body) {
        res.status(400).json({ error: 'Missing required fields: articleId, title, or body' });
        return;
      }

      // 1. Upsert raw document in MongoDB (System of Record)
      const savedDoc = await ArticleModel.findOneAndUpdate(
        { articleId: payload.articleId },
        { ...payload, ingestedAt: new Date() },
        { upsert: true, new: true },
      );

      // 2. Construct and publish fan-out event to AWS SNS
      const event: ContentPublishedEvent = {
        eventId: crypto.randomUUID(),
        eventType: 'CONTENT_PUBLISHED',
        occuredAt: new Date().toString(),
        data: {
          articleId: savedDoc.articleId,
          mongoDocumentId: String(savedDoc._id),
          title: savedDoc.title,
          slug: savedDoc.slug,
          publishedAt: savedDoc.publishedAt,
        },
      };

      const messageId = await publishContentEvent(event);

      // 3. Immediately acknowledge receipt to the CMS
      res.status(202).json({
        status: 'ACCEPTED',
        articleId: savedDoc.articleId,
        eventId: event.eventId,
        snsMessageId: messageId,
      });
    } catch (error) {
      console.error('Error processing CMS webhook:', error);
      res.status(500).json({ error: 'Internal server error during ingestion' });
    }
  },
);
