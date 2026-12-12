import mongoose, { Schema, Document } from 'mongoose';

export interface IPartnerDocument extends Document {
  userId: string;
  partnerRef: string;
  title: string;
  docCategory: 'gst' | 'trade_license' | 'tourism_reg' | 'vehicle_permit' | 'fssai' | 'kyc_id' | 'other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  createdAt: Date;
}

const PartnerDocumentSchema = new Schema<IPartnerDocument>(
  {
    userId: { type: String, required: true, index: true },
    partnerRef: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    docCategory: {
      type: String,
      enum: ['gst', 'trade_license', 'tourism_reg', 'vehicle_permit', 'fssai', 'kyc_id', 'other'],
      default: 'other',
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    dataBase64: { type: String, required: true, select: false },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.PartnerDocument ||
  mongoose.model<IPartnerDocument>('PartnerDocument', PartnerDocumentSchema);
