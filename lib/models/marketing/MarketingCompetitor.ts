import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingCompetitor {
  name: string;
  url: string;
  focusArea: string;
  notes?: string;
  lastSnapshot?: {
    fetchedAt: Date;
    statusCode: number;
    title: string;
    metaDescription: string;
    h1Texts: string[];
    schemaTypes: string[];
    wordCount: number;
    imageCount: number;
    missingAltCount: number;
    error?: string;
  };
  aiComparison?: {
    strengths: string[];
    gaps: string[];
    contentOpportunities: string[];
    recommendedActions: string[];
    generatedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MarketingCompetitorSchema = new Schema<IMarketingCompetitor>(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, unique: true, trim: true },
    focusArea: { type: String, default: 'Konkan & Goa Tours' },
    notes: String,
    lastSnapshot: {
      fetchedAt: Date,
      statusCode: Number,
      title: String,
      metaDescription: String,
      h1Texts: [String],
      schemaTypes: [String],
      wordCount: Number,
      imageCount: Number,
      missingAltCount: Number,
      error: String,
    },
    aiComparison: {
      strengths: [String],
      gaps: [String],
      contentOpportunities: [String],
      recommendedActions: [String],
      generatedAt: Date,
    },
  },
  { timestamps: true, collection: 'marketing_competitors' },
);

export const MarketingCompetitor: Model<IMarketingCompetitor> =
  mongoose.models.MarketingCompetitor ||
  mongoose.model<IMarketingCompetitor>('MarketingCompetitor', MarketingCompetitorSchema);
