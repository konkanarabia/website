import mongoose, { Schema, type Model } from 'mongoose';
import type { MarketingContentStatus } from './MarketingOffer';

export type SocialPlatform = 'instagram' | 'facebook' | 'linkedin' | 'x' | 'whatsapp';
export type SocialCampaignType =
  | 'daily_promo'
  | 'offer_announcement'
  | 'festival'
  | 'holiday_package'
  | 'hospitality'
  | 'fleet_pednecar'
  | 'travel_tip';

export interface IMarketingSocialPost {
  platform: SocialPlatform;
  campaignType: SocialCampaignType;
  campaignName: string;
  title: string;
  caption: string;
  hashtags: string[];
  cta: string;
  linkedOfferId?: string;
  scheduledDate?: Date;
  status: MarketingContentStatus;
  aiGenerated: boolean;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingSocialPostSchema = new Schema<IMarketingSocialPost>(
  {
    platform: {
      type: String,
      enum: ['instagram', 'facebook', 'linkedin', 'x', 'whatsapp'],
      required: true,
      index: true,
    },
    campaignType: {
      type: String,
      enum: [
        'daily_promo',
        'offer_announcement',
        'festival',
        'holiday_package',
        'hospitality',
        'fleet_pednecar',
        'travel_tip',
      ],
      default: 'daily_promo',
    },
    campaignName: { type: String, default: 'General Campaign' },
    title: { type: String, required: true, trim: true },
    caption: { type: String, required: true },
    hashtags: { type: [String], default: [] },
    cta: { type: String, default: '' },
    linkedOfferId: String,
    scheduledDate: { type: Date, index: true },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved', 'archived'],
      default: 'draft',
      index: true,
    },
    aiGenerated: { type: Boolean, default: false },
    approvedAt: Date,
  },
  { timestamps: true, collection: 'marketing_social_posts' },
);

export const MarketingSocialPost: Model<IMarketingSocialPost> =
  mongoose.models.MarketingSocialPost ||
  mongoose.model<IMarketingSocialPost>('MarketingSocialPost', MarketingSocialPostSchema);
