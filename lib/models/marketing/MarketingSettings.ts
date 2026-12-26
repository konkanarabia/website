import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingOffice {
  id: string;
  label: string;
  businessName: string;
  streetAddress: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  hours: string;
  verifiedOnSite: boolean;
}

export interface IGbpChecklistItem {
  id: string;
  category: string;
  label: string;
  completed: boolean;
  notes?: string;
}

export interface IMarketingSettings {
  key: 'global';
  targetWebsiteUrl: string;
  allowedAuditDomains: string[];
  brandName: string;
  legalEntityNote: string;
  tagline: string;
  primaryEmail: string;
  primaryPhone: string;
  whatsappNumber: string;
  defaultCurrency: 'INR' | 'AED' | 'USD';
  defaultTheme: 'light' | 'dark';
  maxCrawlPages: number;
  offices: IMarketingOffice[];
  gbpChecklist: IGbpChecklistItem[];
  createdAt: Date;
  updatedAt: Date;
}

const MarketingSettingsSchema = new Schema<IMarketingSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    targetWebsiteUrl: { type: String, required: true },
    allowedAuditDomains: { type: [String], default: [] },
    brandName: { type: String, required: true },
    legalEntityNote: { type: String, default: '' },
    tagline: { type: String, default: '' },
    primaryEmail: { type: String, default: '' },
    primaryPhone: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    defaultCurrency: { type: String, enum: ['INR', 'AED', 'USD'], default: 'INR' },
    defaultTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
    maxCrawlPages: { type: Number, default: 12, min: 1, max: 25 },
    offices: { type: [Schema.Types.Mixed] as unknown as IMarketingOffice[], default: [] },
    gbpChecklist: {
      type: [Schema.Types.Mixed] as unknown as IGbpChecklistItem[],
      default: [],
    },
  },
  { timestamps: true, collection: 'marketing_settings' },
);

export const MarketingSettings: Model<IMarketingSettings> =
  mongoose.models.MarketingSettings ||
  mongoose.model<IMarketingSettings>('MarketingSettings', MarketingSettingsSchema);
