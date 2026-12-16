import mongoose, { Schema, Document } from 'mongoose';

export type EmploymentType = 'Full-Time' | 'Part-Time' | 'Internship' | 'Contract';
export type JobStatus = 'open' | 'paused' | 'closed' | 'draft';

export interface IJobPosting extends Document {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experienceLevel: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryRange?: string;
  isInternship: boolean;
  status: JobStatus;
  isVerifiedLive: boolean;
  closingDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JobPostingSchema = new Schema<IJobPosting>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true, index: true },
    location: { type: String, required: true, trim: true, index: true },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship', 'Contract'],
      default: 'Full-Time',
    },
    experienceLevel: { type: String, default: 'Entry / Mid-Level' },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    salaryRange: { type: String },
    isInternship: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['open', 'paused', 'closed', 'draft'],
      default: 'open',
      index: true,
    },
    isVerifiedLive: { type: Boolean, default: false },
    closingDate: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.models.JobPosting ||
  mongoose.model<IJobPosting>('JobPosting', JobPostingSchema);
