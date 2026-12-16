import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettings extends Document {
  key: string;
  announcementBanner?: string;
  showAnnouncementBanner: boolean;
  supportPhoneIndia: string;
  supportPhoneGoa: string;
  supportPhoneUAE: string;
  primaryEmail: string;
  defaultCurrency: string;
  maintenanceNotice?: string;
  legalCounselReviewed: boolean;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'global', unique: true },
    announcementBanner: { type: String, default: '' },
    showAnnouncementBanner: { type: Boolean, default: false },
    supportPhoneIndia: { type: String, default: '+91-9370528517' },
    supportPhoneGoa: { type: String, default: '+91 86258 07465' },
    supportPhoneUAE: { type: String, default: '+971-555995260' },
    primaryEmail: { type: String, default: 'bookings@konkanarabiahospitalitygroup.com' },
    defaultCurrency: { type: String, default: 'INR' },
    maintenanceNotice: { type: String, default: '' },
    legalCounselReviewed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
