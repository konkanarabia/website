import mongoose, { Schema, type Model } from 'mongoose';

export type AutomationJobType =
  | 'daily_seo_audit'
  | 'daily_offer_draft'
  | 'weekly_seo_report'
  | 'monthly_marketing_report'
  | 'content_calendar_reminders'
  | 'keyword_monitoring';

export interface IMarketingAutomationJob {
  jobType: AutomationJobType;
  name: string;
  description: string;
  enabled: boolean;
  cronSchedule: string;
  maxRetries: number;
  notifyEmail?: string;
  notifyInApp: boolean;
  config?: Record<string, unknown>;
  lastRunAt?: Date;
  lastStatus?: 'success' | 'failed' | 'skipped';
  nextRunHint?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingAutomationJobSchema = new Schema<IMarketingAutomationJob>(
  {
    jobType: {
      type: String,
      enum: [
        'daily_seo_audit',
        'daily_offer_draft',
        'weekly_seo_report',
        'monthly_marketing_report',
        'content_calendar_reminders',
        'keyword_monitoring',
      ],
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String, required: true },
    enabled: { type: Boolean, default: false },
    cronSchedule: { type: String, required: true },
    maxRetries: { type: Number, default: 2, min: 0, max: 5 },
    notifyEmail: String,
    notifyInApp: { type: Boolean, default: true },
    config: { type: Schema.Types.Mixed, default: {} },
    lastRunAt: Date,
    lastStatus: { type: String, enum: ['success', 'failed', 'skipped'] },
    nextRunHint: String,
  },
  { timestamps: true, collection: 'marketing_automation_jobs' },
);

export const MarketingAutomationJob: Model<IMarketingAutomationJob> =
  mongoose.models.MarketingAutomationJob ||
  mongoose.model<IMarketingAutomationJob>(
    'MarketingAutomationJob',
    MarketingAutomationJobSchema,
  );
