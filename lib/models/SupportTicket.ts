import mongoose, { Schema, Document } from 'mongoose';

export interface ITicketReply {
  senderRole: 'customer' | 'support' | 'admin';
  senderName: string;
  message: string;
  createdAt: Date;
}

export interface ISupportTicket extends Document {
  ticketRef: string;
  userId: string;
  userEmail: string;
  userName: string;
  category: 'booking' | 'payment' | 'visa' | 'transport' | 'general';
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'normal' | 'high';
  replies: ITicketReply[];
  createdAt: Date;
  updatedAt: Date;
}

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketRef: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true },
    userName: { type: String, required: true },
    category: {
      type: String,
      enum: ['booking', 'payment', 'visa', 'transport', 'general'],
      default: 'general',
    },
    subject: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    priority: {
      type: String,
      enum: ['normal', 'high'],
      default: 'normal',
    },
    replies: [
      {
        senderRole: { type: String, enum: ['customer', 'support', 'admin'], required: true },
        senderName: { type: String, required: true },
        message: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.models.SupportTicket ||
  mongoose.model<ISupportTicket>('SupportTicket', SupportTicketSchema);
