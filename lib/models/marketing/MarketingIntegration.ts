import mongoose, { Schema, type Model } from 'mongoose';

export type GoogleProvider =
  | 'google_search_console'
  | 'google_analytics_4'
  | 'google_pagespeed'
  | 'google_business_profile';

export interface IMarketingIntegration {
  provider: GoogleProvider;
  connected: boolean;
  accountEmail?: string;
  propertyId?: string;
  siteUrl?: string;
  locationId?: string;
  scopes?: string[];
  encryptedAccessToken?: string;
  encryptedRefreshToken?: string;
  tokenExpiry?: Date;
  lastSyncedAt?: Date;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingIntegrationSchema = new Schema<IMarketingIntegration>(
  {
    provider: {
      type: String,
      enum: [
        'google_search_console',
        'google_analytics_4',
        'google_pagespeed',
        'google_business_profile',
      ],
      required: true,
      unique: true,
    },
    connected: { type: Boolean, default: false },
    accountEmail: String,
    propertyId: String,
    siteUrl: String,
    locationId: String,
    scopes: [String],
    encryptedAccessToken: String,
    encryptedRefreshToken: String,
    tokenExpiry: Date,
    lastSyncedAt: Date,
    lastError: String,
  },
  { timestamps: true, collection: 'marketing_integrations' },
);

export const MarketingIntegration: Model<IMarketingIntegration> =
  mongoose.models.MarketingIntegration ||
  mongoose.model<IMarketingIntegration>('MarketingIntegration', MarketingIntegrationSchema);
