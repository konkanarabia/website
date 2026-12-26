import mongoose, { Schema, type Model } from 'mongoose';

export interface ICrawledPageSummary {
  url: string;
  statusCode: number;
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  canonicalUrl: string;
  robotsMeta: string;
  hasOgTitle: boolean;
  hasOgDescription: boolean;
  hasOgImage: boolean;
  hasTwitterCard: boolean;
  h1Count: number;
  h1Texts: string[];
  headingIssues: string[];
  imageCount: number;
  missingAltCount: number;
  internalLinkCount: number;
  externalLinkCount: number;
  brokenLinks: { url: string; status: number | string }[];
  schemaTypes: string[];
  wordCount: number;
  loadTimeMs: number;
  error?: string;
}

export interface IMarketingSeoAudit {
  targetUrl: string;
  status: 'running' | 'completed' | 'failed';
  pagesCrawled: number;
  maxPages: number;
  checkBrokenLinks: boolean;
  healthScore: number;
  summary: {
    missingTitles: number;
    duplicateTitles: number;
    missingMetaDescriptions: number;
    duplicateMetaDescriptions: number;
    missingH1: number;
    multipleH1: number;
    headingSkips: number;
    missingAltImages: number;
    missingCanonical: number;
    brokenLinksCount: number;
    missingSchemaPages: number;
  };
  robotsTxt: {
    accessible: boolean;
    statusCode?: number;
    hasSitemapDirective: boolean;
    excerpt?: string;
  };
  sitemapXml: {
    accessible: boolean;
    statusCode?: number;
    urlCount: number;
    sampleUrls: string[];
  };
  pages: ICrawledPageSummary[];
  recommendationsCreated: number;
  errorMessage?: string;
  triggeredBy: string;
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CrawledPageSchema = new Schema<ICrawledPageSummary>(
  {
    url: String,
    statusCode: Number,
    title: String,
    titleLength: Number,
    metaDescription: String,
    metaDescriptionLength: Number,
    canonicalUrl: String,
    robotsMeta: String,
    hasOgTitle: Boolean,
    hasOgDescription: Boolean,
    hasOgImage: Boolean,
    hasTwitterCard: Boolean,
    h1Count: Number,
    h1Texts: [String],
    headingIssues: [String],
    imageCount: Number,
    missingAltCount: Number,
    internalLinkCount: Number,
    externalLinkCount: Number,
    brokenLinks: [{ url: String, status: Schema.Types.Mixed }],
    schemaTypes: [String],
    wordCount: Number,
    loadTimeMs: Number,
    error: String,
  },
  { _id: false },
);

const MarketingSeoAuditSchema = new Schema<IMarketingSeoAudit>(
  {
    targetUrl: { type: String, required: true },
    status: { type: String, enum: ['running', 'completed', 'failed'], default: 'completed' },
    pagesCrawled: { type: Number, default: 0 },
    maxPages: { type: Number, default: 10 },
    checkBrokenLinks: { type: Boolean, default: false },
    healthScore: { type: Number, default: 0, min: 0, max: 100 },
    summary: {
      missingTitles: { type: Number, default: 0 },
      duplicateTitles: { type: Number, default: 0 },
      missingMetaDescriptions: { type: Number, default: 0 },
      duplicateMetaDescriptions: { type: Number, default: 0 },
      missingH1: { type: Number, default: 0 },
      multipleH1: { type: Number, default: 0 },
      headingSkips: { type: Number, default: 0 },
      missingAltImages: { type: Number, default: 0 },
      missingCanonical: { type: Number, default: 0 },
      brokenLinksCount: { type: Number, default: 0 },
      missingSchemaPages: { type: Number, default: 0 },
    },
    robotsTxt: {
      accessible: { type: Boolean, default: false },
      statusCode: Number,
      hasSitemapDirective: { type: Boolean, default: false },
      excerpt: String,
    },
    sitemapXml: {
      accessible: { type: Boolean, default: false },
      statusCode: Number,
      urlCount: { type: Number, default: 0 },
      sampleUrls: [String],
    },
    pages: { type: [CrawledPageSchema], default: [] },
    recommendationsCreated: { type: Number, default: 0 },
    errorMessage: String,
    triggeredBy: { type: String, default: 'admin' },
    startedAt: { type: Date, required: true },
    completedAt: Date,
  },
  { timestamps: true, collection: 'marketing_seo_audits' },
);

MarketingSeoAuditSchema.index({ createdAt: -1 });

export const MarketingSeoAudit: Model<IMarketingSeoAudit> =
  mongoose.models.MarketingSeoAudit ||
  mongoose.model<IMarketingSeoAudit>('MarketingSeoAudit', MarketingSeoAuditSchema);
