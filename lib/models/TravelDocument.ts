import mongoose, { Schema, Document } from 'mongoose';

export interface ITravelDocument extends Document {
  userId: string;
  title: string;
  docType: 'passport' | 'visa' | 'id_card' | 'flight_ticket' | 'hotel_voucher' | 'insurance' | 'other';
  bookingRef?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  createdAt: Date;
}

const TravelDocumentSchema = new Schema<ITravelDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    docType: {
      type: String,
      enum: ['passport', 'visa', 'id_card', 'flight_ticket', 'hotel_voucher', 'insurance', 'other'],
      default: 'other',
    },
    bookingRef: { type: String, trim: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    dataBase64: { type: String, required: true, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.TravelDocument ||
  mongoose.model<ITravelDocument>('TravelDocument', TravelDocumentSchema);
