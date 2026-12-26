import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingAuditLog {
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  createdAt: Date;
}

const MarketingAuditLogSchema = new Schema<IMarketingAuditLog>(
  {
    action: { type: String, required: true },
    resource: { type: String, required: true },
    resourceId: String,
    details: { type: Schema.Types.Mixed },
    ip: String,
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: 'marketing_audit_logs' },
);

export const MarketingAuditLog: Model<IMarketingAuditLog> =
  mongoose.models.MarketingAuditLog ||
  mongoose.model<IMarketingAuditLog>('MarketingAuditLog', MarketingAuditLogSchema);
