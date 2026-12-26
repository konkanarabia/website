import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingPageSpeedRun {
  url: string;
  strategy: 'mobile' | 'desktop';
  performanceScore: number;
  accessibilityScore: number;
  bestPracticesScore: number;
  seoScore: number;
  coreWebVitals: {
    lcp: string;
    cls: string;
    inp?: string;
    fcp: string;
    ttfb?: string;
    si?: string;
  };
  opportunities: { title: string; displayValue?: string }[];
  fetchedAt: Date;
}

const MarketingPageSpeedRunSchema = new Schema<IMarketingPageSpeedRun>(
  {
    url: { type: String, required: true, index: true },
    strategy: { type: String, enum: ['mobile', 'desktop'], required: true },
    performanceScore: { type: Number, required: true },
    accessibilityScore: { type: Number, required: true },
    bestPracticesScore: { type: Number, required: true },
    seoScore: { type: Number, required: true },
    coreWebVitals: {
      lcp: String,
      cls: String,
      inp: String,
      fcp: String,
      ttfb: String,
      si: String,
    },
    opportunities: {
      type: [{ title: String, displayValue: String }],
      default: [],
    },
    fetchedAt: { type: Date, required: true, index: true },
  },
  { collection: 'marketing_pagespeed_runs' },
);

export const MarketingPageSpeedRun: Model<IMarketingPageSpeedRun> =
  mongoose.models.MarketingPageSpeedRun ||
  mongoose.model<IMarketingPageSpeedRun>(
    'MarketingPageSpeedRun',
    MarketingPageSpeedRunSchema,
  );
