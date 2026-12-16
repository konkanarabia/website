import mongoose, { Schema, Document } from 'mongoose';

export type TeamCategory =
  | 'founder'
  | 'board'
  | 'leadership'
  | 'department-head'
  | 'team';

export interface ITeamMember extends Document {
  slug: string;
  name: string;
  designation: string;
  department: string;
  category: TeamCategory;
  bio: string;
  qualifications?: string;
  location: string;
  photoUrl: string;
  email?: string;
  linkedinUrl?: string;
  isPlaceholder: boolean;
  showInPublicDirectory: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['founder', 'board', 'leadership', 'department-head', 'team'],
      default: 'team',
      index: true,
    },
    bio: { type: String, required: true, trim: true },
    qualifications: { type: String, trim: true },
    location: { type: String, default: 'Navi Mumbai HQ' },
    photoUrl: { type: String, default: '/logo/KonkanArabia-New-Logo.webp' },
    email: { type: String, trim: true, lowercase: true },
    linkedinUrl: { type: String, trim: true },
    isPlaceholder: { type: Boolean, default: false },
    showInPublicDirectory: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 100 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export default mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);
