import mongoose, { Schema, type Model } from 'mongoose';

export type SeoSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type SeoRecStatus = 'draft' | 'approved' | 'dismissed' | 'implemented_manually';
export type SeoRecCategory =
  | 'metadata'
  | 'headings'
  | 'images'
  | 'links'
  | 'canonical'
  | 'schema'
  | 'technical'
  | 'content'
  | 'local_seo';

export interface IMarketingSeoRecommendation {
  auditId?: string;
  category: SeoRecCategory;
  issue: string;
  affectedUrl: string;
  severity: SeoSeverity;
  explanation: string;
  suggestedImprovement: string;
  aiSolution: string;
  optimizedTitleDraft?: string;
  optimizedMetaDraft?: string;
  status: SeoRecStatus;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingSeoRecommendationSchema = new Schema<IMarketingSeoRecommendation>(
  {
    auditId: { type: String, index: true },
    category: {
      type: String,
      enum: [
        'metadata',
        'headings',
        'images',
        'links',
        'canonical',
        'schema',
        'technical',
        'content',
        'local_seo',
      ],
      default: 'metadata',
      index: true,
    },
    issue: { type: String, required: true },
    affectedUrl: { type: String, required: true, index: true },
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'info'],
      default: 'medium',
      index: true,
    },
    explanation: { type: String, required: true },
    suggestedImprovement: { type: String, required: true },
    aiSolution: { type: String, default: '' },
    optimizedTitleDraft: String,
    optimizedMetaDraft: String,
    status: {
      type: String,
      enum: ['draft', 'approved', 'dismissed', 'implemented_manually'],
      default: 'draft',
      index: true,
    },
    approvedAt: Date,
  },
  { timestamps: true, collection: 'marketing_seo_recommendations' },
);

MarketingSeoRecommendationSchema.index({ status: 1, severity: 1, createdAt: -1 });

export const MarketingSeoRecommendation: Model<IMarketingSeoRecommendation> =
  mongoose.models.MarketingSeoRecommendation ||
  mongoose.model<IMarketingSeoRecommendation>(
    'MarketingSeoRecommendation',
    MarketingSeoRecommendationSchema,
  );
