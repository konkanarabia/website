import mongoose, { Schema, Document } from 'mongoose';

export interface ILeaveRequest extends Document {
  userId: string;
  employeeName: string;
  department?: string;
  leaveType: 'Casual' | 'Sick' | 'Earned' | 'Comp-Off' | 'Unpaid';
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewedByName?: string;
  reviewerNotes?: string;
  reviewedAt?: Date;
  createdAt: Date;
}

const LeaveRequestSchema = new Schema<ILeaveRequest>(
  {
    userId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    department: { type: String },
    leaveType: {
      type: String,
      enum: ['Casual', 'Sick', 'Earned', 'Comp-Off', 'Unpaid'],
      default: 'Casual',
    },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    daysCount: { type: Number, required: true, min: 0.5 },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    reviewedByName: { type: String },
    reviewerNotes: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.models.LeaveRequest ||
  mongoose.model<ILeaveRequest>('LeaveRequest', LeaveRequestSchema);
