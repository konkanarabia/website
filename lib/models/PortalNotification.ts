import mongoose, { Schema, Document } from 'mongoose';

export interface IPortalNotification extends Document {
  userId: string;
  targetRole?: string;
  title: string;
  message: string;
  href?: string;
  isRead: boolean;
  createdAt: Date;
}

const PortalNotificationSchema = new Schema<IPortalNotification>(
  {
    userId: { type: String, required: true, index: true },
    targetRole: { type: String },
    title: { type: String, required: true },
    message: { type: String, required: true },
    href: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.PortalNotification ||
  mongoose.model<IPortalNotification>('PortalNotification', PortalNotificationSchema);
