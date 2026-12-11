import mongoose, { Schema, Document } from 'mongoose';

export interface IPerformanceReview extends Document {
  userId: string;
  employeeName: string;
  department?: string;
  cycleLabel: string; // e.g. "H2 2026"
  goalsSummary: string;
  selfAssessment: string;
  managerFeedback?: string;
  rating?: number;
  reviewerName?: string;
  status: 'self_submitted' | 'reviewed';
  createdAt: Date;
  updatedAt: Date;
}

const PerformanceReviewSchema = new Schema<IPerformanceReview>(
  {
    userId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    department: { type: String },
    cycleLabel: { type: String, required: true },
    goalsSummary: { type: String, required: true },
    selfAssessment: { type: String, required: true },
    managerFeedback: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    reviewerName: { type: String },
    status: {
      type: String,
      enum: ['self_submitted', 'reviewed'],
      default: 'self_submitted',
    },
  },
  { timestamps: true },
);

export default mongoose.models.PerformanceReview ||
  mongoose.model<IPerformanceReview>('PerformanceReview', PerformanceReviewSchema);
