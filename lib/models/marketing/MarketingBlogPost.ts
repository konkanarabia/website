import mongoose, { Schema, type Model } from 'mongoose';
import type { MarketingContentStatus } from './MarketingOffer';

export interface IMarketingBlogPost {
  title: string;
  slug: string;
  topic: string;
  targetKeywords: string[];
  seoTitle: string;
  metaDescription: string;
  outline: string[];
  contentMarkdown: string;
  excerpt: string;
  faqs: { question: string; answer: string }[];
  internalLinkSuggestions: { anchorText: string; targetUrl: string; reason: string }[];
  imagePrompts: string[];
  articleSchemaJson: string;
  readability: {
    wordCount: number;
    readingTimeMinutes: number;
    avgSentenceLength: number;
    fleschReadingEase: number;
    gradeLabel: string;
    qualityChecks: { label: string; passed: boolean; note: string }[];
  };
  status: MarketingContentStatus;
  scheduledDate?: Date;
  aiGenerated: boolean;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingBlogPostSchema = new Schema<IMarketingBlogPost>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    topic: { type: String, default: '' },
    targetKeywords: { type: [String], default: [] },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    outline: { type: [String], default: [] },
    contentMarkdown: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    faqs: { type: [{ question: String, answer: String }], default: [] },
    internalLinkSuggestions: {
      type: [{ anchorText: String, targetUrl: String, reason: String }],
      default: [],
    },
    imagePrompts: { type: [String], default: [] },
    articleSchemaJson: { type: String, default: '' },
    readability: {
      wordCount: { type: Number, default: 0 },
      readingTimeMinutes: { type: Number, default: 1 },
      avgSentenceLength: { type: Number, default: 0 },
      fleschReadingEase: { type: Number, default: 0 },
      gradeLabel: { type: String, default: 'Draft Needed' },
      qualityChecks: {
        type: [{ label: String, passed: Boolean, note: String }],
        default: [],
      },
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved', 'archived'],
      default: 'draft',
      index: true,
    },
    scheduledDate: Date,
    aiGenerated: { type: Boolean, default: false },
    approvedAt: Date,
  },
  { timestamps: true, collection: 'marketing_blog_posts' },
);

export const MarketingBlogPost: Model<IMarketingBlogPost> =
  mongoose.models.MarketingBlogPost ||
  mongoose.model<IMarketingBlogPost>('MarketingBlogPost', MarketingBlogPostSchema);
