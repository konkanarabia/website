import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingReport {
  title: string;
  reportType: 'weekly_seo' | 'monthly_marketing' | 'executive_snapshot' | 'offer_summary';
  periodStart: Date;
  periodEnd: Date;
  metrics: {
    totalOffers: number;
    approvedOffers: number;
    draftOffers: number;
    latestHealthScore: number | null;
    totalAudits: number;
    openRecommendations: number;
    approvedRecommendations: number;
    totalKeywords: number;
    totalBlogPosts: number;
    approvedBlogPosts: number;
    totalSocialPosts: number;
    connectedIntegrations: number;
  };
  executiveSummary: string;
  highlights: string[];
  actionItems: string[];
  aiGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingReportSchema = new Schema<IMarketingReport>(
  {
    title: { type: String, required: true },
    reportType: {
      type: String,
      enum: ['weekly_seo', 'monthly_marketing', 'executive_snapshot', 'offer_summary'],
      required: true,
      index: true,
    },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    metrics: {
      totalOffers: { type: Number, default: 0 },
      approvedOffers: { type: Number, default: 0 },
      draftOffers: { type: Number, default: 0 },
      latestHealthScore: { type: Number, default: null },
      totalAudits: { type: Number, default: 0 },
      openRecommendations: { type: Number, default: 0 },
      approvedRecommendations: { type: Number, default: 0 },
      totalKeywords: { type: Number, default: 0 },
      totalBlogPosts: { type: Number, default: 0 },
      approvedBlogPosts: { type: Number, default: 0 },
      totalSocialPosts: { type: Number, default: 0 },
      connectedIntegrations: { type: Number, default: 0 },
    },
    executiveSummary: { type: String, required: true },
    highlights: { type: [String], default: [] },
    actionItems: { type: [String], default: [] },
    aiGenerated: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'marketing_reports' },
);

export const MarketingReport: Model<IMarketingReport> =
  mongoose.models.MarketingReport ||
  mongoose.model<IMarketingReport>('MarketingReport', MarketingReportSchema);
