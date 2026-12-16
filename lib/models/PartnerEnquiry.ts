import mongoose, { Schema, Document } from 'mongoose';

export interface IPartnerEnquiry extends Document {
  enquiryRef: string;
  partnerUserId: string;
  customerName: string;
  customerContact: string;
  serviceTitle: string;
  requestedDate: string;
  unitsOrGuests: number;
  notes?: string;
  partnerResponse?: string;
  status: 'new' | 'quoted' | 'confirmed' | 'completed' | 'declined';
  createdAt: Date;
  updatedAt: Date;
}

const PartnerEnquirySchema = new Schema<IPartnerEnquiry>(
  {
    enquiryRef: { type: String, required: true, unique: true, index: true },
    partnerUserId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerContact: { type: String, required: true },
    serviceTitle: { type: String, required: true },
    requestedDate: { type: String, required: true },
    unitsOrGuests: { type: Number, default: 2, min: 1 },
    notes: { type: String },
    partnerResponse: { type: String },
    status: {
      type: String,
      enum: ['new', 'quoted', 'confirmed', 'completed', 'declined'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.PartnerEnquiry ||
  mongoose.model<IPartnerEnquiry>('PartnerEnquiry', PartnerEnquirySchema);
