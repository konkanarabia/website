import mongoose, { Schema, type Model } from 'mongoose';

export type MarketingContentStatus = 'draft' | 'review' | 'approved' | 'archived';

export type MarketingOfferCategory =
  | 'holiday_package'
  | 'resort_stay'
  | 'pednecar_fleet'
  | 'festival_special'
  | 'honeymoon'
  | 'corporate_group'
  | 'dining_coastal'
  | 'visa_service'
  | 'weekend_getaway';

export interface IMarketingOffer {
  title: string;
  slug: string;
  category: MarketingOfferCategory;
  shortTagline?: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency: 'INR' | 'AED' | 'USD';
  discountPercent?: number;
  validFrom: Date;
  validUntil: Date;
  terms: string;
  imageUrls: string[];
  targetDestination?: string;
  seoTitle?: string;
  seoDescription?: string;
  socialCaptions?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    x?: string;
  };
  whatsappMessage?: string;
  posterContent?: {
    headline?: string;
    subheadline?: string;
    highlights?: string[];
    cta?: string;
    footerNote?: string;
  };
  status: MarketingContentStatus;
  scheduledDate?: Date;
  aiGenerated: boolean;
  approvedAt?: Date;
  exportCount: number;
  lastExportedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingOfferSchema = new Schema<IMarketingOffer>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: [
        'holiday_package',
        'resort_stay',
        'pednecar_fleet',
        'festival_special',
        'honeymoon',
        'corporate_group',
        'dining_coastal',
        'visa_service',
        'weekend_getaway',
      ],
      default: 'holiday_package',
      index: true,
    },
    shortTagline: { type: String, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    currency: { type: String, enum: ['INR', 'AED', 'USD'], default: 'INR' },
    discountPercent: { type: Number, min: 0, max: 95 },
    validFrom: { type: Date, required: true },
    validUntil: { type: Date, required: true, index: true },
    terms: { type: String, default: 'Terms & conditions apply. Subject to availability.' },
    imageUrls: { type: [String], default: [] },
    targetDestination: { type: String, trim: true },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    socialCaptions: {
      instagram: String,
      facebook: String,
      linkedin: String,
      x: String,
    },
    whatsappMessage: String,
    posterContent: {
      headline: String,
      subheadline: String,
      highlights: [String],
      cta: String,
      footerNote: String,
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved', 'archived'],
      default: 'draft',
      index: true,
    },
    scheduledDate: { type: Date, index: true },
    aiGenerated: { type: Boolean, default: false },
    approvedAt: Date,
    exportCount: { type: Number, default: 0 },
    lastExportedAt: Date,
  },
  { timestamps: true, collection: 'marketing_offers' },
);

MarketingOfferSchema.index({ status: 1, validUntil: -1 });

export const MarketingOffer: Model<IMarketingOffer> =
  mongoose.models.MarketingOffer ||
  mongoose.model<IMarketingOffer>('MarketingOffer', MarketingOfferSchema);
