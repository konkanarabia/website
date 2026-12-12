import mongoose, { Schema, Document } from 'mongoose';

export type ApplicationStatus =
  | 'submitted'
  | 'shortlisted'
  | 'interview'
  | 'offered'
  | 'rejected'
  | 'withdrawn';

export interface IJobApplication extends Document {
  applicationRef: string;
  jobId?: string;
  jobSlug: string;
  jobTitle: string;
  department?: string;
  applicantName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  coverLetter: string;
  experienceSummary?: string;
  isInternshipApplication: boolean;
  resumeFileName: string;
  resumeMimeType: string;
  resumeSizeBytes: number;
  resumeStorageType: 'cloudinary' | 'database';
  resumeUrl?: string;
  resumeDataBase64?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    applicationRef: { type: String, required: true, unique: true, index: true },
    jobId: { type: String },
    jobSlug: { type: String, required: true, index: true },
    jobTitle: { type: String, required: true },
    department: { type: String },
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    linkedinUrl: { type: String, trim: true },
    portfolioUrl: { type: String, trim: true },
    coverLetter: { type: String, required: true },
    experienceSummary: { type: String },
    isInternshipApplication: { type: Boolean, default: false },
    resumeFileName: { type: String, required: true },
    resumeMimeType: { type: String, required: true },
    resumeSizeBytes: { type: Number, required: true },
    resumeStorageType: {
      type: String,
      enum: ['cloudinary', 'database'],
      default: 'database',
    },
    resumeUrl: { type: String },
    // Stored privately when Cloudinary is skipped/unavailable; never returned to public endpoints.
    resumeDataBase64: { type: String, select: false },
    status: {
      type: String,
      enum: ['submitted', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
      default: 'submitted',
      index: true,
    },
    adminNotes: { type: String },
  },
  { timestamps: true },
);

export default mongoose.models.JobApplication ||
  mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);
