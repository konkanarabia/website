import mongoose, { Schema, type Model } from 'mongoose';

export interface IMarketingCalendarEntry {
  title: string;
  entryType: 'offer' | 'blog' | 'social' | 'campaign' | 'audit' | 'reminder';
  channel?: string;
  date: Date;
  status: 'planned' | 'in_progress' | 'approved' | 'completed' | 'cancelled';
  linkedId?: string;
  notes?: string;
  reminderEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingCalendarEntrySchema = new Schema<IMarketingCalendarEntry>(
  {
    title: { type: String, required: true, trim: true },
    entryType: {
      type: String,
      enum: ['offer', 'blog', 'social', 'campaign', 'audit', 'reminder'],
      default: 'campaign',
    },
    channel: String,
    date: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['planned', 'in_progress', 'approved', 'completed', 'cancelled'],
      default: 'planned',
      index: true,
    },
    linkedId: String,
    notes: String,
    reminderEnabled: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'marketing_content_calendar' },
);

export const MarketingCalendarEntry: Model<IMarketingCalendarEntry> =
  mongoose.models.MarketingCalendarEntry ||
  mongoose.model<IMarketingCalendarEntry>(
    'MarketingCalendarEntry',
    MarketingCalendarEntrySchema,
  );
