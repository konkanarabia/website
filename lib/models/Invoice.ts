import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoice extends Document {
  invoiceNumber: string;
  userId: string;
  bookingId?: string;
  bookingRef?: string;
  customerName: string;
  customerEmail: string;
  description: string;
  subtotalINR: number;
  taxINR: number;
  totalINR: number;
  paidINR: number;
  status: 'draft' | 'issued' | 'paid' | 'partially_paid' | 'refunded' | 'cancelled';
  dueDate?: string;
  issuedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    bookingId: { type: String },
    bookingRef: { type: String },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    description: { type: String, required: true },
    subtotalINR: { type: Number, required: true, min: 0 },
    taxINR: { type: Number, default: 0, min: 0 },
    totalINR: { type: Number, required: true, min: 0 },
    paidINR: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['draft', 'issued', 'paid', 'partially_paid', 'refunded', 'cancelled'],
      default: 'issued',
    },
    dueDate: { type: String },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.models.Invoice ||
  mongoose.model<IInvoice>('Invoice', InvoiceSchema);
