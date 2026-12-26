import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingKeyword {
  term: string;
  cluster: string;
  intent: 'informational' | 'commercial' | 'transactional' | 'navigational' | 'local';
  location?: string;
  targetUrl?: string;
  difficultyEstimate: 'low' | 'medium' | 'high';
  priority: 'high' | 'medium' | 'low';
  currentRankNote?: string;
  status: 'tracking' | 'planned' | 'targeted' | 'archived';
  source: 'manual' | 'ai_gemini' | 'search_console';
  lastCheckedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingKeywordSchema = new Schema<IMarketingKeyword>(
  {
    term: { type: String, required: true, unique: true, trim: true, lowercase: true },
    cluster: { type: String, default: 'General', index: true },
    intent: {
      type: String,
      enum: ['informational', 'commercial', 'transactional', 'navigational', 'local'],
      default: 'commercial',
    },
    location: String,
    targetUrl: String,
    difficultyEstimate: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium', index: true },
    currentRankNote: String,
    status: {
      type: String,
      enum: ['tracking', 'planned', 'targeted', 'archived'],
      default: 'planned',
      index: true,
    },
    source: {
      type: String,
      enum: ['manual', 'ai_gemini', 'search_console'],
      default: 'manual',
    },
    lastCheckedAt: Date,
  },
  { timestamps: true, collection: 'marketing_keywords' },
);

export const MarketingKeyword: Model<IMarketingKeyword> =
  mongoose.models.MarketingKeyword ||
  mongoose.model<IMarketingKeyword>('MarketingKeyword', MarketingKeywordSchema);
