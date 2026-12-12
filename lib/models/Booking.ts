import mongoose, { Schema, Document } from 'mongoose';

export type BookingDivision =
  | 'holiday'
  | 'hospitality'
  | 'pednecar'
  | 'visa'
  | 'event'
  | 'restaurant';

export type BookingStatus =
  | 'requested'
  | 'quoted'
  | 'confirmed'
  | 'completed'
  | 'cancellation_requested'
  | 'cancelled';

export type PaymentStatus =
  | 'unpaid'
  | 'partial'
  | 'paid'
  | 'refund_pending'
  | 'refunded';

export interface IBooking extends Document {
  bookingRef: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  division: BookingDivision;
  itemTitle: string;
  destination?: string;
  startDate: string;
  endDate?: string;
  travelers: number;
  totalAmountINR: number;
  paidAmountINR: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  notes?: string;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingRef: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    division: {
      type: String,
      enum: ['holiday', 'hospitality', 'pednecar', 'visa', 'event', 'restaurant'],
      default: 'holiday',
    },
    itemTitle: { type: String, required: true },
    destination: { type: String },
    startDate: { type: String, required: true },
    endDate: { type: String },
    travelers: { type: Number, default: 2, min: 1 },
    totalAmountINR: { type: Number, default: 0, min: 0 },
    paidAmountINR: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'refund_pending', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    status: {
      type: String,
      enum: ['requested', 'quoted', 'confirmed', 'completed', 'cancellation_requested', 'cancelled'],
      default: 'requested',
      index: true,
    },
    notes: { type: String },
    adminNotes: { type: String },
  },
  { timestamps: true },
);

export default mongoose.models.Booking ||
  mongoose.model<IBooking>('Booking', BookingSchema);
