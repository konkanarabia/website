import mongoose, { Schema, Document } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  category: 'Company' | 'HR & Policy' | 'Operations' | 'Events';
  content: string;
  authorName: string;
  isPinned: boolean;
  createdAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Company', 'HR & Policy', 'Operations', 'Events'],
      default: 'Company',
    },
    content: { type: String, required: true },
    authorName: { type: String, required: true },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true },
);

AnnouncementSchema.index({ isPinned: -1, createdAt: -1 });
AnnouncementSchema.index({ category: 1, createdAt: -1 });

export default mongoose.models.Announcement ||
  mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
