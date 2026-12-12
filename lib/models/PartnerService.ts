import mongoose, { Schema, Document } from 'mongoose';

export interface IPartnerService extends Document {
  userId: string;
  partnerCompany: string;
  title: string;
  category: string;
  location: string;
  indicativeRateINR: number;
  rateUnit: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PartnerServiceSchema = new Schema<IPartnerService>(
  {
    userId: { type: String, required: true, index: true },
    partnerCompany: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    indicativeRateINR: { type: Number, default: 0, min: 0 },
    rateUnit: { type: String, default: 'Per Booking' },
    description: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.PartnerService ||
  mongoose.model<IPartnerService>('PartnerService', PartnerServiceSchema);
