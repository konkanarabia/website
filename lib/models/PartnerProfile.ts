import mongoose, { Schema, Document } from 'mongoose';

export type PartnerCategory =
  | 'Hotels'
  | 'Resorts'
  | 'Vehicle Owners'
  | 'Drivers'
  | 'Travel Agents'
  | 'Restaurant Franchisees'
  | 'Tourism Operators'
  | 'Business Partners';

export interface IPartnerProfile extends Document {
  partnerRef: string;
  userId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  partnerType: PartnerCategory;
  city: string;
  country: string;
  licenseOrGstNumber?: string;
  website?: string;
  summary: string;
  applicationStatus: 'pending' | 'under_review' | 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PartnerProfileSchema = new Schema<IPartnerProfile>(
  {
    partnerRef: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    partnerType: {
      type: String,
      enum: [
        'Hotels',
        'Resorts',
        'Vehicle Owners',
        'Drivers',
        'Travel Agents',
        'Restaurant Franchisees',
        'Tourism Operators',
        'Business Partners',
      ],
      required: true,
      index: true,
    },
    city: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
    licenseOrGstNumber: { type: String, trim: true },
    website: { type: String, trim: true },
    summary: { type: String, required: true },
    applicationStatus: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.models.PartnerProfile ||
  mongoose.model<IPartnerProfile>('PartnerProfile', PartnerProfileSchema);
