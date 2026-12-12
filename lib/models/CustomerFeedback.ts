import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerFeedback extends Document {
  userId: string;
  customerName: string;
  customerEmail: string;
  serviceDivision: string;
  rating: number;
  feedback: string;
  status: 'pending' | 'reviewed' | 'published';
  createdAt: Date;
}

const CustomerFeedbackSchema = new Schema<ICustomerFeedback>(
  {
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    serviceDivision: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    feedback: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'published'],
      default: 'pending',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export default mongoose.models.CustomerFeedback ||
  mongoose.model<ICustomerFeedback>('CustomerFeedback', CustomerFeedbackSchema);
