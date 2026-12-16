import mongoose, { Schema, Document } from 'mongoose';

export interface IDepartment extends Document {
  code: string;
  name: string;
  headName?: string;
  location: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    headName: { type: String, trim: true },
    location: { type: String, default: 'Navi Mumbai HQ' },
    description: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Department ||
  mongoose.model<IDepartment>('Department', DepartmentSchema);
