import mongoose, { Schema, type Model } from 'mongoose';
import type { AutomationJobType } from './MarketingAutomationJob';

export interface IMarketingAutomationLog {
  jobId: string;
  jobType: AutomationJobType;
  jobName: string;
  status: 'running' | 'success' | 'failed' | 'skipped';
  attempt: number;
  summary: string;
  errorMessage?: string;
  durationMs?: number;
  triggeredBy: 'manual' | 'cron' | 'retry';
  startedAt: Date;
  completedAt?: Date;
}

const MarketingAutomationLogSchema = new Schema<IMarketingAutomationLog>(
  {
    jobId: { type: String, required: true, index: true },
    jobType: { type: String, required: true },
    jobName: { type: String, required: true },
    status: { type: String, enum: ['running', 'success', 'failed', 'skipped'], required: true },
    attempt: { type: Number, default: 1 },
    summary: { type: String, required: true },
    errorMessage: String,
    durationMs: Number,
    triggeredBy: { type: String, enum: ['manual', 'cron', 'retry'], default: 'manual' },
    startedAt: { type: Date, required: true, index: true },
    completedAt: Date,
  },
  { collection: 'marketing_automation_logs' },
);

MarketingAutomationLogSchema.index({ jobId: 1, startedAt: -1 });

export const MarketingAutomationLog: Model<IMarketingAutomationLog> =
  mongoose.models.MarketingAutomationLog ||
  mongoose.model<IMarketingAutomationLog>(
    'MarketingAutomationLog',
    MarketingAutomationLogSchema,
  );
