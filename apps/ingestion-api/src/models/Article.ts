import mongoose, { Schema, Document } from 'mongoose';
import { CmsWebhookPayload } from '@repo/shared-types';

export interface ArticleDocument extends CmsWebhookPayload, Document {
  ingestedAt: Date;
}

const ArticleSchema = new Schema<ArticleDocument>(
  {
    articleId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    body: { type: String, required: true },
    authorId: { type: String, required: true },
    tags: { type: [String], default: [] },
    publishedAt: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    ingestedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const ArticleModel = mongoose.model<ArticleDocument>('Article', ArticleSchema);
