import mongoose, { Schema, Document } from 'mongoose';

export interface IEmployeeDocument extends Document {
  userId: string;
  uploadedByName: string;
  title: string;
  category: 'offer_letter' | 'id_proof' | 'policy_ack' | 'tax_form' | 'certification' | 'other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  createdAt: Date;
}

const EmployeeDocumentSchema = new Schema<IEmployeeDocument>(
  {
    userId: { type: String, required: true, index: true },
    uploadedByName: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['offer_letter', 'id_proof', 'policy_ack', 'tax_form', 'certification', 'other'],
      default: 'other',
    },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    dataBase64: { type: String, required: true, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.EmployeeDocument ||
  mongoose.model<IEmployeeDocument>('EmployeeDocument', EmployeeDocumentSchema);
